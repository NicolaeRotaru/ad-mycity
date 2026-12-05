import sys, subprocess, numpy as np
def f0s(path):
    raw = subprocess.run(['ffmpeg','-nostdin','-v','error','-i',path,'-ac','1','-ar','16000','-f','s16le','-'],capture_output=True).stdout
    x = np.frombuffer(raw,dtype=np.int16).astype(np.float32)/32768
    n=640; hop=160; out=[]; en=[]
    for i in range(0,len(x)-n,hop):
        f=x[i:i+n]*np.hanning(n); e=np.sqrt((f**2).mean()); en.append(e)
        ac=np.correlate(f,f,'full')[n-1:]
        lo,hi=int(16000/400),int(16000/70)
        k=lo+np.argmax(ac[lo:hi]); out.append((e, 16000/k, ac[k]/(ac[0]+1e-9)))
    thr=np.percentile(en,60)*0.5
    v=np.array([p for e,p,c in out if e>thr and c>0.45])
    st=12*np.log2(v/np.median(v))
    return len(v), np.std(st), np.percentile(st,95)-np.percentile(st,5)
for p in sys.argv[1:]:
    nv,sd,rg=f0s(p); print(f'{p:34s} variazione {sd:4.1f} semitoni · escursione {rg:4.1f}')
