#!/bin/bash
# Statistiques de temps de jeu des comptes (site).
# Lit les sauvegardes de la table « saves » avec ta connexion Azure (az login) : aucune clé n'est écrite ici.
# Usage : bash tools/temps-de-jeu.sh
set -euo pipefail
SUB=eb020e02-d673-4a15-81f6-f8a50ab8c5b1
ACCOUNT=stjs15fishing20155
az storage entity query --account-name "$ACCOUNT" --table-name saves --subscription "$SUB" \
  --auth-mode key --select RowKey name data Timestamp --num-results 1000 -o json --only-show-errors 2>/dev/null |
python3 -I -c '
import sys, json, statistics
items = json.load(sys.stdin).get("items", [])
rows = []
for e in items:
    try: d = json.loads(e.get("data") or "{}")
    except Exception: continue
    st = d.get("stats", {})
    sec = int(st.get("playSec") or 0)
    rows.append((sec, e.get("name") or "(sans pseudo)", st.get("fights", 0), len([k for k, v in (d.get("catches") or {}).items() if v]), (e.get("Timestamp") or "")[:10]))
def hm(s): return f"{s//3600} h {s//60%60:02d}" if s >= 3600 else f"{s//60} min"
rows.sort(reverse=True)
print(f"{len(rows)} comptes\n")
print("%9s  %7s  %7s  %-19s  %s" % ("temps", "lancers", "espèces", "dernière sauvegarde", "pseudo"))
for sec, name, fights, found, ts in rows:
    print(f"{hm(sec):>9}  {fights:>7}  {found:>7}  {ts:<19}  {name}")
t = [r[0] for r in rows if r[0] > 0]
print()
if t:
    print(f"Avec un temps mesuré : {len(t)} comptes · total {hm(sum(t))} · moyenne {hm(sum(t)//len(t))} · médiane {hm(int(statistics.median(t)))}")
else:
    print("Aucun temps mesuré pour l’instant (le compteur existe depuis la mise à jour « temps de jeu »).")
'
