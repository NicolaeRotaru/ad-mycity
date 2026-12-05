// I grafi di ComfyUI nel formato delle API (POST /prompt), costruiti dai modelli di flusso ufficiali del 4/12/2026.
// Ogni nodo, ogni nome di ingresso e ogni valore di partenza viene da lì o dal codice dei nodi:
//   - Wan 2.2 14B: video_wan2_2_14B_i2v.json e video_wan2_2_14B_flf2v.json (Comfy-Org/workflow_templates);
//     l'ordine delle uscite di WanImageToVideo e WanFirstLastFrameToVideo (positive, negative, latent) da comfy_extras/nodes_wan.py.
//   - Due passate: il modello «alto rumore» fa la prima metà dei passi, il «basso rumore» la seconda.
//     Veloce (bozza): LoRA lightx2v, 4 passi, CFG 1, cambio al passo 2, shift 5. Pieno: 20 passi, CFG 4, cambio al 10, shift 8.
//   - RIFE VFI: ingressi obbligatori da vfi_models/rife/__init__.py di ComfyUI-Frame-Interpolation.
//   - Qwen-Image: image_qwen_image.json; con la LoRA Lightning 8 passi, CFG 1, shift 3,1.
import { MODELLI } from './modelli.mjs';

// La frase negativa di serie dei modelli di flusso Wan (in cinese, così come esce dal modello di flusso ufficiale).
export const NEGATIVO_WAN = '色调艳丽，过曝，静态，细节模糊不清，字幕，风格，作品，画作，画面，静止，整体发灰，最差质量，低质量，JPEG压缩残留，丑陋的，残缺的，多余的手指，画得不好的手部，画得不好的脸部，畸形的，毁容的，形态畸形的肢体，手指融合，静止不动的画面，杂乱的背景，三条腿，背景人很多，倒着走';

export const IMPOSTAZIONI = {
  veloce: { passi: 4, cfg: 1, cambio: 2, shift: 5 },
  pieno: { passi: 20, cfg: 4, cambio: 10, shift: 8 },
};

const multiplo = (v, m) => Math.max(m, Math.round(v / m) * m);

// Il numero di fotogrammi di Wan deve essere 4n+1 (81 = 5 secondi a 16 al secondo).
export function fotogrammiWan(secondi, fps = 16) {
  const n = Math.max(5, Math.round(secondi * fps));
  return Math.round((n - 1) / 4) * 4 + 1;
}

/**
 * Una clip da immagine (i2v) o da prima e ultima immagine (flf2v), con RIFE ×2 e il salvataggio in mp4.
 * @param {object} o
 * @param {string} o.immagine       nome del file già nella cartella input di ComfyUI
 * @param {string} [o.immagineFine] se c'è, si usa WanFirstLastFrameToVideo
 * @param {string} o.positivo
 * @param {string} o.negativo
 * @param {number} o.larghezza  @param {number} o.altezza  @param {number} o.fotogrammi
 * @param {number} o.seme
 * @param {boolean} o.veloce
 * @param {string} o.prefisso   prefisso del file in uscita (cartella output di ComfyUI)
 * @param {number} [o.moltiplicatore=2]  RIFE: 2 vuol dire da 16 a 32 fotogrammi al secondo
 */
export function grafoClip(o) {
  const imp = o.veloce ? IMPOSTAZIONI.veloce : IMPOSTAZIONI.pieno;
  const molt = o.moltiplicatore ?? 2;
  const g = {
    1: { class_type: 'CLIPLoader', inputs: { clip_name: MODELLI.wan_testo.file, type: 'wan', device: 'default' } },
    2: { class_type: 'CLIPTextEncode', inputs: { text: o.positivo, clip: ['1', 0] } },
    3: { class_type: 'CLIPTextEncode', inputs: { text: o.negativo, clip: ['1', 0] } },
    4: { class_type: 'VAELoader', inputs: { vae_name: MODELLI.wan_vae.file } },
    5: { class_type: 'UNETLoader', inputs: { unet_name: MODELLI.wan_alto.file, weight_dtype: 'default' } },
    6: { class_type: 'UNETLoader', inputs: { unet_name: MODELLI.wan_basso.file, weight_dtype: 'default' } },
    11: { class_type: 'LoadImage', inputs: { image: o.immagine } },
  };
  let alto = ['5', 0], basso = ['6', 0];
  if (o.veloce) {
    g[7] = { class_type: 'LoraLoaderModelOnly', inputs: { model: alto, lora_name: MODELLI.wan_lora_alto.file, strength_model: 1 } };
    g[8] = { class_type: 'LoraLoaderModelOnly', inputs: { model: basso, lora_name: MODELLI.wan_lora_basso.file, strength_model: 1 } };
    alto = ['7', 0]; basso = ['8', 0];
  }
  g[9] = { class_type: 'ModelSamplingSD3', inputs: { model: alto, shift: imp.shift } };
  g[10] = { class_type: 'ModelSamplingSD3', inputs: { model: basso, shift: imp.shift } };
  const comuni = { positive: ['2', 0], negative: ['3', 0], vae: ['4', 0], width: multiplo(o.larghezza, 16), height: multiplo(o.altezza, 16), length: o.fotogrammi, batch_size: 1 };
  if (o.immagineFine) {
    g[12] = { class_type: 'LoadImage', inputs: { image: o.immagineFine } };
    g[13] = { class_type: 'WanFirstLastFrameToVideo', inputs: { ...comuni, start_image: ['11', 0], end_image: ['12', 0] } };
  } else {
    g[13] = { class_type: 'WanImageToVideo', inputs: { ...comuni, start_image: ['11', 0] } };
  }
  g[14] = { class_type: 'KSamplerAdvanced', inputs: { model: ['9', 0], positive: ['13', 0], negative: ['13', 1], latent_image: ['13', 2], add_noise: 'enable', noise_seed: o.seme, steps: imp.passi, cfg: imp.cfg, sampler_name: 'euler', scheduler: 'simple', start_at_step: 0, end_at_step: imp.cambio, return_with_leftover_noise: 'enable' } };
  g[15] = { class_type: 'KSamplerAdvanced', inputs: { model: ['10', 0], positive: ['13', 0], negative: ['13', 1], latent_image: ['14', 0], add_noise: 'disable', noise_seed: 0, steps: imp.passi, cfg: imp.cfg, sampler_name: 'euler', scheduler: 'simple', start_at_step: imp.cambio, end_at_step: 10000, return_with_leftover_noise: 'disable' } };
  g[16] = { class_type: 'VAEDecode', inputs: { samples: ['15', 0], vae: ['4', 0] } };
  let fotogrammi = ['16', 0], fps = 16;
  if (molt > 1) {
    g[17] = { class_type: 'RIFE VFI', inputs: { ckpt_name: 'rife426.pth', frames: fotogrammi, clear_cache_after_n_frames: 10, multiplier: molt, fast_mode: true, ensemble: false, scale_factor: 1, dtype: 'float32', torch_compile: false, batch_size: 1 } };
    fotogrammi = ['17', 0]; fps = 16 * molt;
  }
  g[18] = { class_type: 'CreateVideo', inputs: { images: fotogrammi, fps } };
  g[19] = { class_type: 'SaveVideo', inputs: { video: ['18', 0], filename_prefix: o.prefisso, format: 'auto', codec: 'auto' } };
  return Object.fromEntries(Object.entries(g).map(([k, v]) => [String(k), v]));
}

