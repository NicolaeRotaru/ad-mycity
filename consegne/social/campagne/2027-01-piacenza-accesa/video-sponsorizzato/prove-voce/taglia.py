import sys, json, re, subprocess
src, outdir = sys.argv[1], sys.argv[2]
import os; os.makedirs(outdir, exist_ok=True)
testi = json.load(open('/home/user/ad-mycity/creativi/studio-social/voci/mc-2026-12-07-campagna/durate.json'))['testi']
err = subprocess.run(['ffmpeg','-nostdin','-i',src,'-af','silencedetect=noise=-35dB:d=0.15','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: ([\d.]+)',err)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',err)]
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',src],capture_output=True,text=True).stdout)
sil=list(zip(st,en))
# togli silenzio iniziale/finale
inizio = sil[0][1] if sil and sil[0][0] < 0.05 else 0.0
fine = sil[-1][0] if sil and sil[-1][1] > dur-0.05 else dur
interni=[s for s in sil if s[0]>inizio+0.1 and s[1]<fine-0.1]
tot=sum(len(t) for t in testi); cum=0; scelti=[]
for t in testi[:-1]:
    cum+=len(t); atteso=inizio+(fine-inizio)*cum/tot
    cand=[s for s in interni if s not in scelti and (s[1]-s[0])>=0.2]
    s=min(cand,key=lambda s: abs((s[0]+s[1])/2-atteso)); scelti.append(s)
scelti.sort()
bordi=[inizio]+[ (a+b)/2 for a,b in scelti ]+[fine]
durate=[]
for i in range(8):
    a,b=bordi[i],bordi[i+1]
    o=f'{outdir}/{i}.mp3'
    # taglia e togli il silenzio ai bordi del pezzo
    subprocess.run(['ffmpeg','-nostdin','-v','error','-y','-ss',f'{a:.3f}','-to',f'{b:.3f}','-i',src,'-af','silenceremove=start_periods=1:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_threshold=-40dB,areverse,afade=t=in:d=0.02','-c:a','libmp3lame','-q:a','2',o],check=True)
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',o],capture_output=True,text=True).stdout); durate.append(round(d,3))
print(outdir, durate, round(sum(durate),2))
json.dump({'durate':durate,'testi':testi},open(f'{outdir}/durate.json','w'),indent=1,ensure_ascii=False)
