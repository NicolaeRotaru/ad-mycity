#!/bin/bash
# uso: muta.sh <nome> ; applica una mutazione nella copia, lancia le 3 prove, ripristina
S=/tmp/claude-0/-home-user/7dde61b4-fa63-55d6-bd2a-97d6b19eacc7/scratchpad/collaudo-mycity
O=/home/user/mycity
cd $S
ripristina() { for f in lib/agenzia/ordine-sdg.ts components/account/CampanellaConTendina.tsx app/notifications/page.tsx components/account/AccountShell.tsx components/preventivo/DemoShell.tsx lib/notifiche/indirizzo-per-chi-apre.ts; do cp $O/$f $S/$f; done; }
ripristina
case "$1" in
  a) sed -i "s#    '/admin/ordini-sdg',#    '/seller/ordini-sdg',#" lib/agenzia/ordine-sdg.ts ;;
  b) sed -i 's#href={indirizzoDellaNotifica(n.link, { isAdmin })}#href={n.link}#' components/account/CampanellaConTendina.tsx ;;
  c) sed -i 's#href={indirizzoDellaNotifica(n.link, { isAdmin })}#href={n.link}#' app/notifications/page.tsx ;;
  d) git show HEAD:components/account/AccountShell.tsx > components/account/AccountShell.tsx ;;
  e) git show HEAD:components/preventivo/DemoShell.tsx > components/preventivo/DemoShell.tsx ;;
esac
git diff --stat -- lib components app | cat
timeout 300 npx vitest run tests/unit/l-admin-che-apre-una-notifica-non-finisce-nel-negozio.test.tsx tests/unit/le-voci-dell-account-sul-telefono-sono-un-menu.test.tsx tests/unit/agenzia/l-ordine-di-servizio-arriva-a-sdg.test.ts 2>&1 | grep -E "✓|×|FAIL|Test Files|Tests |AssertionError|expected" | head -30
ripristina
