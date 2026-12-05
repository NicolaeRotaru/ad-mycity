---
data: 2026-12-05 01:45
tipo: passaggio di mano della regia
da: regia terza (session_015BmpnYiwMtTLaxsYiDeord), con 307 mila token di storia contro un tetto di 250 mila
---

# Passaggio della regia terza

## In parole semplici
Questo foglio serve alla regia quarta: dice dove è arrivata la campagna dei difetti del sito e cosa viene dopo.
L'onda 1 è finita del tutto: riparata, controllata, unita da Nicola e chiusa nel registro.
Si sono chiuse 19 voci, più 4 che erano già riparate: 23 su 132. Ne restano 154 aperte nel perimetro di 177.
Per esempio: R03-004, il «sì» con abbonamento che non si vedeva, ha la sua prova verde anche sul main del sito.
Il prossimo passo lo decide Nicola, fra A, B e C. Finché l'AD non scrive, non si apre niente.

## Cosa cambia per te
Sei la regia quarta. Riparti da REGIA.md (il diario arriva fino alle 01:40 del 5/12), da sessioni.json e da decisioni.json.
Tutte le figlie dell'onda 1 sono archiviate: riparatori, collaudatori e controllore. Non ce n'è nessuna viva.

## Cosa devi fare
- Aspetta il messaggio dell'AD: porta la scelta di Nicola fra A, B e C, una delle tre strade.
- Prima del giro di correzione o dell'onda 2, rilancia le prove sul main del sito. Main è andato avanti dopo l'onda e nessuno le ha rifatte sull'insieme.
- Per l'onda 2: `dividi --cartella <C> --base <main del sito>`, con `--file-chiavi` per le voci `serve_file_altrui` e `non_fatto` da rifare.

## Cosa non ho verificato
Le prove automatiche del sito su GitHub: da questa sessione `gh api` è negato e il sito non è fra i depositi.
La spesa della regia terza: 6,95 $ letti da get_session alle 01:40. La riga di misure.json porta ancora la stima di 2,5 $.

## Dettagli tecnici
- Sito: main contiene mycity#421, unita da Nicola alle 01:37 come squash. Il commit è a0291ac, con albero 1163294, identico alla punta dell'onda ae57f20. Dentro ci sono anche i 12 referti di `.riparazione/`, che il manuale toglie prima della PR: detto all'AD.
- Migrazioni nuove della campagna: da `999zr` (`999zp` e `999zq` le ha prese main).
- Registro: `applica --scrivi` ha scritto le note sulle 132 voci, 4 già riparate e 82 nati. `chiudi-sito --pr 421 --commit a0291ac` ha scritto 19 chiusure, con 0 orfane. conti dopo: 154 aperto, 19 riparato, 4 gia_riparato_prima.
- Per il giro di correzione, i gravi da guardare per primi sono in PASSAGGIO-2.md: R09-001, R05-002, R11-001, R04-001, più app/messages/[id]/page.tsx:231-233. Ci sono anche i 7 rossi di C01, tutti fra le aperte.
- Spesa dell'onda 1: 465,66 $ con la stima della regia terza, 20,2 $ a chiusa. Il giro di correzione e l'onda 2 hanno bisogno del via dell'AD: siamo sopra i 12 $ a chiusa.
- Il promemoria trig_01UUKLjpeFMtw2E8rsHMrqvN l'ha disattivato l'AD.
