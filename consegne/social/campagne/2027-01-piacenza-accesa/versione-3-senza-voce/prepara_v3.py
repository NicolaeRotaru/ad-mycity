"""Prepara le clip vere della versione 3 per il motore dei social: fotogrammi 1080x1920 a 30 al secondo
in video-ai/<id>/ e una foto per scena in foto-ai/<id>.jpg. Toglie i difetti visti dai giudici del 5/12.
Uso (da creativi/studio-social): python3 -I <questo file> <cartella con <scena>/clip.mp4> .
Le clip stanno nel ramo claude/video-clip-vere-179643105311725, in video-sponsorizzato/clip-vere-2026-12-05/."""
import os, subprocess, sys, glob, shutil
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance

SRC, DST = sys.argv[1], sys.argv[2]
BASE = 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920'
def zoom(z, ay='c'):
    w, h = round(1080 * z / 2) * 2, round(1920 * z / 2) * 2
    y = (h - 1920) if ay == 'b' else (h - 1920) // 2
    return f'scale={w}:{h},crop=1080:1920:{(w - 1080) // 2}:{y}'
SPEGNI = ",split[a][b];[b]curves=all='0/0 0.45/0.22 0.8/0.30 1/0.36',eq=saturation=0.75[s];[a][s]blend=all_expr='A*(1-clip((T-0.85)/0.45,0,1))+B*clip((T-0.85)/0.45,0,1)'"
CLIP = {
    # id: (scena, inizio, durata, filtro, lentezza, su)  su = di quanti px salire, perché il soggetto stia sopra la scheda col testo
    'mcv3-portico':     ('portico', 0.0, 3.5, BASE, 1.0, 0),
    # il gancio muto: le luci della via si abbassano tutte insieme fra 0,85 e 1,3 s (curva che schiaccia i punti forti, lezione del 5/12)
    'mcv3-portico-spegne': ('portico', 0.0, 3.0, BASE + SPEGNI, 1.0, 0),
    'mcv3-gennaio':     ('gennaio', 0.0, 3.5, BASE, 1.0, 0),
    # la serranda: solo i primi 1,5 s, finché le mani la spingono (dopo sale da sola e spunta una mano dal montante), rallentata
    'mcv3-serranda':    ('serranda-sale', 0.0, 1.5, BASE, 1.6, 0),
    # schermo coi vestiti sfocato, e il telefono più in alto perché non lo copra la scheda
    'mcv3-telefono':    ('telefono', 0.0, 3.53, BASE, 1.0, 420),
    'mcv3-telefono-6s': ('telefono', 0.0, 3.53, BASE, 1.8, 420),
    'mcv3-bottega':     ('bottega', 0.0, 3.53, zoom(1.1, 'b'), 1.0, 0),   # toglie l'insegna storta in alto
    'mcv3-banco':       ('banco', 0.0, 2.8, zoom(1.15, 'b'), 1.0, 300),   # toglie il mento del commesso; il pacco sale sopra la scheda
    'mcv3-vetrina':     ('vetrina', 0.2, 3.33, zoom(1.08), 1.2, 0),       # 4 s: copre l'ultima scena senza fermarsi
    'mcv3-vetrina-6s':  ('vetrina', 0.0, 3.53, zoom(1.08), 1.8, 0),
}
def sfoca_schermo(im):
    # schermo del telefono: nella clip 720x1280 sta fra x 250-560 e y 520-940 per tutta la durata -> 1080x1920
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((360, 760, 860, 1430), radius=90, fill=255)
    return Image.composite(im.filter(ImageFilter.GaussianBlur(34)), im, m.filter(ImageFilter.GaussianBlur(40)))
def sali(im, su):
    # il fotogramma sale di su px; sotto resta la stessa immagine sfocata e scura (la copre quasi tutta la scheda del testo)
    fondo = ImageEnhance.Brightness(im.filter(ImageFilter.GaussianBlur(40))).enhance(0.6)
    fondo.paste(im.crop((0, su, 1080, 1920)), (0, 0))
    return fondo

for id_, (scena, ss, t, vf, lento, su) in CLIP.items():
    out = os.path.join(DST, 'video-ai', id_)
    shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(ss), '-t', str(t), '-i', os.path.join(SRC, scena, 'clip.mp4'),
                    '-filter_complex', f'setpts={lento}*PTS,{vf},fps=30', '-q:v', '2', os.path.join(out, 'f%04d.jpg')], check=True)
    fr = sorted(glob.glob(os.path.join(out, 'f*.jpg')))
    if id_.startswith('mcv3-telefono') or su:
        for p in fr:
            im = Image.open(p).convert('RGB')
            if id_.startswith('mcv3-telefono'): im = sfoca_schermo(im)
            if su: im = sali(im, su)
            im.save(p, quality=92)
    os.makedirs(os.path.join(DST, 'foto-ai'), exist_ok=True)
    shutil.copy(fr[min(len(fr) - 1, 24)], os.path.join(DST, 'foto-ai', id_ + '.jpg'))
    print(id_, len(fr), 'fotogrammi', f'{len(fr) / 30:.2f} s')
