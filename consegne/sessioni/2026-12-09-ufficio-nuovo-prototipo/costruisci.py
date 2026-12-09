# Rimonta le due tavole dell'anteprima (Main.dc.html, Telefono.dc.html) e i file della prova della logica
# (logica5.js, logicaTel.js) dai pezzi: dati (data5.js) + abilità (abilita.js) + disegno (render5.js).
# Uso: python3 costruisci.py   poi   node logica5.cjs / node logicaTel.cjs / node harness5.cjs  (servono playwright e shots/)
import os
d = os.path.dirname(os.path.abspath(__file__)) + '/'
code = ''.join(open(d + f).read() + '\n' for f in ('data5.js', 'abilita.js', 'render5.js'))
for tpl, tavola, logica in (('main5.tpl.html', 'Main.dc.html', 'logica5.js'), ('tel5.tpl.html', 'Telefono.dc.html', 'logicaTel.js')):
    t = open(d + tpl).read()
    open(d + tavola, 'w').write(t.replace('//__CODE__\n', code))
    i = t.index('>', t.index('data-dc-script')) + 1; j = t.index('</script>', i)
    open(d + logica, 'w').write(t[i:j].replace('//__CODE__\n', code))
os.makedirs(d + 'shots', exist_ok=True)
print('ok: Main.dc.html, Telefono.dc.html, logica5.js, logicaTel.js')
