# Il lavoro vero sulla scheda vast.ai: foto (Qwen-Image + Lightning 8 passi), voci (Kokoro), clip video (Wan 2.2 TI2V-5B).
# FLUX.1 schnell è stato scartato il 3/12: licenza Apache 2.0 ma «gated» su Hugging Face (chiede login e token).
# Legge /work/lavoro.json (lo prepara vast-genera.mjs dal calendario) e scrive in /work/out/:
#   foto/<id>.jpg · voci/<reel>/<n>.wav · clip/<id>.mp4 · licenze.json · stato.json (avanzamento, tempi, errori)
# Modelli scelti perché gratuiti e con licenza per uso commerciale; la licenza si rilegge qui dall'API di Hugging Face
# e finisce in licenze.json: se non è quella attesa il modello NON si usa.
import gc, json, os, time, traceback, urllib.request
import torch

W = "/work"
OUT = W + "/out"
L = json.load(open(W + "/lavoro.json"))
stato = {"fase": "licenze", "fatti": {"foto": [], "voci": [], "clip": []}, "errori": [], "tempi": {}, "finito": False}
t0 = time.time()

def salva():
    stato["secondi"] = round(time.time() - t0)
    # un file provvisorio per filo: il misuratore del disco scrive anche lui, e due fili sullo stesso .tmp si pestano
    import threading
    tmp = f"{OUT}/stato.json.{threading.get_ident()}.tmp"
    json.dump(stato, open(tmp, "w"), indent=1)
    os.replace(tmp, OUT + "/stato.json")

def misura_disco():
    # quanti GB di modelli sono già scaricati: dice se il download avanza o è fermo
    import shutil, subprocess, threading
    def giro():
        while not stato["finito"]:
            try:
                stato["modelli_gb"] = round(int(subprocess.run(["du", "-sb", os.environ.get("HF_HOME", "/work/hf")], capture_output=True, text=True).stdout.split()[0]) / 1e9, 1)
                stato["disco_libero_gb"] = round(shutil.disk_usage("/work").free / 1e9, 1)
                salva()
            except Exception:
                pass
            time.sleep(30)
    threading.Thread(target=giro, daemon=True).start()

misura_disco()

def tempo(chiave, s):
    stato["tempi"].setdefault(chiave, []).append(round(s, 1))

MODELLI = {
    "foto": ("Qwen/Qwen-Image", "apache-2.0"),
    "acceleratore": ("lightx2v/Qwen-Image-Lightning", "apache-2.0"),
    "voci": ("hexgrad/Kokoro-82M", "apache-2.0"),
    "clip": ("Wan-AI/Wan2.2-TI2V-5B-Diffusers", "apache-2.0"),
}
licenze = {}
for fase, (repo, attesa) in MODELLI.items():
    try:
        info = json.load(urllib.request.urlopen(f"https://huggingface.co/api/models/{repo}", timeout=30))
        lic = (info.get("cardData") or {}).get("license") or next((t[8:] for t in info.get("tags", []) if t.startswith("license:")), None)
        # Trappola pagata il 3/12 (0,30 $): FLUX.1-schnell è Apache 2.0 ma «gated», cioè chiede login e token.
        # Sulla scheda non va nessun token: un modello gated qui NON si usa.
        licenze[fase] = {"repo": repo, "licenza": lic, "ok": lic == attesa and not info.get("gated"), "gated": info.get("gated")}
    except Exception as e:
        licenze[fase] = {"repo": repo, "licenza": None, "ok": False, "errore": str(e)[:200]}
json.dump(licenze, open(OUT + "/licenze.json", "w"), indent=1)
stato["licenze"] = licenze
salva()

def libera():
    gc.collect()
    torch.cuda.empty_cache()

