# Voce dello spot B, versione con la frase girata (2026-12-07 14:45)

È la presa B1 di stamattina (ascolto 5 su 5), con dentro una frase sola della presa B4b: «Lo prepari tu, quando riapri.» al posto di «Quando riapri, lo prepari tu.».

Perché: la frase vecchia finiva salendo, come una domanda. Lo ha sentito il direttore creativo, e Praat lo misura: negli ultimi 60 ms saliva di 6,8 semitoni. Anche con una regia nuova, due prese su tre salivano ancora, perché un «tu» in fondo alla frase tende a salire. Girata, la frase finisce su «quando riapri» e scende. In più fa coppia con la frase dopo: «Lo prepari tu… Glielo portiamo noi…».

- `intera.mp3`, `battute.json`: la voce finita (23,4 s) e i suoi tempi.
- `presa-B4-composta.mp3`: la presa B1 con la frase innestata, prima delle pause; da qui `parlato.py` e `ritocca-voce.py` col copione `copione-spotB4-P1.json`.
- `presa-B4b-pezzo-grezza.mp3`: la registrazione da cui viene la frase (le tre frasi vicine, si usa quella di mezzo).
- `intonazione.txt`: la misura frase per frase (`python3 -I intonazione.py voce-spotB4-achird`): nessuna affermazione sale. La stessa misura sulla voce vecchia è in `voce-spotB-achird/intonazione.txt` ed è rossa.
- `ascolto-voce-finale.md`: ascolto severo della voce finita, 5 su 5, nessuna cucitura udibile. Volumi delle frasi entro 0,9 dB.
