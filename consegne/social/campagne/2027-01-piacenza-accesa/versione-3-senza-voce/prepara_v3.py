"""Prepara le clip vere della versione 3 per il motore dei social: fotogrammi 1080x1920 a 30 al secondo
in video-ai/<id>/ e una foto per scena in foto-ai/<id>.jpg. Toglie i difetti visti dai giudici del 5/12."""
import os, subprocess, sys, glob, shutil
from PIL import Image, ImageFilter, ImageDraw

SRC, DST = sys.argv[1], sys.argv[2]   # SRC = cartella con <scena>/clip.mp4 ; DST = creativi/studio-social
BASE = 'scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920'
def zoom(z, ay='c'):
    w, h = round(1080 * z / 2) * 2, round(1920 * z / 2) * 2
    y = (h - 1920) if ay == 'b' else (h - 1920) // 2
    return f'scale={w}:{h},crop=1080:1920:{(w - 1080) // 2}:{y}'
CLIP = {
    # id: (scena, inizio, durata, filtro, lentezza)
    'mcv3-portico':   ('portico', 0.0, 3.5, BASE, 1.0),
    'mcv3-gennaio':   ('gennaio', 0.0, 3.5, BASE, 1.0),
    'mcv3-serranda':  ('serranda-sale', 0.0, 2.3, BASE, 1.3),     # sale e resta su; la mano fantasma arriva dopo 2,5 s
    'mcv3-telefono':  ('telefono', 0.0, 3.5, BASE, 1.0),          # schermo coi vestiti: sfocato sotto
    'mcv3-bottega':   ('bottega', 0.0, 3.5, zoom(1.1, 'b'), 1.0),  # toglie l'insegna storta in alto
    'mcv3-banco':     ('banco', 0.0, 2.8, zoom(1.15, 'b'), 1.0),   # toglie il mento del commesso in alto a destra
    'mcv3-vetrina':   ('vetrina', 0.2, 3.3, zoom(1.08), 1.0),
    # per le storie da 6 s: la stessa clip rallentata, così lo sfondo non si ferma a metà storia
    'mcv3-vetrina-6s':  ('vetrina', 0.0, 3.53, zoom(1.08), 1.8),
    'mcv3-telefono-6s': ('telefono', 0.0, 3.53, BASE, 1.8),
}
def sfoca_schermo(path):
    im = Image.open(path).convert('RGB')
    # schermo del telefono: nella clip 720x1280 sta fra x 250-560 e y 520-940 per tutta la durata -> 1080x1920
    box = (360, 760, 860, 1430)
    m = Image.new('L', im.size, 0)
    ImageDraw.Draw(m).rounded_rectangle(box, radius=90, fill=255)
    m = m.filter(ImageFilter.GaussianBlur(40))
    sf = im.filter(ImageFilter.GaussianBlur(34))
    Image.composite(sf, im, m).save(path, quality=92)

for id_, (scena, ss, t, vf, lento) in CLIP.items():
    out = os.path.join(DST, 'video-ai', id_)
    shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
    f = f'setpts={lento}*PTS,{vf},fps=30'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(ss), '-t', str(t), '-i', os.path.join(SRC, scena, 'clip.mp4'),
                    '-vf', f, '-q:v', '2', os.path.join(out, 'f%04d.jpg')], check=True)
    fr = sorted(glob.glob(os.path.join(out, 'f*.jpg')))
    if id_.startswith('mcv3-telefono'):
        for p in fr: sfoca_schermo(p)
    os.makedirs(os.path.join(DST, 'foto-ai'), exist_ok=True)
    shutil.copy(fr[min(len(fr) - 1, 24)], os.path.join(DST, 'foto-ai', id_ + '.jpg'))
    print(id_, len(fr), 'fotogrammi')
