# Provino: affianca le immagini date in una griglia piccola, per guardarle tutte insieme.
# Uso: python3 provino.py uscita.jpg img1 img2 ... [--col 4] [--w 270]
import sys
from PIL import Image, ImageDraw
args = sys.argv[1:]; col = 4; w = 270
if '--col' in args: i = args.index('--col'); col = int(args[i+1]); del args[i:i+2]
if '--w' in args: i = args.index('--w'); w = int(args[i+1]); del args[i:i+2]
out, files = args[0], args[1:]
ims = [Image.open(f).convert('RGB') for f in files]
ims = [im.resize((w, int(im.height * w / im.width))) for im in ims]
h = max(im.height for im in ims); rows = (len(ims) + col - 1) // col
sheet = Image.new('RGB', (col * (w + 8) + 8, rows * (h + 8) + 8), (40, 40, 40))
for k, im in enumerate(ims):
    sheet.paste(im, (8 + (k % col) * (w + 8), 8 + (k // col) * (h + 8)))
sheet.save(out, quality=85)
print(out, sheet.size)
