# Voce dello spot B, versione 6: tutta in una presa sola (2026-12-07 23:35)

Nicola, 7/12 alle 23:1x: «la B quando cambia la clip il modo in cui parla è strano». E poi: «riesci a diminuire ancora di pochissimo la voce per farla sembrare meno robotica».

Perché. La voce B5 era cucita da tre registrazioni diverse in quattro frasi di fila. Le due frasi innestate, «Lo prepari tu, quando riapri.» e «Glielo portiamo noi, nella fascia che ha scelto lei.», stavano a 115-121 Hz, mentre le frasi intorno stavano a 150-166 Hz. Il salto cadeva proprio sui cambi di clip. «I clienti restano tuoi.» arrivava a 198 Hz.

Cosa c'è qui:
- `presa-B6a-grezza.mp3`: la B intera letta in una presa sola, con la regia `spotB6` di `voce-gemini.mjs`. È più calma: nessun salto di tono, ogni frase finisce scendendo. La presa ripeteva «Poi decidi tu.» due volte; si tiene la seconda, che scende di 3,5 semitoni (la prima è piatta).
- `presa-B6-senza-ripetizione.mp3`: la stessa presa, senza la prima «Poi decidi tu.».
- Da qui `parlato.py` col copione `copione-spotB6-P1.json`. Le frasi le ha divise a mano, coi confini messi sulle pause vere, perché la divisione per sillabe sbagliava: metteva «quando riapri» insieme a «Glielo portiamo». Poi `ritocca-voce.py` pareggia i volumi.
- Poi `allunga-voce.py --frase "Su quell=0.88"`. Rallenta solo la frase del prezzo, che correva a 8,5 sillabe al secondo, contro 6,8 nella C. Ora va a 7,4, con lo stesso volume.
- `intera.mp3`, `battute.json`: la voce finita, 24,7 s di parlato.
- `intonazione.txt`: nessuna affermazione sale.
- `misure.txt`: frase per frase pausa, sillabe al secondo, altezza e volume. Altezza da 97 a 138 Hz (prima da 112 a 198). Media 6,3 sillabe al secondo, come la C (6,3).

Giudice d'ascolto (Gemini, poco affidabile sull'intonazione): B5 «3 su 5, sembra una presa diversa»; B6 «4 su 5, velocità giusta».
