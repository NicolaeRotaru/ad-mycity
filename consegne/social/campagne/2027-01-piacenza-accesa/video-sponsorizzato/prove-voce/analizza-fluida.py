# Misura quanto «sbalza» una voce già tagliata (6/12/2026 notte, Nicola: «la conversazione sbalza da un picco all'altro»):
# livello, picco, tono (semitoni sopra 100 Hz), escursione e coda del tono di ogni frase, e la pausa dopo; in fondo i salti fra frasi vicine.
# Uso: python3 -I analizza-fluida.py <cartella voce con intera.mp3 e battute.json>
import json, sys, subprocess, numpy as np
d = sys.argv[1]; SR = 16000
raw = subprocess.run(['ffmpeg','-nostdin','-v','error','-i',d+'/intera.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
x = np.frombuffer(raw, np.float32)
B = [b for b in json.load(open(d+'/battute.json'))['battute'] if not b.get('scritta')]
def f0(seg):
    w, h = int(.04*SR), int(.01*SR); out = []
    for i in range(0, len(seg)-w, h):
        s = seg[i:i+w]; s = s - s.mean()
        if np.sqrt((s**2).mean()) < 0.01: continue
        ac = np.correlate(s, s, 'full')[w-1:]; lo, hi = SR//400, SR//70
        k = lo + np.argmax(ac[lo:hi]);
        if ac[k] > 0.4*ac[0]: out.append(12*np.log2(SR/k/100))
    return np.array(out)
def db(s): return 20*np.log10(np.sqrt((s**2).mean())+1e-9)
rows=[]
for i,b in enumerate(B):
    s = x[int(b['t']*SR):int(b['fine']*SR)]
    fr = [db(s[j:j+int(.05*SR)]) for j in range(0,len(s)-int(.05*SR),int(.05*SR))]
    fr = np.array(fr); vo = fr[fr > fr.max()-25]
    p = f0(s); gap = (B[i+1]['t']-b['fine']) if i+1 < len(B) else None
    rows.append(dict(t=b['t'], testo=b['testo'][:38], liv=round(float(np.mean(vo)),1), picco=round(float(fr.max()),1),
        tono=round(float(np.median(p)),1) if len(p) else None, esc=round(float(np.percentile(p,95)-np.percentile(p,5)),1) if len(p)>5 else None,
        fine_tono=round(float(np.median(p[-8:])-np.median(p)),1) if len(p)>10 else None, pausa=round(gap,2) if gap is not None else None,
        sill_s=None))
for r in rows: print(f"{r['t']:6.2f}  liv {r['liv']:6.1f}  picco {r['picco']:6.1f}  tono {r['tono']}  esc {r['esc']}  coda {r['fine_tono']}  pausa {r['pausa']}  {r['testo']}")
L=np.array([r['liv'] for r in rows]); T=np.array([r['tono'] for r in rows if r['tono'] is not None])
print(f"\nlivello: dev {L.std():.1f} dB, max salto fra frasi vicine {np.abs(np.diff(L)).max():.1f} dB, media salti {np.abs(np.diff(L)).mean():.1f}")
print(f"tono: dev {T.std():.1f} st, max salto {np.abs(np.diff(T)).max():.1f} st, media salti {np.abs(np.diff(T)).mean():.1f}")
P=np.array([r['pausa'] for r in rows if r['pausa'] is not None]); print(f"pause: min {P.min():.2f} max {P.max():.2f} media {P.mean():.2f} dev {P.std():.2f}")
