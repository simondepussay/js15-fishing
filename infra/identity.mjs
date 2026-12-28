#!/usr/bin/env node
// Prépare l'annuaire External ID du 釣りシミュレーター (adapté de Clean Work) :
//   • « Tsuri API » représente l'API de sauvegarde et définit la permission « access » ;
//   • « Tsuri Web » est la page du jeu (application monopage, connexion par redirection) ;
//   • consentement administrateur : aucun écran d'autorisation pour le joueur ;
//   • code par email activé (« mot de passe oublié » en dépend) ;
//   • parcours d'inscription et de connexion « email + mot de passe », plus Google
//     si le fournisseur Google a été ajouté dans le portail (relancer le script après).
//
// Prérequis : az login --tenant <ID de l'annuaire> --allow-no-subscriptions
//             avec le compte administrateur de l'annuaire (compte perso).
//
//   node infra/identity.mjs <ID de l'annuaire>
//
// Relançable : ce qui existe déjà est retrouvé par son nom et mis à jour.
// Les identifiants écrits dans js/auth-config.js sont publics (pas des secrets).

import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const TENANT_ID = process.argv[2];
if (!TENANT_ID) {
  console.error("Usage : node infra/identity.mjs <ID de l'annuaire>");
  process.exit(1);
}

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const WEB_ORIGINS = ["https://tsurigame.simondepussay.com", "https://icy-bay-017f4d100.5.azurestaticapps.net", "http://localhost:8793"];
const API_NAME = "Tsuri API";
const WEB_NAME = "Tsuri Web";
const FLOW_NAME = "Tsuri - email, mot de passe et Google";
const SCOPE = "access";
// Abonnement et Static Web App où l'API lit ses réglages (compte HAL).
// À passer dans la variable d'environnement AZURE_SUBSCRIPTION (non publiée dans le dépôt).
const AZURE_SUBSCRIPTION = process.env.AZURE_SUBSCRIPTION || "<id de l'abonnement>";
const WEB_APP = ["-g", "SITEwf", "-n", "js15-fishing"];

const MS_GRAPH_APP_ID = "00000003-0000-0000-c000-000000000000";
const OPENID_SCOPE_ID = "37f7f235-527c-4136-accd-4a02d197296e";
const OFFLINE_ACCESS_SCOPE_ID = "7427e0e9-2fba-42fe-b0c0-848c9e6a8182";

// MARK: - Outils

