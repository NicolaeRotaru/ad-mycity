# «La tua pagina su MyCity», esempio: la schermata VERA della pagina di un negozio sul sito, con nome, foto e testo
# sostituiti da «La tua bottega». Serve come prova nelle storie e nel carosello, sempre con la scritta ESEMPIO.
# Uso: python3 la-tua-pagina.py <negozio.png della schermata vera> <foto della bottega> <uscita.jpg>
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
src, foto, out = sys.argv[1:4]
F = '/home/user/mycity/app/Fraunces-ExtraBold.ttf'; I7 = '/home/user/N8N/officina/font/Inter-700.ttf'; I4 = '/home/user/N8N/officina/font/Inter-400.ttf'
im = Image.open(src).convert('RGB').crop((0, 0, 1170, 2010))
d = ImageDraw.Draw(im)
# briciole: «Pane Quotidiano» -> «La tua bottega»
d.rectangle((420, 660, 900, 716), fill=im.getpixel((1000, 690)))
d.text((426, 666), 'La tua bottega', font=ImageFont.truetype(I4, 38), fill=(44, 42, 40))
# foto della bottega al posto di quella del negozio (angoli alti arrotondati come l'originale)
x0, y0, x1, y1 = 52, 770, 1118, 1504
ph = Image.open(foto).convert('RGB'); w, h = ph.size
r = max((x1 - x0) / w, (y1 - y0) / h); ph = ph.resize((int(w * r) + 1, int(h * r) + 1))
top = int((ph.size[1] - (y1 - y0)) * 0.75)  # tiene la parte bassa: in alto c'è un'insegna inventata
ph = ph.crop((0, top, x1 - x0, top + (y1 - y0)))
scuro = Image.new('RGB', ph.size, (0, 0, 0)); grad = Image.linear_gradient('L').resize(ph.size).point(lambda v: int(v * 0.62))
ph = Image.composite(scuro, ph, grad)
mask = Image.new('L', ph.size, 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, ph.size[0], ph.size[1] + 60), radius=44, fill=255)
im.paste(ph, (x0, y0), mask)
d = ImageDraw.Draw(im)
# il logo con le iniziali
d.rounded_rectangle((100, 1242, 314, 1456), radius=34, fill=(176, 112, 40))
fL = ImageFont.truetype(F, 96); tw = d.textlength('LB', font=fL); d.text((207 - tw / 2, 1290), 'LB', font=fL, fill=(255, 255, 255))
d.text((352, 1282), 'La tua bottega', font=ImageFont.truetype(F, 74), fill=(255, 255, 255))
d.text((352, 1404), 'Consegna rapida  ·  Piacenza', font=ImageFont.truetype(I4, 40), fill=(235, 235, 235))
# descrizione
d.rectangle((100, 1560, 1090, 1740), fill=(255, 255, 255))
fD = ImageFont.truetype(I4, 41)
d.text((116, 1580), 'I tuoi prodotti, con le tue foto:', font=fD, fill=(44, 42, 40))
d.text((116, 1640), 'il pane, i salumi, la frutta di stagione…', font=fD, fill=(44, 42, 40))
im.save(out, quality=90)
print('scritto', out, im.size)
