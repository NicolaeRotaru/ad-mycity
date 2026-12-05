// Il catalogo dei modelli del generatore: nome del file, cartella di ComfyUI, collegamento, peso e licenza.
// Fonte: i modelli di flusso ufficiali di ComfyUI (github.com/Comfy-Org/workflow_templates, letti il 4/12/2026):
//   video_wan2_2_14B_i2v.json, video_wan2_2_14B_flf2v.json, image_qwen_image.json.
// I pesi dei modelli di flusso sono in GiB (1 GiB = 2^30 byte: 13,31 per il Wan da circa 14,29 GB). Qui stanno come `gib`;
// `gb` (decimali, quelli che vast.ai fa pagare e che usa il preventivo) è derivato. `byte` è la lunghezza esatta e per ora è
// vuota: non si è potuto chiederla al server (HEAD) dal posto dove è stato scritto questo file. Lo scarico non si fida dei
// pesi: accetta un file solo se è lungo quanto dichiara il server (Content-Length) e, se `byte` c'è, quanto dice `byte`.
// Una licenza che esclude l'Unione Europea o vieta l'uso commerciale NON entra in questo file.

const HF_WAN22 = 'https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/resolve/main/split_files';
const HF_WAN21 = 'https://huggingface.co/Comfy-Org/Wan_2.1_ComfyUI_repackaged/resolve/main/split_files';
const HF_QWEN = 'https://huggingface.co/Comfy-Org/Qwen-Image_ComfyUI/resolve/main/split_files';

const GIB = 2 ** 30;
const modello = (m) => ({ ...m, gb: +((m.gib * GIB) / 1e9).toFixed(3), byte_circa: Math.round(m.gib * GIB), byte: null });

export const MODELLI = {
  wan_alto: modello({ file: 'wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors', cartella: 'diffusion_models', url: `${HF_WAN22}/diffusion_models/wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors`, gib: 13.31, licenza: 'Apache-2.0' }),
  wan_basso: modello({ file: 'wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors', cartella: 'diffusion_models', url: `${HF_WAN22}/diffusion_models/wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors`, gib: 13.31, licenza: 'Apache-2.0' }),
  wan_lora_alto: modello({ file: 'wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors', cartella: 'loras', url: `${HF_WAN22}/loras/wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors`, gib: 1.14, licenza: 'Apache-2.0' }),
  wan_lora_basso: modello({ file: 'wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors', cartella: 'loras', url: `${HF_WAN22}/loras/wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors`, gib: 1.14, licenza: 'Apache-2.0' }),
  wan_testo: modello({ file: 'umt5_xxl_fp8_e4m3fn_scaled.safetensors', cartella: 'text_encoders', url: `${HF_WAN21}/text_encoders/umt5_xxl_fp8_e4m3fn_scaled.safetensors`, gib: 6.27, licenza: 'Apache-2.0' }),
  wan_vae: modello({ file: 'wan_2.1_vae.safetensors', cartella: 'vae', url: `${HF_WAN22}/vae/wan_2.1_vae.safetensors`, gib: 0.2421, licenza: 'Apache-2.0' }),
  qwen_immagine: modello({ file: 'qwen_image_fp8_e4m3fn.safetensors', cartella: 'diffusion_models', url: `${HF_QWEN}/diffusion_models/qwen_image_fp8_e4m3fn.safetensors`, gib: 19.03, licenza: 'Apache-2.0' }),
  qwen_testo: modello({ file: 'qwen_2.5_vl_7b_fp8_scaled.safetensors', cartella: 'text_encoders', url: `${HF_QWEN}/text_encoders/qwen_2.5_vl_7b_fp8_scaled.safetensors`, gib: 8.74, licenza: 'Apache-2.0' }),
  qwen_vae: modello({ file: 'qwen_image_vae.safetensors', cartella: 'vae', url: `${HF_QWEN}/vae/qwen_image_vae.safetensors`, gib: 0.242, licenza: 'Apache-2.0' }),
  qwen_lora: modello({ file: 'Qwen-Image-Lightning-8steps-V1.0.safetensors', cartella: 'loras', url: 'https://huggingface.co/lightx2v/Qwen-Image-Lightning/resolve/main/Qwen-Image-Lightning-8steps-V1.0.safetensors', gib: 1.58, licenza: 'Apache-2.0' }),
};

// Scaricati da soli dai loro programmi, sulla scheda: il peso è una stima e lo dice.
export const MODELLI_AUTOMATICI = {
  rife: { file: 'rife426.pth', da: 'release GitHub di ComfyUI-Frame-Interpolation (MIT)', gb: 0.02, stima: true },
  seedvr2: { file: 'seedvr2_ema_3b_fp8_e4m3fn.safetensors + ema_vae_fp16.safetensors', da: 'il programma di SeedVR2 (Apache 2.0)', gb: 4, stima: true },
};

// Le versioni fissate dei programmi sulla scheda (git ls-remote del 4/12/2026): un aggiornamento non cambia il risultato a sorpresa.
export const PROGRAMMI = {
  comfyui: { repo: 'https://github.com/comfyanonymous/ComfyUI', commit: '46cae1dcdc9aa948ab48af9a894005fb48956f70', licenza: 'GPL-3.0 (si usa, non si distribuisce)' },
  interpolazione: { repo: 'https://github.com/Fannovel16/ComfyUI-Frame-Interpolation', commit: '26545cc2dd95bc3d27f056016300673bdeee78f5', licenza: 'MIT' },
  seedvr2: { repo: 'https://github.com/numz/ComfyUI-SeedVR2_VideoUpscaler', commit: 'f7362118d67db1045f4374428a0f5c814c7d0b7a', licenza: 'Apache-2.0' },
};

// Quali modelli servono a un lavoro, dai tipi di scena che contiene.
export function modelliPer({ clip = false, veloce = false, immagini = false, rifinitura = false }) {
  const chiavi = [];
  if (clip) chiavi.push('wan_alto', 'wan_basso', 'wan_testo', 'wan_vae');
  if (clip && veloce) chiavi.push('wan_lora_alto', 'wan_lora_basso');
  if (immagini) chiavi.push('qwen_immagine', 'qwen_testo', 'qwen_vae', 'qwen_lora');
  const fissi = chiavi.map((k) => ({ chiave: k, ...MODELLI[k] }));
  const auto = [];
  if (clip) auto.push({ chiave: 'rife', ...MODELLI_AUTOMATICI.rife });
  if (rifinitura) auto.push({ chiave: 'seedvr2', ...MODELLI_AUTOMATICI.seedvr2 });
  return { fissi, auto, gb: +(fissi.reduce((s, m) => s + m.gb, 0) + auto.reduce((s, m) => s + m.gb, 0)).toFixed(2) };
}
