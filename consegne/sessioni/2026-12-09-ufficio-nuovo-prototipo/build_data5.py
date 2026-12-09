# Pianta da sede tech: le squadre lungo le finestre a quartieri, una strada principale che attraversa il piano,
# le stanze chiuse in vetro affacciate sulla strada come negozi, la piazza con la gradinata e il caffè al centro,
# l'ingresso in basso che sale dritto alla piazza, biblioteca silenziosa e zona relax agli angoli.
# Ogni posto: [sx, sy, dx, dy, dw, f] (f=1 dà la schiena, f=-1 guarda verso di noi)
import json, math, runpy, sys
ns = runpy.run_path('build_data2.py'); D0 = ns['DATA']['D']; d = ns['d']
r1 = lambda v: round(v, 2)
M, VN, VM, VS, VX, RH, LW = 1.4, 3.4, 5.0, 3.0, 4.0, 13.0, 20.0
# la fila delle stanze, da sinistra a destra: metà ovest e metà est hanno la stessa larghezza, così la piazza sta al centro
FILA = [('Servizi', 'b', 8.0), ('Archivio e coda dei lavori', 'v', 12.4), (None, '_', 2.6), ('Sala Farnese', 'm', 14.6), ('Saletta Gotico', 'm', 9.0),
        ('Piazza', 'z', 24.0),
        ('Ufficio di Nicola', 'n', 13.0), ('Direzione', 'd', 12.4), (None, '_', 2.6), ('La macchina', 'x', 11.6), ('Cabine', 'p', 7.0)]
def misure(n):
    s = max(1, math.ceil(n / 2)); b = 1 if s <= 4 else math.ceil(s / 4); cols = math.ceil(s / b)
    return cols, b, cols * 2.4 + 4.4, 2.4 + b * 5.0 + (b - 1) * 2.0 + 0.9
def riempi(segmenti, coda):
    # mette le squadre nei segmenti, in ordine; ogni segmento è [x0, x1, lista]
    for sg in segmenti:
        while coda:
            m = misure(len(coda[0][8])); occ = sum(misure(len(z[8]))[2] for z in sg[2]) + m[2] + 1.6 * (len(sg[2]) + 2)
            if occ > sg[1] - sg[0]: break
            sg[2].append(coda.pop(0))
    return coda