/** L'immagine chiave verticale con Qwen-Image + Lightning 8 passi (quando non c'è una foto vera). */
export function grafoImmagine(o) {
  return {
    1: { class_type: 'UNETLoader', inputs: { unet_name: MODELLI.qwen_immagine.file, weight_dtype: 'default' } },
    2: { class_type: 'LoraLoaderModelOnly', inputs: { model: ['1', 0], lora_name: MODELLI.qwen_lora.file, strength_model: 1 } },
    3: { class_type: 'ModelSamplingAuraFlow', inputs: { model: ['2', 0], shift: 3.1 } },
    4: { class_type: 'CLIPLoader', inputs: { clip_name: MODELLI.qwen_testo.file, type: 'qwen_image', device: 'default' } },
    5: { class_type: 'CLIPTextEncode', inputs: { text: o.positivo, clip: ['4', 0] } },
    6: { class_type: 'CLIPTextEncode', inputs: { text: o.negativo, clip: ['4', 0] } },
    7: { class_type: 'EmptySD3LatentImage', inputs: { width: multiplo(o.larghezza, 16), height: multiplo(o.altezza, 16), batch_size: 1 } },
    8: { class_type: 'KSampler', inputs: { model: ['3', 0], positive: ['5', 0], negative: ['6', 0], latent_image: ['7', 0], seed: o.seme, steps: 8, cfg: 1, sampler_name: 'euler', scheduler: 'simple', denoise: 1 } },
    9: { class_type: 'VAELoader', inputs: { vae_name: MODELLI.qwen_vae.file } },
    10: { class_type: 'VAEDecode', inputs: { samples: ['8', 0], vae: ['9', 0] } },
    11: { class_type: 'SaveImage', inputs: { images: ['10', 0], filename_prefix: o.prefisso } },
  };
}

// Controllo di forma di un grafo: ogni collegamento punta a un nodo che esiste e a un'uscita che quel nodo ha.
const USCITE = { CLIPLoader: 1, CLIPTextEncode: 1, VAELoader: 1, UNETLoader: 1, LoraLoaderModelOnly: 1, ModelSamplingSD3: 1, ModelSamplingAuraFlow: 1, LoadImage: 2, WanImageToVideo: 3, WanFirstLastFrameToVideo: 3, KSamplerAdvanced: 1, KSampler: 1, VAEDecode: 1, 'RIFE VFI': 1, CreateVideo: 1, SaveVideo: 0, SaveImage: 0, EmptySD3LatentImage: 1 };
export function controllaGrafo(g) {
  const errori = [];
  for (const [id, n] of Object.entries(g)) {
    if (!(n.class_type in USCITE)) errori.push(`${id}: nodo sconosciuto ${n.class_type}`);
    for (const [nome, v] of Object.entries(n.inputs || {})) {
      if (!Array.isArray(v)) continue;
      const [da, uscita] = v;
      if (!g[da]) errori.push(`${id}.${nome}: punta al nodo ${da}, che non c'è`);
      else if (uscita >= (USCITE[g[da].class_type] ?? 0)) errori.push(`${id}.${nome}: il nodo ${da} (${g[da].class_type}) non ha l'uscita ${uscita}`);
    }
  }
  if (!Object.values(g).some((n) => n.class_type === 'SaveVideo' || n.class_type === 'SaveImage')) errori.push('il grafo non salva niente');
  return errori;
}