function az(args) {
  return execFileSync("az", args, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

const currentTenant = az(["account", "show", "--query", "tenantId", "-o", "tsv"]);
if (currentTenant !== TENANT_ID) {
  console.error(`Azure CLI est connecté à l'annuaire ${currentTenant}, pas à ${TENANT_ID}.`);
  console.error(`Lance : az login --tenant ${TENANT_ID} --allow-no-subscriptions`);
  process.exit(1);
}

const token = az(["account", "get-access-token", "--resource-type", "ms-graph", "--query", "accessToken", "-o", "tsv"]);

async function graph(method, path, body) {
  const response = await fetch(`https://graph.microsoft.com/v1.0${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) {
    const error = new Error(`${method} ${path} → ${response.status} ${text.slice(0, 300)}`);
    error.status = response.status;
    throw error;
  }
  return text ? JSON.parse(text) : null;
}

const filter = (expression) => `$filter=${encodeURIComponent(expression)}`;

async function findApp(name) {
  return (await graph("GET", `/applications?${filter(`displayName eq '${name}'`)}`)).value[0];
}

async function upsertApp(settings) {
  const existing = await findApp(settings.displayName);
  if (existing) {
    await graph("PATCH", `/applications/${existing.id}`, settings);
    return { ...existing, ...settings };
  }
  return graph("POST", "/applications", settings);
}

async function ensureServicePrincipal(appId) {
  const found = await graph("GET", `/servicePrincipals?${filter(`appId eq '${appId}'`)}`);
  return found.value[0]?.id ?? (await graph("POST", "/servicePrincipals", { appId })).id;
}

async function grantConsent(clientId, resourceId, scope) {
  const grants = await graph("GET", `/oauth2PermissionGrants?${filter(`clientId eq '${clientId}'`)}`);
  const existing = grants.value.find((g) => g.resourceId === resourceId && g.consentType === "AllPrincipals");
  if (existing) await graph("PATCH", `/oauth2PermissionGrants/${existing.id}`, { scope });
  else await graph("POST", "/oauth2PermissionGrants", { clientId, consentType: "AllPrincipals", resourceId, scope });
}

async function optionalStep(run, portalHint) {
  try {
    await run();
    return true;
  } catch (error) {
    console.log(`  ⚠︎ Pas possible d'ici (${error.status ?? "erreur"}). ${portalHint}`);
    return false;
  }
}

// MARK: - Annuaire

const organization = await graph("GET", "/organization");
const subdomain = organization.value[0].verifiedDomains.find((d) => d.isInitial).name.split(".")[0].toLowerCase();
console.log(`Annuaire : ${subdomain} (${TENANT_ID})`);

// MARK: - API

console.log(`▶ ${API_NAME}`);
let apiApp = await findApp(API_NAME);
if (!apiApp) {
  apiApp = await graph("POST", "/applications", {
    displayName: API_NAME,
    signInAudience: "AzureADMyOrg",
    api: {
      requestedAccessTokenVersion: 2,
      oauth2PermissionScopes: [{
        id: randomUUID(),
        value: SCOPE,
        type: "User",
        isEnabled: true,
        adminConsentDisplayName: "Sauvegarder la partie",
        adminConsentDescription: "Permet au jeu de lire et d'écrire la sauvegarde du joueur connecté.",
        userConsentDisplayName: "記録の保存",
        userConsentDescription: "ゲームの記録を保存します。",
      }],
    },
  });
}
const scopeId = apiApp.api.oauth2PermissionScopes.find((s) => s.value === SCOPE).id;
await graph("PATCH", `/applications/${apiApp.id}`, { identifierUris: [`api://${apiApp.appId}`] });
const apiPrincipal = await ensureServicePrincipal(apiApp.appId);
console.log(`  client ID : ${apiApp.appId}`);

// MARK: - Web

console.log(`▶ ${WEB_NAME}`);
const webApp = await upsertApp({
  displayName: WEB_NAME,
  signInAudience: "AzureADMyOrg",
  spa: { redirectUris: WEB_ORIGINS.map((o) => `${o}/`) },
  // l'app iPhone (ASWebAuthenticationSession + PKCE) revient par ce schéma
  publicClient: { redirectUris: ["msauth.com.simondepussay.tsurigame://auth"] },
  requiredResourceAccess: [
    { resourceAppId: MS_GRAPH_APP_ID, resourceAccess: [{ id: OPENID_SCOPE_ID, type: "Scope" }, { id: OFFLINE_ACCESS_SCOPE_ID, type: "Scope" }] },
    { resourceAppId: apiApp.appId, resourceAccess: [{ id: scopeId, type: "Scope" }] },
  ],
});
const webPrincipal = await ensureServicePrincipal(webApp.appId);
console.log(`  client ID : ${webApp.appId}`);

console.log("▶ Consentement administrateur");
const graphPrincipal = await ensureServicePrincipal(MS_GRAPH_APP_ID);
await grantConsent(webPrincipal, graphPrincipal, "openid offline_access");
await grantConsent(webPrincipal, apiPrincipal, SCOPE);

// MARK: - Code par email

console.log("▶ Code par email (nécessaire à « mot de passe oublié »)");
await optionalStep(
  () => graph("PATCH", "/policies/authenticationMethodsPolicy/authenticationMethodConfigurations/Email", {
    "@odata.type": "#microsoft.graph.emailAuthenticationMethodConfiguration",
    state: "enabled",
    includeTargets: [{ targetType: "group", id: "all_users" }],
  }),
  "Portail Entra : Méthodes d'authentification > Code secret à usage unique par e-mail > Activer.",
);

// MARK: - Google (ajouté à la main dans le portail : le secret Google n'est jamais passé ici)

let googleId = null;
await optionalStep(async () => {
  const providers = await graph("GET", "/identity/identityProviders");
  const google = providers.value.find((p) => (p.identityProviderType || p.type || "").toLowerCase() === "google");
  if (google) googleId = google.id;
}, "Impossible de lire les fournisseurs d'identité.");
console.log(googleId ? `▶ Google : trouvé (${googleId})` : "▶ Google : pas encore ajouté dans le portail (seulement email + mot de passe)");

// MARK: - Parcours

console.log(`▶ Parcours « ${FLOW_NAME} »`);
const providers = [{ id: "EmailPassword-OAUTH" }, ...(googleId ? [{ id: googleId }] : [])];
const flowHint = `Portail Entra : Flux d'utilisateurs > Nouveau > « Email avec mot de passe » (+ Google), puis Applications > Ajouter > ${WEB_NAME}.`;
let flows = null;
await optionalStep(async () => { flows = await graph("GET", "/identity/authenticationEventsFlows"); }, flowHint);
if (flows) {
  const existing = flows.value.find((f) => f.displayName === FLOW_NAME);
  if (existing) {
    await graph("POST", `/identity/authenticationEventsFlows/${existing.id}/conditions/applications/includeApplications`, {
      "@odata.type": "#microsoft.graph.authenticationConditionApplication",
      appId: webApp.appId,
    }).catch(() => {}); // 409 si elle y est déjà
    if (googleId) {
      await graph("POST", `/identity/authenticationEventsFlows/${existing.id}/microsoft.graph.externalUsersSelfServiceSignUpEventsFlow/onAuthenticationMethodLoadStart/microsoft.graph.onAuthenticationMethodLoadStartExternalUsersSelfServiceSignUp/identityProviders/$ref`, {
        "@odata.id": `https://graph.microsoft.com/v1.0/identityProviders/${googleId}`,
      }).catch(() => {}); // déjà présent
    }
  } else {
    await optionalStep(() => graph("POST", "/identity/authenticationEventsFlows", {
      "@odata.type": "#microsoft.graph.externalUsersSelfServiceSignUpEventsFlow",
      displayName: FLOW_NAME,
      conditions: { applications: { includeApplications: [{ appId: webApp.appId }] } },
      onAuthenticationMethodLoadStart: {
        "@odata.type": "#microsoft.graph.onAuthenticationMethodLoadStartExternalUsersSelfServiceSignUp",
        identityProviders: providers,
      },
      onInteractiveAuthFlowStart: {
        "@odata.type": "#microsoft.graph.onInteractiveAuthFlowStartExternalUsersSelfServiceSignUp",
        isSignUpAllowed: true,
      },
      onAttributeCollection: {
        "@odata.type": "#microsoft.graph.onAttributeCollectionExternalUsersSelfServiceSignUp",
        attributes: [
          { id: "email", displayName: "Email Address", userFlowAttributeType: "builtIn", dataType: "string" },
          { id: "displayName", displayName: "Display Name", userFlowAttributeType: "builtIn", dataType: "string" },
        ],
        attributeCollectionPage: {
          views: [{
            inputs: [
              { attribute: "email", label: "Email Address", inputType: "text", hidden: true, editable: false, writeToDirectory: true, required: true },
              { attribute: "displayName", label: "ニックネーム", inputType: "text", hidden: false, editable: true, writeToDirectory: true, required: true },
            ],
          }],
        },
      },
    }), flowHint);
  }
}

// MARK: - Réglages de l'API (abonnement HAL)

console.log("▶ Réglages de l'API");
await optionalStep(async () => {
  az(["staticwebapp", "appsettings", "set", "--subscription", AZURE_SUBSCRIPTION, ...WEB_APP,
    "--setting-names", `ENTRA_TENANT_ID=${TENANT_ID}`, `ENTRA_API_CLIENT_ID=${apiApp.appId}`, "-o", "none"]);
}, `Plus tard, avec le compte HAL : az staticwebapp appsettings set -g SITEwf -n js15-fishing --setting-names ENTRA_TENANT_ID=${TENANT_ID} ENTRA_API_CLIENT_ID=${apiApp.appId}`);

// MARK: - Résultat

const config = {
  configured: true,
  tenantId: TENANT_ID,
  subdomain,
  clientId: webApp.appId,
  scope: `api://${apiApp.appId}/${SCOPE}`,
};
writeFileSync(join(ROOT, "js", "auth-config.js"),
  `// Écrit par infra/identity.mjs. Identifiants publics (pas des secrets).\nwindow.AUTH_CONFIG = ${JSON.stringify(config, null, 2)};\n`);

console.log("\n✅ Annuaire prêt. js/auth-config.js écrit :");
console.log(config);
console.log("\nRevenir à l'abonnement HAL : az account set --subscription " + AZURE_SUBSCRIPTION);
