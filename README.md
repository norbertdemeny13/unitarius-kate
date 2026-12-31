# Unitárius káté

Interaktív tanulóoldal a [Magyar Unitárius Egyház oldalán elérhető káté](https://unitarius.org/kate/) 136 kérdéséhez. A magyar szöveget román, angol és holland gépi fordítások segítik. A fordítások oktatási használat előtt ellenőrzésre szorulnak.

## Helyi használat

Nyisd meg az `index.html` fájlt egy böngészőben, vagy a projekt könyvtárából indíts helyi szervert.

```sh
python3 -m http.server 8274 --bind 127.0.0.1
```

Ezután nyisd meg a [helyi előnézetet](http://localhost:8274/). Az oldal a böngészőben tárolja a könyvjelzőket és az utoljára megnyitott kérdést. Imre, Anna és Berta hangját a [Piper magyar beszédmodelljeivel](https://huggingface.co/rhasspy/piper-voices/tree/main/hu/hu_HU) készítettük. Az első 136 hangfájl a kérdéseket és válaszokat tartalmazza, a továbbiak a szótár sorrendjét követik. A hangok szintetikusak. A szöveg vagy a szavak sorrendjének változásakor a hangfájlokat is frissíteni kell.

## Forrás

Ferencz József, Unitárius káté, 21. átdolgozott kiadás. © Erdélyi Unitárius Egyház. A különálló bibliai idézetek kimaradtak.

## Folytatás másik eszközön

A QR-kód és a link a haladás pillanatnyi állapotát tartalmazza. A másik eszközön a betöltéshez jóváhagyás szükséges. A link birtokosa láthatja az eredményeket is, ezért ne tedd közzé. Az eszközök között nincs automatikus szinkronizálás. A QR-kód helyben készül a qrcode-generator könyvtárral (Kazuhiko Arase, MIT).


## Hang és sebesség

A hangszóró mellett a névre kattintva módosíthatod a felolvasót és a sebességet (0,60–1,50×). Az alapbeállítás Lőrinc, 1,00×. Mind a 136 kérdés és válasz meghallgatható Lőrinc és Attila hangján. Az ElevenLabs segítségével készült felvételek az `audio/marton` és az `audio/attila` mappában találhatók. Mindkét hang választásakor Imre olvassa fel a szótár szavait. Imre az audio mappában, Anna és Berta külön almappában található. Imre, Anna és Berta 136 leckéhez és 2029 szóhoz érhető el. A további magyar hangok, köztük Tamás és Achird elérhetősége az eszköztől és a böngészőtől függ. A böngésző hangjai a felolvasandó szöveget külső beszédszolgáltatáshoz továbbíthatják.
