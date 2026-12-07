#!/usr/bin/env python3
"""Rimette nella cartella del piano le foto vere del Tropico, il logo e la musica (le foto sono del cliente: non stanno nel deposito).

Uso: python3 prendi-foto.py   (serve la rete verso www.eltropicolatino.it)
Le foto vengono dal sito del locale (assets/img, versione da 1600 px), ritagliate in verticale 9:16 sull'altezza intera
e portate a 1080×1920. x0 è il bordo sinistro del ritaglio, scelto guardando il provino il 6/12/2026 alle 21:40.
"""
import io, os, shutil, urllib.request
from PIL import Image

QUI = os.path.dirname(os.path.abspath(__file__))
SITO = 'https://www.eltropicolatino.it/assets/img/'
FOTO = {'porta': ('ingresso-sera-verticale-1600.jpg', 300), 'margarita': ('margarita-1600.jpg', 237),
        'fajitas': ('fajitas-1600.jpg', 40), 'mojito': ('galleria-ceviche-mojito-1600.jpg', 0),
        'parrillada': ('parrillada-1600.jpg', 260),
        # per lo spot pubblicitario (7/12): un piatto vero al posto del mojito, perché lo spot non punta sull'alcol
        'camarones': ('camarones-1600.jpg', 433)}

def scarica(nome):
    with urllib.request.urlopen(SITO + nome, timeout=60) as r:
        return r.read()

for k, (nome, x0) in FOTO.items():
    im = Image.open(io.BytesIO(scarica(nome))).convert('RGB')
    w = round(im.height * 9 / 16)
    x0 = max(0, min(x0, im.width - w))
    im.crop((x0, 0, x0 + w, im.height)).resize((1080, 1920), Image.LANCZOS).save(os.path.join(QUI, f'{k}.jpg'), quality=93)
    print('✅', k)
open(os.path.join(QUI, 'logo.png'), 'wb').write(scarica('logo-1440.png'))
shutil.copy(os.path.join(QUI, '..', '..', '..', 'studio-social', 'musica-vera', 'energico.mp3'), os.path.join(QUI, 'musica.mp3'))
print('✅ logo e musica')
