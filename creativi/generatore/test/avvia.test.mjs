// Le prove dell'avvio sulla scheda (scheda/avvia.sh e scheda/lancio.sh) con una scheda FINTA: git, pip e apt sono finti, torch è una cartella
// con una versione scritta in un file, ComfyUI è un piccolo programma che muore subito o ci mette 90 secondi. Non toccano vast.ai né niente di vero.
// Nascono dal primo lancio vero (5/12): ComfyUI non è partito, comfy.log non è tornato a casa e nessuno ha saputo perché.
//   node --test creativi/generatore/test/avvia.test.mjs
import { test, describe, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, existsSync, writeFileSync, mkdirSync, cpSync, chmodSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const QUI = dirname(fileURLToPath(import.meta.url));
const GEN = join(QUI, '..');
const BASE = mkdtempSync(join(tmpdir(), 'avvia-'));
const VIVI = new Set();
after(() => { for (const p of VIVI) { try { process.kill(-p, 'SIGKILL'); } catch { /* già finito */ } } rmSync(BASE, { recursive: true, force: true }); });

// il lavoro di partenza lo prepara la prova (lavori/ non sta nel deposito)
const VERO = join(BASE, 'lavoro-base');
const prep = spawnSync('node', [join(GEN, 'genera.mjs'), 'prepara', join(GEN, 'piani', 'lancio-piacenza-accesa.json'), '--tetto', '3', '--cartella', VERO], { encoding: 'utf8' });
if (prep.status !== 0) throw new Error(`prepara non è riuscito: ${prep.stdout}${prep.stderr}`);

const MAIN_MORTO = `import sys
print("Traceback (most recent call last):")
print("RuntimeError: CUDA error: no kernel image is available for execution on the device")
sys.exit(1)
`;
const mainLento = (secondi) => `import http.server, sys, time
import os
open("argv.txt", "w").write(" ".join(sys.argv) + " ALLOC=" + os.environ.get("PYTORCH_CUDA_ALLOC_CONF", ""))
time.sleep(${secondi})
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        self.send_response(200); self.end_headers(); self.wfile.write(b"{}")
    def log_message(self, *a): pass
port = int(sys.argv[sys.argv.index("--port") + 1])
http.server.HTTPServer(("127.0.0.1", port), H).serve_forever()
`;

let porta = 18950;
/** Una scheda finta: cartelle, programmi finti nel PATH, torch finto. Ritorna l'ambiente per lanciare avvia.sh. */
function schedaFinta(nome, { main, cambiaTorch = false, tritonRotto = false, senzaLdconfig = false }) {
  const W = join(BASE, nome);
  const BIN = join(W, 'bin'), LIB = join(W, 'lib'), LAVORO = join(W, 'lavoro');
  mkdirSync(BIN, { recursive: true }); mkdirSync(join(LIB, 'torch'), { recursive: true });
  cpSync(VERO, LAVORO, { recursive: true });
  writeFileSync(join(LIB, 'torch', 'versione.txt'), '2.7.1+cu128');
  writeFileSync(join(LIB, 'torch', '__init__.py'), `import os
_d = os.path.dirname(__file__)
__version__ = open(os.path.join(_d, "versione.txt")).read().strip()
class cuda:
    @staticmethod
    def is_available(): return True
    @staticmethod
    def get_device_name(i): return "RTX FINTA 5090"
class version:
    cuda = "12.8"
`);
  writeFileSync(join(W, 'main-finto.py'), main);
  // triton finti. 'compilatore': l'errore del terzo lancio vero (5/12, immagine runtime senza gcc).
  // 'ld': gcc c'è ma il collegamento fallisce, e il perché sta SOPRA una trentina di righe di traceback (come nel build.py vero).
  // 'libcuda': compila solo se accanto alla libcuda.so.1 trovata da ldconfig (o in TRITON_LIBCUDA_PATH) c'è libcuda.so.
  const DRIVER = {
    compilatore: `def _prova():
    raise RuntimeError("Failed to find C compiler. Please specify via CC environment variable.")`,
    ld: `def _prova():
    import sys
    print("/usr/bin/ld: cannot find -lcuda: No such file or directory", file=sys.stderr)
    print("collect2: error: ld returned 1 exit status", file=sys.stderr)
    for k in range(30):
        print(f'  File "/opt/conda/lib/python3.11/site-packages/triton/finto_{k}.py", line {k}, in passo_{k}', file=sys.stderr)
    raise RuntimeError("Command '['/usr/bin/gcc', 'driver.c', '-lcuda']' returned non-zero exit status 1.")`,
    libcuda: `def _prova():
    import os
    d = os.environ.get("TRITON_LIBCUDA_PATH") or ${JSON.stringify(join(W, 'cuda'))}
    if not os.path.exists(os.path.join(d, "libcuda.so")):
        raise RuntimeError("/usr/bin/ld: cannot find -lcuda")`,
  };
  if (tritonRotto) {
    mkdirSync(join(LIB, 'triton', 'runtime'), { recursive: true });
    writeFileSync(join(LIB, 'triton', '__init__.py'), '');
    writeFileSync(join(LIB, 'triton', 'runtime', '__init__.py'), '');
    writeFileSync(join(LIB, 'triton', 'runtime', 'driver.py'), `${DRIVER[tritonRotto]}
class _Attivo:
    def get_benchmarker(self):
        _prova()
active = _Attivo()
`);
  }
  if (tritonRotto === 'libcuda') { // il contenitore ha solo libcuda.so.1, e ldconfig la indica
    mkdirSync(join(W, 'cuda'), { recursive: true });
    writeFileSync(join(W, 'cuda', 'libcuda.so.1'), 'finta');
  }
  const stub = (n, corpo) => { writeFileSync(join(BIN, n), `#!/bin/sh\n${corpo}\n`); chmodSync(join(BIN, n), 0o755); };
  stub('git', `case "$1" in clone) d="$4"; mkdir -p "$d/.git" "$d/custom_nodes"; cp "${join(W, 'main-finto.py')}" "$d/main.py"; echo "requests" > "$d/requirements.txt";; esac\nexit 0`);
  stub('pip', `echo "$@" >> "${join(W, 'pip-chiamate.txt')}"\n${cambiaTorch ? `echo "2.9.0+cu130" > "${join(LIB, 'torch', 'versione.txt')}"` : 'true'}\necho "output di pip finto" \nexit 0`);
  stub('apt-get', 'exit 0');
  if (senzaLdconfig) stub('ldconfig', 'exit 127'); // come se ldconfig non ci fosse
  if (tritonRotto === 'libcuda') stub('ldconfig', `printf '\\tlibcuda.so.1 (libc6,x86-64) => %s\\n' "${join(W, 'cuda', 'libcuda.so.1')}"`);
  writeFileSync(join(LAVORO, 'guardiano.json'), JSON.stringify({ pid: 1 })); // il guardiano non serve a queste prove: avvia.sh lo salta
  const env = { PATH: `${BIN}:${process.env.PATH}`, HOME: W, PYTHONPATH: LIB, LAVORO, COMFY: join(W, 'ComfyUI'), PORTA: String(porta++), PREZZO_ORA: '0.47',
    SPEGNIMENTO_A_MANO: 'si', GUARDIANO_GIA_ACCESO: '1' }; // l'attesa di ComfyUI resta quella di serie (600 s): è proprio lei che si prova
  return { W, LAVORO, env, LIB };
}
function esegui(cmd, args, { env, cwd }) {
  return new Promise((ok) => {
    const f = spawn(cmd, args, { env, cwd, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
    VIVI.add(f.pid);
    let out = '', err = '';
    f.stdout.on('data', (d) => { out += d; }); f.stderr.on('data', (d) => { err += d; });
    const t0 = Date.now();
    f.on('close', (codice) => { try { process.kill(-f.pid, 'SIGKILL'); } catch { /* nessun resto */ } VIVI.delete(f.pid); ok({ codice, out, err, ms: Date.now() - t0 }); });
  });
}
const avvia = (s) => esegui('bash', [join(s.LAVORO, 'scheda', 'avvia.sh')], { env: s.env, cwd: s.LAVORO });

describe('avvia.sh · ComfyUI morto, lento, e torch che non deve cambiare', () => {
  test('un ComfyUI che muore subito NON si aspetta: esce subito con la coda di comfy.log su stderr (e quindi in avvia.log)', async () => {
    const s = schedaFinta('morto', { main: MAIN_MORTO });
    const r = await avvia(s);
    assert.equal(r.codice, 1, r.out + r.err);
    assert.ok(r.ms < 20000, `ha aspettato ${r.ms} ms un ComfyUI già morto`);
    assert.match(r.err, /ComfyUI è MORTO/);
    assert.match(r.err, /CUDA error: no kernel image is available/, 'la coda di comfy.log deve essere nell\'errore');
    assert.ok(r.err.split('\n').length < 120, 'il registro dell\'avvio resta corto');
    assert.match(readFileSync(join(s.LAVORO, 'comfy.log'), 'utf8'), /no kernel image/);
  });

  test('un ComfyUI vivo ma lento (130 secondi: oltre i 120 dell attesa vecchia) SI ASPETTA: pronto, con una riga ogni 30 secondi', async () => {
    const s = schedaFinta('lento', { main: mainLento(130) });
    const r = await avvia(s);
    assert.equal(r.codice, 0, r.out + r.err);
    assert.match(r.out, /ComfyUI pronto dopo 1[3-4]\ds/);
    assert.match(r.out, /vivo ma non risponde ancora dopo 30s/);
    assert.match(r.out, /vivo ma non risponde ancora dopo 60s/);
    assert.match(r.out, /vivo ma non risponde ancora dopo 120s/);
  });

  test('un pip che cambia la versione di torch ferma l\'avvio con un messaggio chiaro, e ComfyUI non parte', async () => {
    const s = schedaFinta('torch', { main: mainLento(1), cambiaTorch: true });
    const r = await avvia(s);
    assert.equal(r.codice, 5, r.out + r.err);
    assert.match(r.err, /TORCH È CAMBIATO.*2\.7\.1\+cu128.*2\.9\.0\+cu130/);
    assert.equal(existsSync(join(s.LAVORO, 'comfy.log')), false, 'ComfyUI non doveva partire');
  });

  test('OGNI pip install passa dai vincoli di torch (-c), che fissano la versione dell\'immagine; una riga dice cosa vede la scheda', async () => {
    const s = schedaFinta('vincoli', { main: mainLento(1) });
    const r = await avvia(s);
    assert.equal(r.codice, 0, r.out + r.err);
    const chiamate = readFileSync(join(s.W, 'pip-chiamate.txt'), 'utf8').trim().split('\n');
    assert.ok(chiamate.length >= 3, `poche chiamate a pip: ${chiamate.length}`);
    for (const c of chiamate) assert.match(c, / -c \S*vincoli-torch\.txt /, `pip senza vincoli: ${c}`);
    assert.equal(readFileSync(join(s.LAVORO, 'vincoli-torch.txt'), 'utf8').trim(), 'torch==2.7.1');
    assert.match(r.out, /torch nell'immagine: 2\.7\.1\+cu128/);
    assert.match(r.out, /ambiente: python 3\.\d+\.\d+ · torch 2\.7\.1\+cu128 · CUDA di torch 12\.8 · GPU RTX FINTA 5090/);
    assert.match(readFileSync(join(s.LAVORO, 'pip.log'), 'utf8'), /output di pip finto/, 'l\'output di pip va in pip.log');
    assert.match(readFileSync(join(s.W, 'ComfyUI', 'argv.txt'), 'utf8'), /--disable-smart-memory/, 'ComfyUI deve svuotare la scheda fra un modello e l\'altro (OutOfMemory del 5/12)');
    const argv = readFileSync(join(s.W, 'ComfyUI', 'argv.txt'), 'utf8');
    assert.match(argv, /--disable-cuda-malloc/, 'serve il gestore di memoria di torch, non cudaMallocAsync (quinto lancio: errore con 12,7 GB usati su 48)');
    assert.match(argv, /ALLOC=expandable_segments:True/, 'il gestore di torch deve poter ridare la memoria (segmenti espandibili)');
  });

  test('un triton che non sa compilare (manca gcc, terzo lancio vero del 5/12) ferma l\'avvio in pochi secondi con l\'errore vero, e ComfyUI non parte', async () => {
    const s = schedaFinta('triton', { main: mainLento(1), tritonRotto: 'compilatore' });
    const r = await avvia(s);
    assert.equal(r.codice, 8, r.out + r.err);
    assert.ok(r.ms < 20000, `ci ha messo ${r.ms} ms`);
    assert.match(r.err, /triton non riesce a compilare/);
    assert.match(r.err, /Failed to find C compiler/, 'l\'errore vero deve finire in avvia.log');
    assert.equal(existsSync(join(s.LAVORO, 'comfy.log')), false, 'ComfyUI non doveva partire');
  });

  test('se gcc c\'è ma il collegamento fallisce, in avvia.log arriva il PERCHÉ (scritto sopra trenta righe di traceback), non solo la coda', async () => {
    const s = schedaFinta('triton-ld', { main: mainLento(1), tritonRotto: 'ld' });
    const r = await avvia(s);
    assert.equal(r.codice, 8, r.out + r.err);
    assert.match(r.err, /cannot find -lcuda/, 'la riga di gcc con la causa deve arrivare');
    assert.match(r.err, /returned non-zero exit status 1/, 'e anche la fine dell\'errore');
    assert.ok(r.err.split('\n').length < 60, 'il registro resta corto');
  });

  test('se il contenitore ha solo libcuda.so.1, avvia.sh crea libcuda.so accanto e triton compila', async () => {
    const s = schedaFinta('triton-libcuda', { main: mainLento(1), tritonRotto: 'libcuda' });
    const r = await avvia(s);
    assert.equal(r.codice, 0, r.out + r.err);
    assert.match(r.out, /collegamento creato accanto/);
    assert.match(r.out, /triton compila: ok/);
    assert.ok(existsSync(join(s.W, 'cuda', 'libcuda.so')), 'libcuda.so doveva esserci accanto a libcuda.so.1');
  });

  test('senza ldconfig lo script NON esce muto: il controllo di triton gira lo stesso e dice la causa (uscita 8, non 127)', async () => {
    const s = schedaFinta('triton-senza-ldconfig', { main: mainLento(1), tritonRotto: 'compilatore', senzaLdconfig: true });
    const r = await avvia(s);
    assert.equal(r.codice, 8, r.out + r.err);
    assert.match(r.err, /Failed to find C compiler/);
  });
});

describe('lancio.sh · i registri tornano a casa comunque finisca', () => {
  test('con ComfyUI che muore, comfy.log, pip.log e guardiano.log finiscono in out/ e il codice d\'uscita resta 1', async () => {
    const s = schedaFinta('lancio-morto', { main: MAIN_MORTO });
    const W = s.W, WORK = join(W, 'work');
    mkdirSync(WORK, { recursive: true });
    const seSlash = (t) => t.replace(/\/work(?=[\/ "')]|$)/gm, WORK);
    const testa = '#!/bin/bash\nexport PREZZO_ORA=0.47\nexport TRAFFICO_VERO=0.16\nexport MARGINE_S=0\nexport LAVORO_ID=prova\n';
    writeFileSync(join(WORK, 'avvia.sh'), seSlash(testa + readFileSync(join(GEN, 'scheda', 'lancio.sh'), 'utf8')));
    const tgz = spawnSync('tar', ['-czf', join(WORK, 'pacco.tgz'), '-C', VERO, 'lavoro.json', 'scheda', 'giudice', 'ingressi']);
    assert.equal(tgz.status, 0);
    const env = { ...s.env, GUARDIANO_GIA_ACCESO: '', CONTAINER_ID: '', CONTAINER_API_KEY: '' }; // qui il guardiano parte davvero (e lo si ferma alla fine)
    delete env.LAVORO;
    const r = await esegui('bash', [join(WORK, 'avvia.sh')], { env, cwd: W });
    try {
      assert.equal(r.codice, 1, `${r.out}${r.err}`);
      const OUT = join(WORK, 'out');
      assert.match(readFileSync(join(OUT, 'comfy.log'), 'utf8'), /no kernel image/, 'comfy.log non è arrivato in out/');
      assert.ok(existsSync(join(OUT, 'pip.log')) && existsSync(join(OUT, 'guardiano.log')), 'mancano pip.log o guardiano.log');
      assert.match(readFileSync(join(OUT, 'avvia.log'), 'utf8'), /ComfyUI è MORTO[\s\S]*no kernel image/, 'la coda di comfy.log non è in avvia.log');
      assert.equal(JSON.parse(readFileSync(join(OUT, 'fine.json'), 'utf8')).uscita, 1);
    } finally {
      try { const g = JSON.parse(readFileSync(join(WORK, 'out', 'lavoro', 'guardiano.json'), 'utf8')); process.kill(g.pid, 'SIGKILL'); } catch { /* nessun guardiano da fermare */ }
    }
  });
});
