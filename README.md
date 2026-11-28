# PROJECT SOCIAL — struktura projektu

Aplikacja uruchamia się zwykłym otwarciem `index.html` w przeglądarce (bez bundlera i serwera).
Tailwind, Lucide i czcionka Inter ładują się z CDN, tak jak wcześniej.

```
project-social/
├── index.html          # sam markup (widoki, arkusze, kroki rejestracji) + linki do css/ i js/
├── css/                # kolejność ładowania = kolejność w <head>
│   ├── base.css        # zmienne, reset, kontener, górny pasek, widoki, dock
│   ├── components.css  # chipy, suwaki, wiek, status, bottom-sheets, karuzele, filtry
│   ├── discover.css    # zakładka Odkrywaj
│   ├── people.css      # zakładka People
│   ├── map.css         # zakładka Mapa
│   ├── chat.css        # Rozmowy: lista, stories, okno czatu
│   ├── chat-games.css  # mini-gry
│   ├── media-viewer.css# pełnoekranowa galeria / stories
│   ├── profile.css     # zakładka Profil
│   └── auth.css        # powitanie, logowanie, rejestracja
└── js/                 # klasyczne skrypty (wspólny zakres globalny), kolejność = kolejność w index.html
    ├── data.js         # dane demo i stałe
    ├── state.js        # obiekt `state` + localStorage
    ├── utils.js        # toast, sheets, switchTab
    ├── filters.js      # filtry Odkrywaj/People (płeć, wiek, dystans, cel, status)
    ├── media-viewer.js # galeria/stories, karuzele
    ├── voice.js        # nagrania głosowe (czat + „O mnie”)
    ├── discover.js     # karty, swipe, szczegóły profilu
    ├── people.js       # siatka osób
    ├── map.js          # mapa canvas, miejsca
    ├── chat.js         # lista rozmów, pokój czatu, check-in, plan spotkania
    ├── chat-games.js   # gry w czacie
    ├── profile.js      # profil, status, podgląd, prywatność
    ├── welcome.js      # ekran powitalny
    ├── registration.js # rejestracja (kroki 1–13)
    ├── session.js      # logowanie, tryb demo, start/wylogowanie
    └── init.js         # start aplikacji (zawsze ostatni)
```

## Zasady
- **Jedna funkcja = jedna definicja.** Dawniej wiele funkcji było definiowanych dwa razy
  (wersja „pierwotna” + nadpisanie `x = function…` dalej w pliku). Teraz tego nie ma — nie dopisuj łatek
  na końcu, edytuj funkcję tam, gdzie jest.
- Nowa funkcjonalność = dopisz do modułu swojej zakładki; wspólne rzeczy trafiają do `utils.js` / `components.css`.
- `init.js` musi być ładowany ostatni (uruchamia renderowanie na starcie).
- Pliki JS korzystają ze wspólnego zakresu globalnego (jak wcześniej, bo HTML używa `onclick="…"`).
  Dlatego kolejność tagów `<script>` w `index.html` ma znaczenie: `data` → `state` → `utils` → … → `init`.