# ---------- FOTO ----------
if L.get("foto") and licenze["foto"]["ok"]:
    stato["fase"] = "foto: scarico il modello"; salva()
    import math
    from diffusers import DiffusionPipeline, FlowMatchEulerDiscreteScheduler
    s = time.time()
    veloce = licenze["acceleratore"]["ok"]
    if veloce:
        # impostazioni del sampler indicate da lightx2v per l'acceleratore a 8 passi
        sched = FlowMatchEulerDiscreteScheduler.from_config({
            "base_image_seq_len": 256, "base_shift": math.log(3), "invert_sigmas": False, "max_image_seq_len": 8192,
            "max_shift": math.log(3), "num_train_timesteps": 1000, "shift": 1.0, "shift_terminal": None,
            "stochastic_sampling": False, "time_shift_type": "exponential", "use_beta_sigmas": False,
            "use_dynamic_shifting": True, "use_exponential_sigmas": False, "use_karras_sigmas": False})
        pipe = DiffusionPipeline.from_pretrained(MODELLI["foto"][0], scheduler=sched, torch_dtype=torch.bfloat16)
        from huggingface_hub import list_repo_files
        # il file dell'acceleratore a 8 passi più recente (V1.0, V1.1, V2.0…), mai le versioni fp8 o per l'editing
        import re as _re
        cand = sorted([f for f in list_repo_files(MODELLI["acceleratore"][0]) if f.endswith(".safetensors") and "8steps" in f
                       and "Edit" not in f and "fp8" not in f.lower()], key=lambda f: [int(x) for x in _re.findall(r"V(\d+)\.(\d+)", f)[0]] if _re.findall(r"V(\d+)\.(\d+)", f) else [0, 0])
        stato["acceleratore_file"] = cand[-1] if cand else None
        if cand:
            pipe.load_lora_weights(MODELLI["acceleratore"][0], weight_name=cand[-1])
        else:
            veloce = False
    else:
        pipe = DiffusionPipeline.from_pretrained(MODELLI["foto"][0], torch_dtype=torch.bfloat16)
    stato["foto_veloce"] = veloce
    os.makedirs(OUT + "/foto", exist_ok=True)
    NEGF = "text, letters, words, watermark, logo, signage, readable sign, face, portrait, deformed hands, extra fingers, cartoon, illustration, CGI, plastic skin, oversaturated"
    # Misurato il 3/12 sulla RTX 6000 Ada: con il modello che va e viene dalla memoria (offload) una foto prende ~60 s.
    # Più veloce: prima si scrivono TUTTI i testi col codificatore sulla scheda, poi il codificatore esce e il modello
    # delle immagini (41 GB) resta sulla scheda da 48 GB. Se non ci sta o qualcosa va storto, si torna all'offload.
    modo = "offload"
    embeds = {}
    if veloce:
        try:
            pipe.text_encoder.to("cuda")
            with torch.no_grad():
                for f in L["foto"]:
                    pe, pm = pipe.encode_prompt(prompt=f["prompt"], device=torch.device("cuda"), num_images_per_prompt=1)
                    embeds[f["id"]] = (pe.to("cpu"), pm.to("cpu") if pm is not None else None)
            pipe.text_encoder.to("cpu"); libera()
            pipe.transformer.to("cuda"); pipe.vae.to("cuda")
            modo = "tutto-sulla-scheda"
        except Exception as e:
            stato["errori"].append({"pezzo": "preparazione-veloce", "errore": str(e)[:300]})
    def a_offload():
        global modo
        try:
            pipe.to("cpu")
        except Exception:
            pass
        libera()
        pipe.enable_model_cpu_offload()
        modo = "offload"
    if modo == "offload":
        a_offload()
    stato["foto_modo"] = modo
    tempo("carica_foto", time.time() - s)
    def una_foto(f):
        g = torch.Generator("cpu").manual_seed(f.get("seme", 7))
        if not veloce:
            return pipe(prompt=f["prompt"], width=f["w"], height=f["h"], generator=g, num_inference_steps=40, true_cfg_scale=4.0, negative_prompt=NEGF).images[0]
        if modo == "tutto-sulla-scheda":
            pe, pm = embeds[f["id"]]
            return pipe(prompt_embeds=pe.to("cuda"), prompt_embeds_mask=pm.to("cuda") if pm is not None else None, width=f["w"], height=f["h"],
                        generator=g, num_inference_steps=8, true_cfg_scale=1.0).images[0]
        return pipe(prompt=f["prompt"], width=f["w"], height=f["h"], generator=g, num_inference_steps=8, true_cfg_scale=1.0).images[0]
    for f in L["foto"]:
        stato["fase"] = f"foto {f['id']}"; salva()
        try:
            s = time.time()
            try:
                img = una_foto(f)
            except Exception as e:
                if modo != "tutto-sulla-scheda":
                    raise
                # non ci sta o il dispositivo non torna: si passa all'offload e si rifà la stessa foto
                stato["errori"].append({"pezzo": f["id"], "errore": "veloce fallito, passo all'offload: " + str(e)[:200]})
                a_offload(); stato["foto_modo"] = modo
                img = una_foto(f)
            img.save(f"{OUT}/foto/{f['id']}.jpg", quality=95)
            tempo("foto", time.time() - s)
            stato["fatti"]["foto"].append(f["id"])
        except Exception as e:
            stato["errori"].append({"pezzo": f["id"], "errore": str(e)[:300], "dove": traceback.format_exc()[-600:]})
        salva()
    del pipe; libera()

