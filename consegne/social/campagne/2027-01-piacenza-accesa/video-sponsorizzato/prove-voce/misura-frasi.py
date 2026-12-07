# Misure frase per frase di una voce finita (7/12/2026 23:15): pausa prima della frase, sillabe al secondo, altezza mediana (Praat)
# e volume. Serve a confrontare le voci degli spot: Nicola ha detto «la A va veloce» e «nella B la voce cambia quando cambia la clip».
# Uso: python3 -I misura-frasi.py <cartella della voce con intera.mp3 e battute.json>
import sys, json, re, subprocess
import numpy as np, parselmouth
cart = sys.argv[1]
b = json.load(open(f'{cart}/battute.json', encoding='utf-8'))['battute']
raw = subprocess.run(['ffmpeg','-loglevel','error','-i',f'{cart}/intera.mp3','-ac','1','-ar','24000','-f','s16le','-'],capture_output=True,check=True).stdout
SR=24000; x=np.frombuffer(raw,dtype=np.int16).astype(float)/32768
def sill(t):
    t=t.lower().replace('mycity','maisiti')
    return len(re.findall(r'[aeiouàèéìòù]+', t))
prev=None; tot_s=0; tot_t=0
print(f"{'pausa':>5} {'sill/s':>6} {'F0 Hz':>6} {'dB':>6}  frase")
for r in b:
    a,f=int(r['t']*SR),int(r['fine']*SR); seg=x[a:f]
    p=parselmouth.Sound(seg,SR).to_pitch_ac(time_step=0.01,pitch_floor=70,pitch_ceiling=260).selected_array['frequency']; p=p[p>0]
    db=20*np.log10(np.sqrt(np.mean(seg**2))+1e-9)
    s=sill(r['testo']); d=r['fine']-r['t']; tot_s+=s; tot_t+=d
    pausa='' if prev is None else f"{r['t']-prev:.2f}"
    print(f"{pausa:>5} {s/d:6.1f} {np.median(p) if len(p) else 0:6.0f} {db:6.1f}  {r['testo']}")
    prev=r['fine']
print(f"media {tot_s/tot_t:.1f} sillabe/s parlate · voce {b[-1]['fine']:.1f} s · {tot_s} sillabe")
