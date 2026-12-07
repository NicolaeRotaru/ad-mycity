# Voce dello spot A, versione 20: più lenta, con pause diverse tra loro (2026-12-08 00:04)

È la voce della versione 19 (`voce-A19-achird`, leggi lì il perché) con un cambio solo. Nella 19 le pause corte diventavano tutte lunghe 0,40 s: il collaudo ne ha contate otto di fila lunghe uguali, «un metronomo». Qui le pause si allungano in proporzione. La più corta, 0,19 s, diventa 0,34 s; la più lunga, 0,48 s, diventa 0,50 s; quelle in mezzo crescono in linea retta. Nessuna pausa si accorcia. Poi tutta la voce va il 4% più lenta.

Comando: `python3 -I allunga-voce.py voce-15-achird voce-A20-achird --pausa-mappa 0.19,0.48,0.34,0.50 --tempo 0.96`.

Risultato: 26,8 s di parlato (la voce-15 ne aveva 24,7), media 6,1 sillabe al secondo, pause da 0,35 a 0,52 s (nella C da 0,30 a 0,46). `intonazione.txt`: nessuna affermazione sale. `misure.txt`: le misure frase per frase.