# ---------- VOCI ----------
if L.get("voci") and licenze["voci"]["ok"]:
    stato["fase"] = "voci: scarico il modello"; salva()
    import numpy as np, soundfile as sf
    from kokoro import KPipeline
    s = time.time()
    kp = KPipeline(lang_code="i", repo_id=MODELLI["voci"][0])
    tempo("carica_voci", time.time() - s)
    for r in L["voci"]:
        cart = f"{OUT}/voci/{r['id']}"
        os.makedirs(cart, exist_ok=True)
        stato["fase"] = f"voce {r['id']}"; salva()
        try:
            for k, frase in enumerate(r["frasi"]):
                if not frase:
                    continue
                s = time.time()
                pezzi = [a.cpu().numpy() if hasattr(a, "cpu") else np.asarray(a) for _, _, a in kp(frase, voice=r.get("voce", "if_sara"), speed=r.get("velocita", 1.0))]
                sf.write(f"{cart}/{k}.wav", np.concatenate(pezzi), 24000)
                tempo("frase", time.time() - s)
            stato["fatti"]["voci"].append(r["id"])
        except Exception as e:
            stato["errori"].append({"pezzo": r["id"], "errore": str(e)[:300]})
        salva()
    del kp; libera()

# ---------- CLIP ----------
if L.get("clip") and licenze["clip"]["ok"]:
    stato["fase"] = "clip: scarico il modello"; salva()
    from PIL import Image
    from diffusers import AutoencoderKLWan, WanImageToVideoPipeline
    from diffusers.utils import export_to_video
    s = time.time()
    vae = AutoencoderKLWan.from_pretrained(MODELLI["clip"][0], subfolder="vae", torch_dtype=torch.float32)
    pipe = WanImageToVideoPipeline.from_pretrained(MODELLI["clip"][0], vae=vae, torch_dtype=torch.bfloat16)
    pipe.enable_model_cpu_offload()
    tempo("carica_clip", time.time() - s)
    os.makedirs(OUT + "/clip", exist_ok=True)
    NEG = ("bright colors, overexposed, static, blurred details, subtitles, text, watermark, logo, style, artwork, painting, "
           "worst quality, low quality, JPEG artifacts, ugly, deformed, extra fingers, poorly drawn hands, poorly drawn face, "
           "disfigured, malformed limbs, fused fingers, still picture, messy background, many people in the background, walking backwards, "
           "face, faces, human face, person looking at camera, portrait, profile of a face, head turning, smiling people, text, letters, writing")
    opz = L.get("opzioni_clip", {})
    for c in L["clip"]:
        stato["fase"] = f"clip {c['id']}"; salva()
        try:
            src = next((p for p in (f"{OUT}/foto/{c['id']}.jpg", f"{W}/img-{c['id']}.jpg") if os.path.exists(p)), None)
            if not src:
                raise RuntimeError("manca la foto di partenza")
            w, h = opz.get("w", 704), opz.get("h", 1280)
            img = Image.open(src).convert("RGB")
            # ritaglio al centro alla proporzione della clip, poi misura
            r = w / h
            if img.width / img.height > r:
                nw = int(img.height * r); img = img.crop(((img.width - nw) // 2, 0, (img.width - nw) // 2 + nw, img.height))
            else:
                nh = int(img.width / r); img = img.crop((0, (img.height - nh) // 2, img.width, (img.height - nh) // 2 + nh))
            img = img.resize((w, h), Image.LANCZOS)
            s = time.time()
            fr = pipe(image=img, prompt=c["prompt"], negative_prompt=NEG, width=w, height=h, num_frames=opz.get("fotogrammi", 121),
                      guidance_scale=opz.get("guida", 5.0), num_inference_steps=opz.get("passi", 40),
                      generator=torch.Generator("cpu").manual_seed(c.get("seme", 7))).frames[0]
            export_to_video(fr, f"{OUT}/clip/{c['id']}.mp4", fps=24)
            tempo("clip", time.time() - s)
            stato["fatti"]["clip"].append(c["id"])
        except Exception as e:
            stato["errori"].append({"pezzo": c["id"], "errore": str(e)[:300], "dove": traceback.format_exc()[-600:]})
        salva()

stato["fase"] = "finito"
stato["finito"] = True
salva()
