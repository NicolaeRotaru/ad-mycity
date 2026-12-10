# Sulla scheda: prende i lavori da /work/job-*.json (lista di {nome, immagine, prompt, seed, passi, w, h}), li passa a ComfyUI, salva JPEG in /work/out/foto.
import json, os, time, glob, urllib.request, shutil, traceback
from PIL import Image
W="/work"; OUT=W+"/out"; C="http://127.0.0.1:8188"; COMFY="/workspace/ComfyUI"
def http(path, data=None):
    req=urllib.request.Request(C+path, data=json.dumps(data).encode() if data is not None else None, headers={"Content-Type":"application/json"})
    return json.load(urllib.request.urlopen(req, timeout=60))
def grafo(j):
    return {
     "1":{"class_type":"UNETLoader","inputs":{"unet_name":"qwen_image_edit_2509_fp8_e4m3fn.safetensors","weight_dtype":"default"}},
     "2":{"class_type":"CLIPLoader","inputs":{"clip_name":"qwen_2.5_vl_7b_fp8_scaled.safetensors","type":"qwen_image","device":"default"}},
     "3":{"class_type":"VAELoader","inputs":{"vae_name":"qwen_image_vae.safetensors"}},
     "4":{"class_type":"LoraLoaderModelOnly","inputs":{"model":["1",0],"lora_name":"Qwen-Image-Edit-2509-Lightning-4steps-V1.0-bf16.safetensors","strength_model":1.0}},
     "5":{"class_type":"ModelSamplingAuraFlow","inputs":{"model":["4",0],"shift":3.0}},
     "6":{"class_type":"CFGNorm","inputs":{"model":["5",0],"strength":1.0}},
     "7":{"class_type":"LoadImage","inputs":{"image":j["immagine"]}},
     "9":{"class_type":"TextEncodeQwenImageEditPlus","inputs":{"clip":["2",0],"prompt":j["prompt"],"vae":["3",0],"image1":["7",0]}},
     "10":{"class_type":"ConditioningZeroOut","inputs":{"conditioning":["9",0]}},
     "11":{"class_type":"EmptySD3LatentImage","inputs":{"width":j.get("w",1328),"height":j.get("h",1328),"batch_size":1}},
     "12":{"class_type":"KSampler","inputs":{"model":["6",0],"seed":j.get("seed",1),"steps":j.get("passi",4),"cfg":1.0,"sampler_name":"euler","scheduler":"simple","positive":["9",0],"negative":["10",0],"latent_image":["11",0],"denoise":1.0}},
     "13":{"class_type":"VAEDecode","inputs":{"samples":["12",0],"vae":["3",0]}},
     "14":{"class_type":"SaveImage","inputs":{"images":["13",0],"filename_prefix":"foto_"+j["nome"]}}}
def stato(extra=None):
    el=[]
    for f in glob.glob(OUT+"/foto/*.jpg"):
        s=os.stat(f); el.append({"p":"foto/"+os.path.basename(f),"b":s.st_size,"m":s.st_mtime})
    st={"elenco":el,"quando":time.time(),"pronto":True}
    st.update(extra or {})
    json.dump(st,open(OUT+"/stato.json.tmp","w")); os.replace(OUT+"/stato.json.tmp",OUT+"/stato.json")
fatti=set(); stato({"nota":"in attesa di lavori"})
while not os.path.exists(W+"/fine"):
    for jf in sorted(glob.glob(W+"/job-*.json")):
        if jf in fatti: continue
        fatti.add(jf)
        for j in json.load(open(jf)):
            t=time.time()
            try:
                pid=http("/prompt",{"prompt":grafo(j)})["prompt_id"]
                while True:
                    h=http("/history/"+pid)
                    if pid in h and h[pid].get("outputs"): break
                    if pid in h and h[pid].get("status",{}).get("status_str")=="error": raise RuntimeError(json.dumps(h[pid]["status"])[:600])
                    time.sleep(1.5)
                im=h[pid]["outputs"]["14"]["images"][0]
                src=os.path.join(COMFY,"output",im.get("subfolder",""),im["filename"])
                Image.open(src).convert("RGB").save(OUT+"/foto/"+j["nome"]+".jpg",quality=95)
                print(f"fatto {j['nome']} in {time.time()-t:.0f}s",flush=True)
            except Exception as e:
                print("ERRORE",j["nome"],e,flush=True); traceback.print_exc()
            stato({"ultimo":j["nome"],"secondi":round(time.time()-t)})
    time.sleep(2)
print("fine richiesta",flush=True)