def genera(W):
    cx = W / 2
    squadre = sorted([r for r in D0['r'] if r[1] == 's'], key=lambda r: (-misure(len(r[8]))[1], -len(r[8])))
    for k in range(0, 6):
        coda = list(squadre)
        nord = [[M, W - M, []]]
        mezzo = [[[M, cx - VX / 2 - 0.4, []], [cx + VX / 2 + 0.4, W - M, []]] for _ in range(k)]
        fondo = [[M + 12.0, cx - LW / 2 - 0.8, []], [cx + LW / 2 + 0.8, W - M - 13.0, []]]
        coda = riempi(nord, coda)
        coda = riempi(fondo, coda)   # prima vicino alle finestre in fondo, poi le file di mezzo
        segm = [s for f in mezzo for s in f]
        while coda and segm:          # le file di mezzo si riempiono a turno, così restano equilibrate
            messo = False
            for sg in segm:
                if not coda: break
                m = misure(len(coda[0][8])); occ = sum(misure(len(z[8]))[2] for z in sg[2]) + m[2] + 1.6 * (len(sg[2]) + 2)
                if occ <= sg[1] - sg[0]: sg[2].append(coda.pop(0)); messo = True
            if not messo: break
        if not coda: break
    out, posti, angoli, vie, cy = [], {}, [], [], []
    def metti_squadra(r, x, y, fi):
        cols, b, w, h = misure(len(r[8]))
        out.append([r[0], 's', r1(x), r1(y), r1(w), r1(h), r[6], r1(x + w / 2), r[8], fi, 0, cols, b])
        x0 = x + 1.4
        for i, nm in enumerate(r[8]):
            kk, sopra = i // 2, i % 2 == 0; bi, j = kk // cols, kk % cols
            top = y + 2.4 + bi * 7.0; yc = top + 2.9; dx = x0 + j * 2.4
            posti[nm] = [r1(dx + 1.2), r1(yc - 1.7), r1(dx), r1(yc), 2.4, -1] if sopra else [r1(dx + 1.2), r1(yc + 2.0), r1(dx), r1(yc + 0.16), 2.4, 1]
    def fila(segs, y, fi, basso=False, stretto=False, hmin=0.0):
        hf = max([misure(len(z[8]))[3] + (0.4 if basso else 0) for sg in segs for z in sg[2]] + [hmin])  # la più alta non sporge sopra la fila
        for si, sg in enumerate(segs):
            ms = [misure(len(z[8])) for z in sg[2]]
            if not ms: continue
            if stretto:  # in fondo: le squadre vicine all'ingresso, il resto va a biblioteca e relax
                tot = sum(m[2] for m in ms) + 2.0 * (len(ms) - 1)
                x = sg[1] - tot if si == 0 else sg[0]; gap = 2.0
            else:
                gap = (sg[1] - sg[0] - sum(m[2] for m in ms)) / (len(ms) + 1); x = sg[0] + gap
            for zi, (z, m) in enumerate(zip(sg[2], ms)):
                if not stretto and zi > 0 and gap >= 6.2:  # nei vuoti larghi tra due isole: un angolo per staccare
                    angoli.append([r1(x - gap + 0.8), r1(y + 0.6), r1(gap - 1.6), r1(min(hf, 8.3) - 1.2)])
                yy = y + hf - m[3] - (0.4 if basso else 0) if basso else y
                metti_squadra(z, x, yy, fi)
                if hf - m[3] >= 4.6: angoli.append([r1(x), r1(y + 0.4 if basso else y + m[3] + 0.6), r1(m[2]), r1(hf - m[3] - 1.0)])
                x += m[2] + gap
        return hf
    # 1. i quartieri lungo le finestre a nord
    y = 1.2; y += fila(nord, y, 10) + 0.4
    vie.append([0, r1(y), W, VN, 'v']); cy.append(r1(y + VN / 2)); y += VN
    # 2. la fila delle stanze in vetro, con la piazza al centro
    k = (W - 2 * M) / sum(f[2] for f in FILA); x = M; yR = y
    for tit, tipo, w0 in FILA:
        w = r1(w0 * k)
        if tipo == '_': vie.append([r1(x), r1(y), w, RH, 'v']); x += w; continue
        porta = {'b': x + w - 2.0, 'v': x + 2.6, 'm': x + w - 2.4, 'n': x + 2.6, 'd': x + 2.6, 'x': x + 2.4}.get(tipo, 0)
        out.append([tit, tipo, r1(x), r1(y), w, RH, 30, r1(porta), ['AD'] if tipo == 'd' else [], 1, 0])
        if tipo == 'n': nic = (x, w)
        if tipo == 'd': posti['AD'] = [r1(x + w / 2), r1(y + 8.0), r1(x + w / 2 - 1.5), r1(y + 6.1), 3.0, 1]
        if tipo == 'v': coda = [r1(x + w / 2 - 2.0), r1(y + 6.4), 4.0, 2.2]
        if tipo == 'z': caffe = (x + 2.6, y + 6.5)
        x += w
    y += RH
    # 3. la strada principale
    vie.append([0, r1(y), W, VM, 'm']); cy.append(r1(y + VM / 2)); yM = y; y += VM
    # 4. le file di mezzo, tagliate dalla via che sale dall'ingresso
    for f in mezzo:
        y += 0.6; y += fila(f, y, 20) + 0.4
        vie.append([0, r1(y), W, VS, 'v']); cy.append(r1(y + VS / 2)); y += VS
    # 5. in fondo: quartieri accanto all'ingresso, biblioteca a ovest, zona relax a est
    y += 0.4; hB = fila(fondo, y, 30, basso=True, stretto=True, hmin=13.0); yB = y
    lobby = [r1(cx - LW / 2), r1(yB), LW, r1(hB)]
    xl = min([z[2] for z in out if z[1] == 's' and z[3] >= yB - 0.1 and z[2] < cx] or [cx - LW / 2 - 0.8]) - 1.4
    xr = max([z[2] + z[4] for z in out if z[1] == 's' and z[3] >= yB - 0.1 and z[2] > cx] or [cx + LW / 2 + 0.8]) + 1.4
    out.append(['Biblioteca', 'q', 0.0, r1(yB), r1(xl), r1(hB), 30, 0, [], 90, 0])
    out.append(['Zona relax', 'l', r1(xr), r1(yB), r1(W - xr), r1(hB), 30, 0, [], 90, 0])
    vie.append([r1(cx - VX / 2), r1(yM + VM), VX, r1(yB - yM - VM), 'm'])
    H = r1(yB + hB)
    nx, nw = nic
    D = {'w': W, 'h': H, 'r': out, 'p': posti, 'cy': cy, 'vie': vie, 'sp': [], 'n': [r1(nx + nw * 0.42), r1(yR + 5.4), 3.4], 'ns': [r1(nx + nw * 0.42 + 1.7), r1(yR + 7.5)],
         'c': coda, 'as': [coda[0], coda[1]], 'lobby': lobby, 'angoli': angoli, 'caffe': [r1(caffe[0]), r1(caffe[1])]}
    # quanto è lontano il caffè dalla scrivania più lontana (1 quadretto = 0,6 metri)
    D['caffe_max_m'] = round(max(math.hypot(p[0] - caffe[0], p[1] - caffe[1]) for p in posti.values()) * 0.6, 1)
    return D
W = float(sys.argv[1]) if len(sys.argv) > 1 else 112.0
U = dict(ns['DATA']); U['D'] = genera(W); U['wk'] = d['worker']
manca = [n for r in D0['r'] for n in r[8] if n not in U['D']['p']]
open('data5.js', 'w').write('var UFF = ' + json.dumps(U, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('W', W, 'H', U['D']['h'], 'rapporto', round(W / U['D']['h'], 2), 'stanze', len(U['D']['r']), 'posti', len(U['D']['p']), 'mancano', manca, 'angoli', len(U['D']['angoli']), 'caffè più lontano', U['D']['caffe_max_m'], 'm')
