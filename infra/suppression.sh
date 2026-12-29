#!/bin/bash
# Donne au serveur le droit de supprimer un compte joueur (bouton « Supprimer mon compte »).
#   • crée « Tsuri Suppression » dans l'annuaire des joueurs, avec la permission Graph
#     User.ReadWrite.All (la plus petite qui permette de supprimer un utilisateur) ;
#   • crée sa clé (valable 2 ans) et la range directement dans les réglages du site :
#     elle n'est ni affichée, ni écrite dans un fichier.
# Relançable : une nouvelle clé remplace l'ancienne (à refaire avant 2 ans).
#
# Avant : az login --tenant <annuaire des joueurs> --allow-no-subscriptions
# Usage : bash infra/suppression.sh <annuaire des joueurs> <abonnement du site>
set -euo pipefail
TENANT=${1:?annuaire des joueurs}; SUB=${2:?abonnement du site}
NAME="Tsuri Suppression"; GRAPH=00000003-0000-0000-c000-000000000000; ROLE=741f803b-c850-494e-b5df-cde7c675a1ca
BACK=$(az account show --query id -o tsv)
trap 'az account set --subscription "$BACK" >/dev/null 2>&1 || true' EXIT
az account set --subscription "$TENANT"
[ "$(az account show --query tenantId -o tsv)" = "$TENANT" ] || { echo "Pas connecté au bon annuaire."; exit 1; }

APP=$(az ad app list --display-name "$NAME" --query "[0].appId" -o tsv)
[ -n "$APP" ] || APP=$(az ad app create --display-name "$NAME" --sign-in-audience AzureADMyOrg --query appId -o tsv)
SP=$(az ad sp list --filter "appId eq '$APP'" --query "[0].id" -o tsv)
[ -n "$SP" ] || SP=$(az ad sp create --id "$APP" --query id -o tsv)
GSP=$(az ad sp show --id $GRAPH --query id -o tsv)
[ "$(az ad sp show --id $GRAPH --query "appRoles[?id=='$ROLE'].value | [0]" -o tsv)" = "User.ReadWrite.All" ] || { echo "Permission inattendue, arrêt."; exit 1; }
HAS=$(az rest --url "https://graph.microsoft.com/v1.0/servicePrincipals/$SP/appRoleAssignments" --query "value[?appRoleId=='$ROLE'] | length(@)" -o tsv)
if [ "$HAS" = "0" ]; then
  az rest --method POST --url "https://graph.microsoft.com/v1.0/servicePrincipals/$SP/appRoleAssignments" \
    --headers "Content-Type=application/json" \
    --body "{\"principalId\":\"$SP\",\"resourceId\":\"$GSP\",\"appRoleId\":\"$ROLE\"}" -o none
fi
SECRET=$(az ad app credential reset --id "$APP" --display-name "site" --years 2 --query password -o tsv --only-show-errors)
az staticwebapp appsettings set --subscription "$SUB" -g SITEwf -n js15-fishing \
  --setting-names "ENTRA_DELETE_CLIENT_ID=$APP" "ENTRA_DELETE_CLIENT_SECRET=$SECRET" -o none
unset SECRET
echo "✅ Le serveur peut maintenant supprimer les comptes."
