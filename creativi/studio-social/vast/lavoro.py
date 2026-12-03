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
if L.get("voce_motore") == "qwen3":
    # voce più umana (3/12): disegnata a parole, poi letta di fila; Whisper trova dove finisce ogni frase
    MODELLI.update({
        "voce_disegno": ("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", "apache-2.0"),
        "voce_clona": ("Qwen/Qwen3-TTS-12Hz-1.7B-Base", "apache-2.0"),
        "trascrivi": ("openai/whisper-large-v3-turbo", "mit"),
    })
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
if L.get("voci") and L.get("voce_motore", "kokoro") == "kokoro" and licenze["voci"]["ok"]:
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

# ---------- VOCI con Qwen3-TTS ----------
# Kokoro letto frase per frase suonava come un elenco (Gemini, 3/12: naturalezza 3-4 su 10, «nessun respiro»).
# Qui la voce si DISEGNA con una descrizione (nessuna persona vera clonata), la stessa voce legge il reel DI FILA,
# e il taglio per scena si mette nel punto più silenzioso dove Whisper sente finire ogni frase.
# Più prese per reel: vince quella che Whisper trascrive più fedele al testo (niente parole saltate o inventate).
if L.get("voci") and L.get("voce_motore") == "qwen3" and licenze["voce_disegno"]["ok"] and licenze["voce_clona"]["ok"]:
    import re, difflib
    import numpy as np, soundfile as sf, librosa
    from qwen_tts import Qwen3TTSModel

    def carica_tts(repo):
        ultimo = None
        for att in ("sdpa", None):
            try:
                kw = {"device_map": "cuda:0", "dtype": torch.bfloat16}
                if att:
                    kw["attn_implementation"] = att
                m = Qwen3TTSModel.from_pretrained(repo, **kw)
                stato["attenzione_voce"] = att or "predefinita"
                return m
            except Exception as e:
                ultimo = e
        raise ultimo

    norm = lambda t: re.sub(r"[^a-zàèéìíòóùú]", "", t.lower())

    def taglia(wav, sr, frasi):
        """Divide la lettura di fila in un pezzo per frase. Ritorna (pezzi o None, somiglianza, trascritto)."""
        w16 = librosa.resample(wav, orig_sr=sr, target_sr=16000)
        out = asr({"raw": w16, "sampling_rate": 16000}, return_timestamps="word",
                  generate_kwargs={"language": "italian", "task": "transcribe"})
        parole = [c for c in out.get("chunks", []) if c.get("timestamp") and c["timestamp"][0] is not None]
        testo_asr = out.get("text", "")
        a, confini = "", []
        for f in frasi:
            a += norm(f); confini.append(len(a))
        b, padrone = "", []
        for i, c in enumerate(parole):
            n = norm(c["text"]); b += n; padrone += [i] * len(n)
        sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
        simil = sm.ratio()
        if simil < 0.8 or not parole:
            return None, simil, testo_asr
        blocchi = [x for x in sm.get_matching_blocks() if x[2]]
        def in_b(ia):
            prima = None
            for x, y, n in blocchi:
                if x <= ia < x + n:
                    return y + ia - x
                if x + n <= ia:
                    prima = y + n - 1
            return prima
        tagli, fr = [0], max(1, int(0.01 * sr))
        for j in range(len(frasi) - 1):
            ib = in_b(confini[j] - 1)
            if ib is None or padrone[ib] + 1 >= len(parole):
                return None, simil, testo_asr
            wi = padrone[ib]
            fine = parole[wi]["timestamp"][1] or parole[wi]["timestamp"][0]
            inizio = parole[wi + 1]["timestamp"][0]
            lo = int(max(0.0, min(fine, inizio) - 0.12) * sr)
            hi = min(len(wav), int((max(fine, inizio) + 0.12) * sr))
            if hi - lo > 3 * fr:
                en = [float(np.sqrt(np.mean(wav[k:k + fr] ** 2))) for k in range(lo, hi - fr, max(1, fr // 2))]
                t = lo + int(np.argmin(en)) * max(1, fr // 2) + fr // 2
            else:
                t = int((fine + inizio) / 2 * sr)
            tagli.append(max(t, tagli[-1] + 1))
        tagli.append(len(wav))
        if any(tagli[k + 1] - tagli[k] < int(0.4 * sr) for k in range(len(tagli) - 1)):
            return None, simil, testo_asr
        pezzi = [wav[tagli[k]:tagli[k + 1]].copy() for k in range(len(tagli) - 1)]
        # silenzio lungo in testa e in coda tolto (ne resta un respiro), dissolvenza di 8 ms ai bordi: niente clic
        _, (i0, _) = librosa.effects.trim(pezzi[0], top_db=40)
        pezzi[0] = pezzi[0][max(0, i0 - int(0.08 * sr)):]
        _, (_, i1) = librosa.effects.trim(pezzi[-1], top_db=40)
        pezzi[-1] = pezzi[-1][:min(len(pezzi[-1]), i1 + int(0.25 * sr))]
        d = int(0.008 * sr)
        for p in pezzi:
            if len(p) > 2 * d:
                p[:d] *= np.linspace(0, 1, d); p[-d:] *= np.linspace(1, 0, d)
        return pezzi, simil, testo_asr

    os.makedirs(f"{OUT}/voci", exist_ok=True)
    stato["fase"] = "voci: disegno la voce"; salva()
    s = time.time()
    disegno = carica_tts(MODELLI["voce_disegno"][0])
    riferimenti = {}
    for nome, p in (L.get("persone") or {}).items():
        wavs, sr = disegno.generate_voice_design(text=p["frase"], language="Italian", instruct=p["istruzione"])
        w = np.asarray(wavs[0], dtype=np.float32)
        sf.write(f"{OUT}/voci/_riferimento-{nome}.wav", w, sr)
        riferimenti[nome] = (w, sr, p["frase"])
    tempo("disegno_voce", time.time() - s)
    # voce_stile «disegno»: ogni reel lo legge direttamente il modello che disegna, con la persona più il TONO di
    # quel reel (ironico, intimo…). La copia dalla voce di prova (Base) tiene un tono solo per tutto.
    DISEGNO = L.get("voce_stile") == "disegno"
    if DISEGNO:
        clona, prompt_di = None, {n: None for n in riferimenti}
    else:
        del disegno; libera()
        stato["fase"] = "voci: carico la voce e Whisper"; salva()
        clona = carica_tts(MODELLI["voce_clona"][0])
        prompt_di = {n: clona.create_voice_clone_prompt(ref_audio=(w, sr), ref_text=t) for n, (w, sr, t) in riferimenti.items()}
    asr = None
    if licenze["trascrivi"]["ok"]:
        from transformers import pipeline
        asr = pipeline("automatic-speech-recognition", model=MODELLI["trascrivi"][0], torch_dtype=torch.float16,
                       device="cuda:0", chunk_length_s=30)

    def leggi(testo, pr, istruzione=None):
        if DISEGNO:
            wavs, sr = disegno.generate_voice_design(text=testo, language="Italian", instruct=istruzione)
        else:
            wavs, sr = clona.generate_voice_clone(text=testo, language="Italian", voice_clone_prompt=pr)
        return np.asarray(wavs[0], dtype=np.float32), sr

    for r in L["voci"]:
        cart = f"{OUT}/voci/{r['id']}"
        os.makedirs(cart, exist_ok=True)
        stato["fase"] = f"voce {r['id']}"; salva()
        try:
            pr = prompt_di.get(r.get("persona")) or next(iter(prompt_di.values()))
            pers = (L.get("persone") or {}).get(r.get("persona")) or next(iter((L.get("persone") or {}).values()), {})
            istr = (pers.get("istruzione", "") + (" In this video: " + r["tono"] if r.get("tono") else "")).strip()
            idx = [k for k, f in enumerate(r["frasi"]) if f]
            frasi = [r["frasi"][k].strip() for k in idx]
            migliore, prese = None, []
            for presa in range(int(L.get("prese_voce", 3))):
                s = time.time()
                wav, sr = leggi(" ".join(frasi), pr, istr)
                sf.write(f"{cart}/_presa-{presa}.wav", wav, sr)
                pezzi, simil, trascritto = taglia(wav, sr, frasi) if asr else (None, 0.0, "")
                prese.append({"presa": presa, "somiglianza": round(simil, 3), "secondi": round(len(wav) / sr, 2), "tagliata": pezzi is not None})
                tempo("presa_voce", time.time() - s)
                # a fedeltà quasi uguale (entro un punto) vince la presa più corta: il 4/12 ha vinto una presa da 42 s
                # (99,6%) su una da 26,6 s (99,4%) e il reel non stava più nei 30 s
                if pezzi and (migliore is None or simil > migliore[1] + 0.01
                              or (simil >= migliore[1] - 0.01 and len(wav) < migliore[5])):
                    migliore = (pezzi, simil, presa, trascritto, sr, len(wav))
            if migliore:
                pezzi, simil, presa, trascritto, sr, _ = migliore
                for k, p in zip(idx, pezzi):
                    sf.write(f"{cart}/{k}.wav", p, sr)
                metodo = {"metodo": "di fila, tagliata per scena con Whisper", "presa_scelta": presa,
                          "somiglianza_al_testo": round(simil, 3), "trascritto": trascritto, "prese": prese}
            else:
                for k, f in zip(idx, frasi):
                    wav, sr = leggi(f, pr, istr)
                    sf.write(f"{cart}/{k}.wav", wav, sr)
                metodo = {"metodo": "frase per frase (il taglio della lettura di fila non è riuscito)", "prese": prese}
            json.dump(metodo, open(f"{cart}/metodo.json", "w"), ensure_ascii=False, indent=1)
            stato["fatti"]["voci"].append(r["id"])
        except Exception as e:
            stato["errori"].append({"pezzo": r["id"], "errore": str(e)[:300], "dove": traceback.format_exc()[-600:]})
        salva()
    if clona is not None:
        del clona
    if DISEGNO:
        del disegno
    libera()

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
