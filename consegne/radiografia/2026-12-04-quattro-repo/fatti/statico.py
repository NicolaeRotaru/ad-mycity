import os,re,sys,subprocess,hashlib,json,collections
root=sys.argv[1]; out=sys.argv[2]
files=subprocess.run(['git','-C',root,'ls-files'],capture_output=True,text=True).stdout.split('\n')
code=[f for f in files if re.search(r'\.(ts|tsx|js|mjs|cjs|jsx)$',f) and '.min.' not in f]
R={'file':len(code)}
sizes=[];pat={'any':r':\s*any\b|as any\b|<any>','ts_ignore':r'@ts-(ignore|nocheck|expect-error)','eslint_disable':r'eslint-disable','console':r'console\.(log|debug|info)\(','todo':r'\b(TODO|FIXME|HACK|XXX)\b','use_client':r"^['\"]use client['\"]",'service_role':r'service_?role|SERVICE_ROLE','dangerouslySetInnerHTML':r'dangerouslySetInnerHTML','eval':r'\beval\(|new Function\(','select_star':r"select\(\s*['\"]\*['\"]"}
cnt=collections.Counter(); where=collections.defaultdict(list)
win=collections.defaultdict(set)
for f in code:
    p=os.path.join(root,f)
    try: t=open(p,encoding='utf-8',errors='ignore').read()
    except: continue
    L=t.split('\n'); sizes.append((len(L),f))
    for k,rx in pat.items():
        n=len(re.findall(rx,t,re.M))
        if n: cnt[k]+=n; where[k].append((n,f))
    if '/test' in f or f.startswith('tests') or '.test.' in f or '.spec.' in f: continue
    norm=[re.sub(r'\s+',' ',x).strip() for x in L]
    norm=[x for x in norm if x and not x.startswith(('import ','//','*','/*'))]
    for i in range(0,max(0,len(norm)-10)):
        blk='\n'.join(norm[i:i+10])
        if len(blk)<300: continue
        win[hashlib.md5(blk.encode()).hexdigest()].add(f)
sizes.sort(reverse=True)
R['righe_totali']=sum(s for s,_ in sizes)
R['file_oltre_500']=sum(1 for s,_ in sizes if s>500); R['file_oltre_1000']=sum(1 for s,_ in sizes if s>1000)
R['piu_grandi']=sizes[:25]
R['conteggi']=dict(cnt)
R['dove']={k:sorted(v,reverse=True)[:8] for k,v in where.items()}
dup=[v for v in win.values() if len(v)>1]
R['blocchi_10righe_duplicati_fra_file']=len(dup)
pair=collections.Counter()
for v in dup:
    v=sorted(v)
    for i in range(len(v)):
        for j in range(i+1,len(v)): pair[(v[i],v[j])]+=1
R['coppie_piu_duplicate']=[(n,a,b) for (a,b),n in pair.most_common(15)]
json.dump(R,open(out,'w'),ensure_ascii=False,indent=1)
print(json.dumps({k:R[k] for k in ['file','righe_totali','file_oltre_500','file_oltre_1000','conteggi','blocchi_10righe_duplicati_fra_file']},ensure_ascii=False))
