#!/usr/bin/env python3
"""I lotti della radiografia delle quattro repo (4/12/2026).

Divide i file di ogni sessione in lotti di circa N righe, tenendo vicini i file della stessa cartella.
Scrive lotti/<SESSIONE>.txt con una riga per file: «Lnn<TAB>percorso<TAB>righe».
Uso: python3 -I lotti.py <radice-di-ad-mycity> <cartella-di-mycity> <cartella-di-N8N> <cartella-di-SDG>
Deterministico: stessa copia, stessi lotti. Nessun file del perimetro resta fuori (lo stampa a fine giro).
"""
import os, re, subprocess, sys

AD, SITO, N8N, SDG = sys.argv[1:5]
OUT = os.path.join(AD, 'consegne/radiografia/2026-12-04-quattro-repo/lotti')
os.makedirs(OUT, exist_ok=True)
CODICE = re.compile(r'\.(ts|tsx|js|jsx|mjs|cjs|sql|css|sh|py|yml|yaml|json|md|html|txt|toml)$')
TEST = re.compile(r'(\.test\.|\.spec\.|(^|/)tests?/|/__tests__/)')


def file_di(radice):
    out = subprocess.run(['git', '-C', radice, 'ls-files'], capture_output=True, text=True, check=True).stdout
    return [f for f in out.split('\n') if f]


def righe(radice, f):
    try:
        with open(os.path.join(radice, f), encoding='utf-8', errors='ignore') as h:
            return sum(1 for _ in h)
    except OSError:
        return 0


def lotti(sessione, radice, files, per_lotto):
    files = sorted(files)
    lot, cur, n, righe_out = 1, 0, 0, []
    for f in files:
        r = righe(radice, f)
        if cur and cur + r > per_lotto:
            lot, cur = lot + 1, 0
        cur += r
        righe_out.append(f'L{lot:02d}\t{f}\t{r}')
        n += r
    with open(os.path.join(OUT, f'{sessione}.txt'), 'w') as h:
        h.write('\n'.join(righe_out) + '\n')
    print(f'{sessione}: {len(files)} file, {n} righe, {lot if files else 0} lotti')
    return set(files)


sito = [f for f in file_di(SITO) if CODICE.search(f) and not f.endswith('package-lock.json')]
prod = [f for f in sito if re.match(r'^(app|components|lib)/', f) or f in ('middleware.ts',)]
prod = [f for f in prod if not TEST.search(f) and f != 'lib/database.types.ts']
soldi = re.compile(r'^(lib/(stripe|ordini|account|pagamenti|rimborsi|cassa|guadagni)/|app/api/(orders|stripe|cron|disputes|returns|gift-cards)/|app/checkout/)')
visti = set()
visti |= lotti('Q01', SITO, [f for f in prod if soldi.match(f)], 7000)
api = [f for f in prod if f not in visti and f.startswith('app/api/')]
visti |= lotti('Q02', SITO, api, 7000)
lib = [f for f in prod if f not in visti and (f.startswith('lib/') or f == 'middleware.ts')]
visti |= lotti('Q02b', SITO, lib, 7000)
pagine = [f for f in prod if f not in visti and f.startswith('app/')]
visti |= lotti('Q03', SITO, pagine, 12000)
comp = [f for f in prod if f not in visti and f.startswith('components/')]
visti |= lotti('Q03b', SITO, comp, 12000)
resto = [f for f in sito if f not in visti and not TEST.search(f)]
visti |= lotti('Q04', SITO, resto, 15000)
prove = [f for f in sito if f not in visti]
visti |= lotti('Q04t', SITO, prove, 60000)  # le prove: un lotto largo, letto coi programmi e a campione
fuori = [f for f in sito if f not in visti]
print('sito fuori dai lotti:', len(fuori))

n8n = [f for f in file_di(N8N) if CODICE.search(f) and not f.endswith('package-lock.json')]
lotti('N01', N8N, n8n, 6000)
sdg = [f for f in file_di(SDG) if CODICE.search(f) and not f.endswith('package-lock.json')]
lotti('G01', SDG, sdg, 4000)

ad = file_di(AD)
mac_codice = re.compile(r'\.(mjs|ts|tsx|js|cjs|sh|py)$')
agisce = re.compile(r'^(cervello/(vps|publishers|bottega|content-factory|riparazione|riparazioni)/|cervello/[^/]*\.sh$|\.claude/(workflows|hooks)/|\.github/)')
m_cod = [f for f in ad if mac_codice.search(f) and not f.startswith(('consegne/', 'creativi/', 'MyCity-Vault/', '.lotto'))]
visti = set()
visti |= lotti('M02', AD, [f for f in m_cod if agisce.match(f)] + [f for f in ad if f.startswith('.claude/') and f.endswith('.json')], 7000)
visti |= lotti('M03', AD, [f for f in m_cod if f not in visti and f.startswith('cervello/') and '/test/' not in f], 12000)
visti |= lotti('M04', AD, [f for f in ad if f.startswith('pannello/') and CODICE.search(f) and not f.endswith('package-lock.json')], 10000)
prose = [f for f in ad if f.endswith('.md') and (f.startswith(('.claude/', 'cervello/')) or '/' not in f or f.startswith('MyCity-Vault/07-Agenti/'))]
visti |= lotti('M05', AD, prose, 15000)
m_test = [f for f in m_cod if f not in visti]
lotti('M05t', AD, m_test, 60000)  # prove della macchina e script sparsi: un lotto largo, coi programmi
