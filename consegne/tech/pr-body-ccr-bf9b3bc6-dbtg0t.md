**In due righe:** le settimane 3 e 4 dei social sono fatte su vast.ai. I quattro reel con la voce di MyCity sono rifatti più umani, e questa richiesta non pubblica niente.

## In parole semplici
Questa richiesta porta le settimane 3 e 4 dei social (dal 17 al 30 dicembre) fatte su vast.ai, come hai scelto il 3/12. Foto, voci e clip (i reel sono video brevi verticali) le fanno modelli gratuiti a licenza commerciale, su una scheda noleggiata a ore. Dentro c'è il programma che noleggia la scheda, lavora e la spegne.
Il 4/12 notte i quattro reel con la voce di MyCity sono stati rifatti più «umani». Hanno una voce nuova che legge di fila, i suoni delle cose che si vedono e solo video veri.
Esempio: il reel del 23 dicembre, «I 5 suoni del Natale in bottega», adesso fa sentire la carta, la campanella, il pane, il brodo e la saracinesca.

## Cosa cambia per te
Niente esce sui social: questa richiesta cambia programmi, calendari e memoria, non pubblica. La spesa su vast.ai è 7,32 $ su 10 caricati, sotto il tetto di 7,5 $ che hai dato. Nessuna macchina è rimasta accesa.
Gemini (con la tua chiave) ha confrontato prima e dopo. I suoni del reel 23 li riconosce tutti e 6, prima nessuno. La voce nuova ascoltata da sola prende 8,5 su 10, la vecchia 5.
SDG delle settimane 3 e 4 è montato ma non rifatto con la voce nuova: lo fai in una sessione nuova, come hai chiesto.

## Cosa devi fare
Unire questa richiesta quando vuoi: non tocca il sito né il Pannello. Per far uscire i pezzi serve il tuo «ok 295» sulla card, dopo averli guardati nella pagina privata.
Per la voce di Google: aggiungere la chiave Gemini nelle impostazioni dell'ambiente, nei segreti di rete, per `generativelanguage.googleapis.com` con l'intestazione `x-goog-api-key`.

## Cosa non ho verificato
L'audio non l'ho sentito: da qui non si sente, l'ha giudicato Gemini. Dentro il video Gemini dà 4 su 10 sia alla voce nuova sia alla vecchia, quindi serve il tuo orecchio. I suoni sono scritti da un programma: nel reel si capiscono, ascoltati da soli Gemini ne scambia diversi. Tre clip non sono state fatte per stare nel tetto: lì c'è la foto. Le funzioni di Google per voce, video e musica non le ho potute provare: manca la chiave nell'intestazione giusta, e video e musica sono a pagamento.

---

**Dettagli tecnici**
- `creativi/studio-social/vast-genera.mjs` + `vast/ponte.py` · `vast/avvia.sh` · `vast/lavoro.py`: noleggio su vast.ai (affidabilità ≥ 0,98, ≤ 1 $/h, scelta sul costo totale con il download), ponte n8n «AD · Ponte vast.ai» senza chiavi sulla scheda, distruzione a fine lotto e controllo `GET /api/v1/instances/`. I modelli hanno licenza Apache 2.0, riletta da Hugging Face a ogni giro. Sono Qwen-Image con Lightning, Wan 2.2 TI2V-5B, Kokoro e Qwen3-TTS. Whisper large-v3-turbo ha licenza MIT.
- Voce `--voce-motore qwen3`: voce disegnata a parole, letta di fila in 3 prese, vince la più fedele (a parità la più corta), taglio per scena con Whisper.
- `suoni.py` (effetti scritti da programma) e `rendi.mjs` (suoni sul taglio, voce 0,3 s dopo, aria di fondo, accelerazione della voce fino a 1,08× per stare nei 30 s, `reel-senza-musica.mp4` con voce e suoni).
- `motore.js`: nei reel con voce vincono clip e foto, niente veli disegnati, clip rallentate invece che ferme.
- `google-ai.mjs`: `prova` · `voce` (Gemini TTS letta di fila, tagliata nelle pause) · `video` (Veo) · `musica` (Lyria), gli ultimi due solo con `--via`.
- `galleria.mjs` e `anteprima.sh`: pagina per un marchio solo. Pagina privata: https://claude.ai/artifact/TqXymEzeHYBKx4jYjuvBH9
- Calendari MyCity e SDG: correzioni del primo collaudo, suoni e toni per scena, scene del 23 e del 25 spostate su clip senza volti. Referto `consegne/social/collaudo-settimane-3-4.md`; ricollaudo MyCity `consegne/social/collaudo-mycity-settimane-3-4-ricontrollo.md`.
- `cervello/mappa-copertura.mjs`: `SendUserFile` fra le esenzioni, col motivo. `Artifact` resta in attesa del freno in `.claude/settings.json`, che solo Nicola può incollare.
- Prove: `node --test test/controlla-premium.test.mjs` 52/52, `node --test cervello/test/mappa-copertura.test.mjs` 25/25, `controlla-premium.mjs` MyCity 17-30/12 verde tranne il collaudo.
- Memoria: DECISIONI (3/12 23:30 e 4/12 00:55), LAVORO-APERTO, card #295, ricetta `contenuti-premium`, LEGGIMI dello studio.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01R8112L59PteEZubbB8TbAL
