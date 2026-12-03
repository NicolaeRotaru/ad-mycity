import json,re,datetime,os
QUI = os.path.dirname(os.path.abspath(__file__))  # si lancia da qualunque cartella
exec(open(os.path.join(QUI, 'gen_storie.py')).read()); exec(open(os.path.join(QUI, 'gen_feed.py')).read())
SUF="no text, no logos, no readable signs, no recognizable real landmark, no identifiable faces"
def prompt(desc,fmt):
    d=re.sub(r',?\s*(9:16|4:5)$','',desc)
    return f"{d}, {fmt} vertical composition, photorealistic editorial photograph, 35mm lens, soft natural light, shallow depth of field, {SUF}"
def auto_dc(testo,extra):
    dc=list(extra)
    if re.search(r'saldi',testo,re.I): dc.append("Saldi del 5 gennaio in Emilia-Romagna: data trovata in una fonte sola, da confermare prima di uscire")
    if re.search(r'befana|6 gennaio',testo,re.I): dc.append("Befana e 6 gennaio: confermare le date e che sia giorno festivo/evento in città")
    if re.search(r'MyCity',testo) and not any('MyCity' in x for x in dc): dc.append("Cita la campagna MyCity «Piacenza resta accesa» come fatto della città, senza nomi: confermare che a quella data sia già partita")
    return list(dict.fromkeys(dc))
out=[]
wd=lambda d: datetime.date(2027,1,d).weekday()  # 5 sab 6 dom
for d in range(2,32):
    day=f"2027-01-{d:02d}"
    if d in FEED:
        f=FEED[d]; id=f"sdg-2027-01-{d:02d}-feed"
        v=dict(id=id,marchio="sdg",giorno=day,ora=f['ora'],formato=f['fmt'],canali=["instagram","facebook","tiktok"],pilastro=f['pil'],obiettivo=f['ob'],titolo=f['titolo'],gancio=f['gancio'])
        fid=lambda n: None if n is None else f"{id}-f{n}"
        if f['fmt']=='reel':
            v['scene']=[dict(durata=s[0],testo=s[1],sotto=s[2],foto=(fid(s[3]) if s[4]!='cta' else None),stile=s[4]) for s in f['corpo']]
        else:
            v['slide']=[dict(titolo=s[0],testo=s[1],foto=fid(s[2])) for s in f['corpo']]
        v['foto_ai']=[dict(id=fid(i+1),formato=fm,prompt=prompt(ds,fm)) for i,(ds,fm) in enumerate(f['foto'])]
        if f['musica']:
            u,b=f['musica'].split(','); v['musica']=dict(umore=u,bpm=int(b))
        v.update(didascalia=f['did'],testo_tiktok=f['tt'],hashtag=f['hs'],cta=f['cta'],link=None,primo_commento=None,etichetta_ai=True)
        alltxt=json.dumps(v,ensure_ascii=False)
        if 'numeri' in f: v['numeri']=f['numeri']
        v['da_confermare']=auto_dc(alltxt,f['dc']); v['stato']="da_approvare"
        out.append(v)
    tema,st=STORIE[d]
    for n,(t,ad,at,op) in enumerate(st,1):
        v=dict(id=f"sdg-2027-01-{d:02d}-storia-{n}",marchio="sdg",giorno=day,ora={1:"08:00",2:"13:00",3:"20:30"}[n],formato="storia",
          canali=["instagram","facebook"],pilastro={1:T,2:E,3:D}[n],obiettivo={1:"salvataggi",2:"commenti",3:"messaggi"}[n],
          titolo=f"Storia {n} · {tema}",gancio=" ".join(t.split()[:8]),
          storia=dict(testo=t,adesivo=ad,adesivo_testo=at,opzioni=op,foto=None),foto_ai=[],didascalia=None,testo_tiktok=None,hashtag=[],
          cta={1:"Nessuna: compito del giorno",2:"Rispondi al sondaggio o al quiz",3:"Scrivi DIAGNOSI in messaggio privato"}[n],
          link=None,primo_commento=None,etichetta_ai=False)
        if d in CALENDARIO: v['calendario']=CALENDARIO[d]
        v['da_confermare']=auto_dc(json.dumps(v,ensure_ascii=False),[]); v['stato']="da_approvare"
        out.append(v)
json.dump(out,open(os.path.join(QUI, '..', '..', '..', 'sdg', 'gennaio-parte-content.json'),'w'),ensure_ascii=False,indent=2)
print(len(out),sum(1 for x in out if x['formato']=='storia'))
