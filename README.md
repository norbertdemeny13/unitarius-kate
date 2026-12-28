# Unitárius káté

Interaktív tanulóoldal a [Magyar Unitárius Egyház oldalán elérhető káté](https://unitarius.org/kate/) 136 kérdéséhez. A magyar szöveget román, angol és holland gépi fordítások segítik. A fordítások oktatási használat előtt ellenőrzésre szorulnak.

## Helyi használat

Nyisd meg az `index.html` fájlt egy böngészőben, vagy a projekt könyvtárából indíts helyi szervert.

```sh
python3 -m http.server 8274 --bind 127.0.0.1
```

Ezután nyisd meg a [helyi előnézetet](http://localhost:8274/). Az oldal a böngészőben tárolja a könyvjelzőket és az utoljára megnyitott kérdést. A felolvasást a [Piper Imre magyar beszédmodelljével](https://huggingface.co/rhasspy/piper-voices/tree/main/hu/hu_HU/imre/medium) generált MP3-fájlok biztosítják. Az első 136 hangfájl a kérdéseket és válaszokat tartalmazza, a továbbiak a szótár sorrendjét követik. A hangok szintetikusak. A szöveg vagy a szavak sorrendjének változásakor a hangfájlokat is frissíteni kell.

## Forrás

Ferencz József, Unitárius káté, 21. átdolgozott kiadás. © Erdélyi Unitárius Egyház. A különálló bibliai idézetek kimaradtak.

## Folytatás másik eszközön

A QR-kód és a link a haladás pillanatnyi állapotát tartalmazza. A másik eszközön a betöltéshez jóváhagyás szükséges. A link birtokosa láthatja az eredményeket is, ezért ne tedd közzé. Az eszközök között nincs automatikus szinkronizálás. A QR-kód helyben készül a qrcode-generator könyvtárral (Kazuhiko Arase, MIT).
