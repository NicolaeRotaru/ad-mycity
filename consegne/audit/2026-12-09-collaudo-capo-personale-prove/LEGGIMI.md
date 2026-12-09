# Le prove del collaudo del 9/12/2026 (capo del personale)

Gli script sono gli stessi usati nel collaudo. Tutti prendono come primo argomento il percorso di una **copia** del repo, mai quello vero.

- Copia di adesso: `git clone -q <repo> /tmp/x && cd /tmp/x` (oppure `tar` della cartella di lavoro).
- Copia di prima di stanotte: `mkdir /tmp/prima && git -C <repo> archive f3261f748 | tar -x -C /tmp/prima`.

Sola lettura: `conserva.mjs <prima> <dopo>`, `date-lettori.mjs <prima> <dopo>`, `simula-futuro.mjs <copia> <oggi> <minimo>`, `attacchi.mjs <copia>`, `formati.mjs <copia>`, `pagella-ricalcolo.mjs <copia>`, `impatto*.mjs <copia>`, `turno-motori.mjs <copia>`.

Questi scrivono nella copia, mai sul repo vero:
- `disco.mjs <copia> <cartella-temporanea>`: scrive solo nella cartella temporanea.
- `qa-designer-e2e.mjs <copia>`: rimette il quaderno com'era, ma lascia un archivio nuovo da togliere.
- `mutanti.mjs <copia>`: cambia un programma alla volta e lo rimette.
