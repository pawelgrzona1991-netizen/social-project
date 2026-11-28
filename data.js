/* ============================================================
 * data.js — Dane demo i stałe aplikacji
 * ============================================================ */

const MUSIC_COVERS = [
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=400&q=80',
  'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=400&q=80'
];

const SEED_TRACKS = [
  ['Midnight City', 'M83'], ['Sunset Lover', 'Petit Biscuit'], ['Holocene', 'Bon Iver'],
  ['Breathe Deeper', 'Tame Impala'], ['Intro', 'The xx'], ['Teardrop', 'Massive Attack'],
  ['Nightcall', 'Kavinsky'], ['Space Song', 'Beach House'], ['Redbone', 'Childish Gambino'],
  ['Oblivion', 'Grimes'], ['Shelter', 'Porter Robinson & Madeon'], ['Daylight', 'Joji'],
  ['Electric Feel', 'MGMT'], ['Eventually', 'Tame Impala'], ['Skinny Love', 'Bon Iver'],
  ['Crystalised', 'The xx'], ['Angel', 'Massive Attack'], ['Resonance', 'HOME'],
  ['Silver Soul', 'Beach House'], ['3005', 'Childish Gambino'], ['Genesis', 'Grimes'],
  ['Language', 'Porter Robinson'], ['Slow Dancing in the Dark', 'Joji'], ['Kids', 'MGMT']
];

const DEFAULT_MUSIC = SEED_TRACKS.map(([title, artist], i) => ({
  title,
  artist,
  cover: MUSIC_COVERS[i % MUSIC_COVERS.length]
}));

const DEFAULT_MOVIES = [
  {
    title: 'Incepcja',
    cover: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=500&q=85',
    filmwebUrl: 'https://www.filmweb.pl/film/Incepcja-2010-500891'
  },
  {
    title: 'Drive',
    cover: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=500&q=85',
    filmwebUrl: 'https://www.filmweb.pl/film/Drive-2011-570848'
  },
  {
    title: 'Portret kobiety w ogniu',
    cover: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=500&q=85',
    filmwebUrl: 'https://www.filmweb.pl/film/Portret+kobiety+w+ogniu-2019-826781'
  },
  {
    title: 'Między słowami',
    cover: 'https://images.unsplash.com/photo-1478720568477-152d9b164e26?auto=format&fit=crop&w=500&q=85',
    filmwebUrl: 'https://www.filmweb.pl/film/Mi%C4%99dzy+s%C5%82owami-2003-35850'
  },
  {
    title: 'Blade Runner 2049',
    cover: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=500&q=85',
    filmwebUrl: 'https://www.filmweb.pl/film/Blade+Runner+2049-2017-627549'
  },
  {
    title: 'Whiplash',
    cover: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=500&q=85',
    filmwebUrl: 'https://www.filmweb.pl/film/Whiplash-2014-712445'
  }
];

const DEMO_PROFILES = [
  {
    id: 'demo-julia-24',
    name: 'Julia',
    age: 24,
    category: 'Kobiety',
    distanceKm: 2,
    online: true,
    lastActive: 'Online',
    verified: true,
    location: 'Warszawa · 2 km',
    meetStatus: 'Otwarty na spotkanie',
    basics: {
      height: '169 cm',
      role: 'Kurator sztuki',
      smoking: 'Nie palę',
      drinking: 'Towarzysko',
      pets: 'Mam kota',
      zodiac: 'Waga'
    },
    goals: ['Randkowanie', 'Wspólne aktywności'],
    tags: ['Kawa specialty', 'Wystawy i galerie sztuki', 'Joga i pilates', 'Koncerty na żywo'],
    voiceDuration: '0:21',
    bio: 'Na co dzień pracuję przy wystawach i sztuce współczesnej, a wolne chwile najchętniej spędzam w małych kawiarniach z przelewem albo na długich spacerach po mieście. Lubię ludzi z otwartą głową, którzy nie boją się szczerych rozmów przy winie czy porannym espresso. Szukam znajomości, w których jest miejsce na spokój, poczucie humoru i spontaniczne plany na weekend.',
    likesBack: true,
    photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1000&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1000&q=85', caption: 'Warszawa · Śródmieście' },
      { url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=85', caption: 'Poranny przelew na Mokotowskiej' },
      { url: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=1000&q=85', caption: 'Wieczór w galerii sztuki' }
    ],
    stories: [
      { url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=85', caption: 'Poranny przelew na Mokotowskiej ☕', time: '14 min temu' },
      { url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1000&q=85', caption: 'Ktoś chętny na wystawę dziś po 18:00?', time: '1 godz. temu' }
    ],
    music: [
      { title: 'Holocene', artist: 'Bon Iver', cover: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80' },
      { title: 'Breathe Deeper', artist: 'Tame Impala', cover: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=400&q=80' }
    ],
    movies: [
      { title: 'Portret kobiety w ogniu', cover: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=400&q=80', filmwebUrl: 'https://www.filmweb.pl/film/Portret+kobiety+w+ogniu-2019-826781' },
      { title: 'Między słowami', cover: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=400&q=80', filmwebUrl: 'https://www.filmweb.pl/film/Mi%C4%99dzy+s%C5%82owami-2003-35850' }
    ]
  },
  {
    id: 'demo-marek-28',
    name: 'Marek',
    age: 28,
    category: 'Mężczyźni',
    distanceKm: 5,
    online: false,
    lastActive: 'Aktywny 18 min temu',
    verified: true,
    location: 'Warszawa · 5 km',
    meetStatus: 'W ten weekend',
    basics: {
      height: '184 cm',
      role: 'Inżynier oprogramowania',
      smoking: 'Nie palę',
      drinking: 'Okazjonalnie',
      pets: 'Mam psa',
      zodiac: 'Koziorożec'
    },
    goals: ['Przyjaźń', 'Wspólne aktywności'],
    tags: ['Bieganie', 'Kino autorskie', 'Kawa specialty', 'Rowery szosowe'],
    voiceDuration: '0:16',
    bio: 'Po godzinach spędzonych przed kodem najchętniej łapię oddech na trasach biegowych wzdłuż rzeki albo na szosie za miastem. Mam słabość do kina autorskiego, dobrze zaparzonej kawy i długich dyskusji o tym, co w kulturze naprawdę zostaje na dłużej. Chętnie poznam osoby na wspólne treningi, wyjścia do kina i luźne spotkania bez presji.',
    likesBack: false,
    photo: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1000&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1000&q=85', caption: 'Marek, 28 · Warszawa' },
      { url: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=1000&q=85', caption: 'Poranny trening biegowy' }
    ],
    stories: [
      { url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1000&q=85', caption: '10 km porannego biegu zaliczone 🏃', time: '32 min temu' }
    ],
    music: DEFAULT_MUSIC,
    movies: DEFAULT_MOVIES
  },
  {
    id: 'demo-para-26',
    name: 'Kasia i Tomek',
    age: 26,
    category: 'Pary',
    distanceKm: 3,
    online: true,
    lastActive: 'Online',
    verified: true,
    location: 'Warszawa · 3 km',
    meetStatus: 'Wolny wieczór',
    basics: {
      height: '170 / 182 cm',
      role: 'Grafik & Architekt',
      smoking: 'Nie palimy',
      drinking: 'Towarzysko',
      pets: 'Lubimy zwierzęta',
      zodiac: 'Bliźnięta & Lew'
    },
    goals: ['Wspólne aktywności', 'Przyjaźń'],
    tags: ['Planszówki strategiczne', 'Koncerty na żywo', 'City breaki', 'Street food'],
    voiceDuration: '0:25',
    bio: 'Jesteśmy parą, która łączy pracę w projektowaniu i architekturze z zamiłowaniem do dobrej muzyki na żywo, planszówek i kulinarnych odkryć. Wieczorami lubimy usiąść przy stole z nową grą strategiczną albo wyskoczyć na koncert i street food w centrum. Szukamy otwartych osób i innych par na wspólne wieczory, wyjścia w mieście i weekendowe wypady.',
    likesBack: true,
    photo: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1000&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1000&q=85', caption: 'Kasia i Tomek · Warszawa' },
      { url: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=1000&q=85', caption: 'Wieczór planszówek na Wspólnej' }
    ],
    stories: [
      { url: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=1000&q=85', caption: 'Wieczór planszówek na Wspólnej — wolne 2 miejsca!', time: '9 min temu' }
    ],
    music: DEFAULT_MUSIC,
    movies: DEFAULT_MOVIES
  },
  {
    id: 'demo-ola-25',
    name: 'Ola',
    age: 25,
    category: 'Kobiety',
    distanceKm: 4,
    online: false,
    lastActive: 'Aktywna 7 min temu',
    verified: true,
    location: 'Warszawa · 4 km',
    meetStatus: 'Tylko rozmowa',
    basics: {
      height: '166 cm',
      role: 'Psycholog',
      smoking: 'Nie palę',
      drinking: 'Nie piję',
      pets: 'Mam psa',
      zodiac: 'Ryby'
    },
    goals: ['Randkowanie', 'Przyjaźń'],
    tags: ['Wystawy i galerie sztuki', 'Joga i pilates', 'Kawa specialty', 'Wybrzeże poza sezonem'],
    voiceDuration: '0:14',
    bio: 'Z wykształcenia i zamiłowania jestem blisko psychologii, uważności i codziennych rytuałów, które pozwalają złapać równowagę w zabieganym tygodniu. Najlepiej odpoczywam przy porannym spacerze, dobrej książce, espresso i wyjazdach nad morze poza sezonem. Cenię autentyczność, ciepło i rozmowy, przy których czas płynie wolniej.',
    likesBack: true,
    photo: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=85', caption: 'Ola, 25 · Warszawa' },
      { url: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=85', caption: 'Wybrzeże poza sezonem' }
    ],
    stories: [
      { url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1000&q=85', caption: 'Wieczorny spacer i dobra muzyka 🎧', time: '25 min temu' }
    ],
    music: DEFAULT_MUSIC,
    movies: DEFAULT_MOVIES
  },
  {
    id: 'demo-nicole-27',
    name: 'Nicole',
    age: 27,
    category: 'TV/TS',
    distanceKm: 6,
    online: true,
    lastActive: 'Online',
    verified: true,
    location: 'Warszawa · 6 km',
    meetStatus: 'Wolny wieczór',
    basics: {
      height: '176 cm',
      role: 'Projektantka wnętrz',
      smoking: 'Okazjonalnie',
      drinking: 'Koktajle',
      pets: 'Mam kota',
      zodiac: 'Skorpion'
    },
    goals: ['Randkowanie', 'Wspólne aktywności'],
    tags: ['Koncerty na żywo', 'Design i architektura', 'Koktajlbary'],
    voiceDuration: '0:19',
    bio: 'Na co dzień projektuję przestrzenie i wnętrza, zwracając uwagę na światło, detale i klimat miejsca, w którym dobrze się przebywa. Wieczorami najchętniej przenoszę się w świat elektroniki, koncertów na żywo i rozmów przy winylach oraz dopracowanych koktajlach. Szukam osób z dobrą energią na wieczorne wyjścia i inspirujące spotkania.',
    likesBack: true,
    photo: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=1000&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1529626455594-4ff0802cfb7e?auto=format&fit=crop&w=1000&q=85', caption: 'Nicole, 27 · Warszawa' },
      { url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=85', caption: 'Set elektroniczny na Kruczej' }
    ],
    stories: [
      { url: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=85', caption: 'Piątkowy set elektroniczny na Kruczej ✨', time: '5 min temu' }
    ],
    music: DEFAULT_MUSIC,
    movies: DEFAULT_MOVIES
  },
  {
    id: 'demo-dawid-29',
    name: 'Dawid',
    age: 29,
    category: 'Mężczyźni',
    distanceKm: 3,
    online: true,
    lastActive: 'Online',
    verified: true,
    location: 'Warszawa · 3 km',
    meetStatus: 'Otwarty na spotkanie',
    basics: {
      height: '186 cm',
      role: 'Architekt',
      smoking: 'Nie palę',
      drinking: 'Towarzysko',
      pets: 'Lubię zwierzęta',
      zodiac: 'Strzelec'
    },
    goals: ['Randkowanie', 'Wspólne aktywności'],
    tags: ['Bouldering', 'Kawa specialty', 'Kino autorskie', 'Road tripy autem'],
    voiceDuration: '0:22',
    bio: 'Architekt i pasjonat wspinaczki. Po pracy najczęściej znajdziesz mnie na ściance albo przy dobrym przelewie.',
    likesBack: true,
    photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=85', caption: 'Dawid, 29 · Warszawa' },
      { url: 'https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=1000&q=85', caption: 'Wieczorna sesja boulderingu' }
    ],
    stories: [
      { url: 'https://images.unsplash.com/photo-1522163182402-834f871fd851?auto=format&fit=crop&w=1000&q=85', caption: 'Wieczorna sesja boulderingu — ktoś dołączy?', time: '12 min temu' }
    ],
    music: DEFAULT_MUSIC,
    movies: DEFAULT_MOVIES
  },
  {
    id: 'demo-natalia-26',
    name: 'Natalia',
    age: 26,
    category: 'Kobiety',
    distanceKm: 4,
    online: true,
    lastActive: 'Online',
    verified: true,
    location: 'Warszawa · 4 km',
    meetStatus: 'Wolny wieczór',
    basics: {
      height: '172 cm',
      role: 'Fotografka koncertowa',
      smoking: 'Nie palę',
      drinking: 'Wino',
      pets: 'Lubię zwierzęta',
      zodiac: 'Wodnik'
    },
    goals: ['Randkowanie', 'Przyjaźń'],
    tags: ['Jazz i soul', 'Wino i degustacje', 'Wystawy i galerie sztuki', 'Slow travel'],
    voiceDuration: '0:17',
    bio: 'Fotografuję muzykę na żywo i łapię emocje, które dzieją się pomiędzy sceną a publicznością, często przeciągając wieczór na nocne spacery i kameralne koncerty jazzowe. Lubię powolne podróżowanie, dobre wino i ludzi, z którymi można porozmawiać szczerze o życiu i pasjach. Chętnie poznam kogoś na wieczorne wyjścia i wspólne odkrywanie miasta.',
    likesBack: true,
    photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=85', caption: 'Natalia, 26 · Warszawa' },
      { url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=85', caption: 'Próba dźwięku przed koncertem' }
    ],
    stories: [
      { url: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=85', caption: 'Próba dźwięku przed dzisiejszym koncertem 🎸', time: '19 min temu' }
    ],
    music: DEFAULT_MUSIC,
    movies: DEFAULT_MOVIES
  },
  {
    id: 'demo-michal-31',
    name: 'Michał',
    age: 31,
    category: 'Mężczyźni',
    distanceKm: 7,
    online: true,
    lastActive: 'Online',
    verified: true,
    location: 'Warszawa · 7 km',
    meetStatus: 'W ten weekend',
    basics: {
      height: '183 cm',
      role: 'Product Manager',
      smoking: 'Nie palę',
      drinking: 'Towarzysko',
      pets: 'Mam psa',
      zodiac: 'Byk'
    },
    goals: ['Przyjaźń', 'Wspólne aktywności'],
    tags: ['Padel i tenis', 'Street food', 'Festiwale muzyczne', 'Kuchnia azjatycka'],
    voiceDuration: '0:20',
    bio: 'W pracy łączę organizację z pracą zespołową, a w wolnym czasie najchętniej ruszam się na korcie do padla albo pakuję plecak na krótki wypad w góry. Uwielbiam kuchnię azjatycką, dobry ramen po aktywnym dniu i festiwale muzyczne z ekipą. Szukam osób na wspólne granie, jedzenie na mieście i spontaniczne wypady poza Warszawę.',
    likesBack: true,
    photo: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1000&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=1000&q=85', caption: 'Michał, 31 · Warszawa' },
      { url: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1000&q=85', caption: 'Sobota na korcie do padla' }
    ],
    stories: [
      { url: 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?auto=format&fit=crop&w=1000&q=85', caption: 'Szukamy czwartej osoby do padla w sobotę rano 🎾', time: '41 min temu' }
    ],
    music: DEFAULT_MUSIC,
    movies: DEFAULT_MOVIES
  },
  {
    id: 'demo-zosia-23',
    name: 'Zosia',
    age: 23,
    category: 'Kobiety',
    distanceKm: 2,
    online: true,
    lastActive: 'Online',
    verified: true,
    location: 'Warszawa · 2 km',
    meetStatus: 'Otwarty na spotkanie',
    basics: {
      height: '165 cm',
      role: 'Studentka wzornictwa',
      smoking: 'Nie palę',
      drinking: 'Okazjonalnie',
      pets: 'Mam kota',
      zodiac: 'Panna'
    },
    goals: ['Randkowanie', 'Wspólne aktywności'],
    tags: ['Matcha i herbaciarnie', 'Teatr', 'Poranki bez pośpiechu', 'Książki i reportaż'],
    voiceDuration: '0:15',
    bio: 'Studiuję wzornictwo, szperam na targach za ciekawymi winylami i najchętniej zaczynam dzień od matchy w spokojnym miejscu bez pośpiechu. Bliskie są mi teatr, literatura faktu i rozmowy, które schodzą głębiej niż tylko o pogodzie. Szukam bliskich, uważnych relacji opartych na wzajemnej ciekawości i dobrym nastroju.',
    likesBack: true,
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1000&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=1000&q=85', caption: 'Zosia, 23 · Warszawa' },
      { url: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1000&q=85', caption: 'Matcha na słońcu' }
    ],
    stories: [
      { url: 'https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=1000&q=85', caption: 'Matcha na słońcu przed zajęciami 🍵', time: '8 min temu' }
    ],
    music: DEFAULT_MUSIC,
    movies: DEFAULT_MOVIES
  },
  {
    id: 'demo-maja-filip-28',
    name: 'Maja i Filip',
    age: 28,
    category: 'Pary',
    distanceKm: 5,
    online: true,
    lastActive: 'Online',
    verified: true,
    location: 'Warszawa · 5 km',
    meetStatus: 'W ten weekend',
    basics: {
      height: '168 / 185 cm',
      role: 'Sommelier & Programista',
      smoking: 'Nie palimy',
      drinking: 'Wino naturalne',
      pets: 'Mam psa',
      zodiac: 'Baran & Rak'
    },
    goals: ['Przyjaźń', 'Wspólne aktywności'],
    tags: ['Wino i degustacje', 'Gravel i MTB', 'Planszówki strategiczne', 'City breaki'],
    voiceDuration: '0:24',
    bio: 'Lubimy wspólne kolacje, trasy rowerowe i poznawanie otwartych ludzi w Warszawie.',
    likesBack: true,
    photo: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=85',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1000&q=85', caption: 'Maja i Filip · Warszawa' },
      { url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1000&q=85', caption: 'Degustacja win na Powiślu' }
    ],
    stories: [
      { url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1000&q=85', caption: 'Degustacja win naturalnych na Powiślu 🍷', time: '27 min temu' }
    ],
    music: DEFAULT_MUSIC,
    movies: DEFAULT_MOVIES
  }
];

const INTEREST_CATEGORIES = [
  {
    id: 'podroze',
    name: 'Podróże',
    subgroups: [
      { title: 'Tempo i kierunki', options: ['City breaki', 'Weekendowe wypady', 'Wyjazdy w góry', 'Wybrzeże poza sezonem', 'Slow travel', 'Podróże solo'] },
      { title: 'W drodze', options: ['Road tripy autem', 'Podróże koleją', 'Fotografia z wyjazdów', 'Lokalne targi i bazary'] }
    ]
  },
  {
    id: 'muzyka',
    name: 'Muzyka',
    subgroups: [
      { title: 'Brzmienia', options: ['Elektronika & house', 'Indie & alternatywa', 'Jazz i soul', 'Klasyka i ambient', 'Hip-hop i R&B'] },
      { title: 'Wydarzenia muzyczne', options: ['Koncerty na żywo', 'Festiwale muzyczne', 'Wieczory winylowe', 'Kameralne sesje'] }
    ]
  },
  {
    id: 'aktywnosc',
    name: 'Aktywność i sport',
    subgroups: [
      { title: 'Ruch na świeżym powietrzu', options: ['Bieganie', 'Rowery szosowe', 'Gravel i MTB', 'Trekking górski', 'Rolki', 'Szybkie spacery'] },
      { title: 'Sala i korty', options: ['Joga i pilates', 'Siłownia i trening siłowy', 'Bouldering', 'Padel i tenis', 'Basen'] }
    ]
  },
  {
    id: 'kultura',
    name: 'Kultura i jedzenie',
    subgroups: [
      { title: 'Kawa i smaki', options: ['Kawa specialty', 'Matcha i herbaciarnie', 'Kuchnia włoska', 'Kuchnia azjatycka', 'Street food', 'Wino i degustacje'] },
      { title: 'Sztuka i ekran', options: ['Kino autorskie', 'Wystawy i galerie sztuki', 'Teatr', 'Książki i reportaż'] }
    ]
  },
  {
    id: 'styl-zycia',
    name: 'Styl życia',
    subgroups: [
      { title: 'Wieczorne spotkania', options: ['Planszówki strategiczne', 'Imprezowe planszówki', 'Stand-up', 'Koktajlbary', 'Rozmowy przy muzyce'] },
      { title: 'Codzienne rytuały', options: ['Poranki bez pośpiechu', 'Design i architektura', 'Gry kooperacyjne', 'Ogrodnictwo i rośliny'] }
    ]
  }
];

const MAP_PLACES = [
  {
    id: 'place-roast',
    name: 'Roast & Velvet Lab',
    type: 'Kawiarnie',
    distanceKm: 0.45,
    lat: 52.2268,
    lng: 21.0168,
    psOffer: '-15% na zestaw dla 2 osób z PS',
    canReserve: true,
    hasTicket: false,
    photo: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1000&q=85',
    address: 'ul. Mokotowska 42 · 450 m',
    time: 'Otwarte dziś do 22:00',
    desc: 'Kameralna kawiarnia specialty z przelewami i cichym dziedzińcem do spokojnych rozmów. Lokal udostępnia rezerwację stolika.',
    spots: '4 wolne stoliki na dziś'
  },
  {
    id: 'place-synth',
    name: 'Scena Piwniczna: Night Waves',
    type: 'Koncerty',
    distanceKm: 0.8,
    lat: 52.2292,
    lng: 21.0152,
    psOffer: '2 bilety w cenie 1,5 z kodem PS2026',
    canReserve: false,
    hasTicket: true,
    ticketPrice: '59 zł',
    photo: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1000&q=85',
    address: 'ul. Krucza 19 · 800 m',
    time: 'Piątek · 21:00',
    desc: 'Wieczorny set elektroniczny i kameralny koncert na żywo w wyciszonym wnętrzu. Możesz od razu przejść do zakupu biletów.',
    spots: '12 dostępnych wejściówek'
  },
  {
    id: 'place-board',
    name: 'Stół i Kość — Wieczór Planszówek',
    type: 'Planszówki',
    distanceKm: 3.2,
    lat: 52.2252,
    lng: 21.0114,
    psOffer: 'Wstęp bez opłaty stolikowej dla par PS',
    canReserve: true,
    hasTicket: false,
    photo: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=1000&q=85',
    address: 'ul. Wspólna 11 · 650 m',
    time: 'Sobota · 18:30',
    desc: 'Średniozaawansowane planszówki w kameralnych grupach lub stoliki dla dwóch osób z rezerwacją online.',
    spots: '3 wolne stoliki'
  },
  {
    id: 'place-selected-salon',
    name: 'Salon Selected: Vinyl & Espresso',
    type: 'Koncerty',
    distanceKm: 12.5,
    lat: 52.2279,
    lng: 21.0129,
    psOffer: 'Powitalny napar dla gości PROJECT SOCIAL',
    canReserve: true,
    hasTicket: true,
    ticketPrice: '75 zł',
    photo: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1000&q=85',
    address: 'ul. Poznańska 8 · 1,1 km',
    time: 'Niedziela · 17:00',
    desc: 'Kameralny wieczór przy winylach i espresso. Dostępne zarówno bilety na wydarzenie, jak i rezerwacja loży.',
    spots: 'Ostatnie 6 miejsc'
  }
];

const EXTRA_DEMO_GALLERY_PHOTOS = [
  'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=600&q=85',
  'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=600&q=85'
];

const TONIGHT_PEOPLE_RADAR = [
  { profileId: 'demo-julia-24', plan: 'Kawa specialty na Mokotowskiej · po 18:30', spot: 'Roast & Velvet Lab' },
  { profileId: 'demo-para-26', plan: 'Wieczór planszówek · szukamy 2 osób', spot: 'Stół i Kość' },
  { profileId: 'demo-nicole-27', plan: 'Set elektroniczny na Kruczej · 21:00', spot: 'Scena Piwniczna' },
  { profileId: 'demo-dawid-29', plan: 'Bouldering + espresso po 19:00', spot: 'Śródmieście' }
];

const MILLIONAIRE_LEVELS = [
  {
    prize: '1 000 pkt',
    question: 'Jak najlepiej zacząć pierwsze spotkanie w PROJECT SOCIAL?',
    options: [
      'Kawa specialty i krótki spacer bez pośpiechu',
      'Prezentacja 60 slajdów o swojej pracy',
      'Cisza przez pierwsze 40 minut',
      'Rozmowa wyłącznie o pogodzie'
    ],
    correct: 0,
    partnerHint: 'Stawiam zdecydowanie na A — dobra kawa zawsze przełamuje lody!'
  },
  {
    prize: '40 000 pkt',
    question: 'Ile godzin macie na podtrzymanie aktywności w rozmowie, zanim wygaśnie?',
    options: ['12 godzin', '24 godziny', '48 godzin', '72 godziny'],
    correct: 3,
    partnerHint: 'Pamiętam z zasad aplikacji, że licznik ma równe 3 doby, czyli 72h.'
  },
  {
    prize: '1 000 000 pkt',
    question: 'Który duet na wieczór w Warszawie daje najlepszy klimat rozmowy?',
    options: [
      'Kameralny koncert lub planszówki + espresso',
      'Głośny remont za ścianą',
      'Stanie w korku w godzinach szczytu',
      'Wspólne wypełnianie PIT-u'
    ],
    correct: 0,
    partnerHint: 'Wybieram A w ciemno — kiedy idziemy sprawdzić to na żywo?'
  }
];

const TWO_TRUTHS_PRESETS = [
  {
    title: 'Zestaw: Podróże i spontan',
    statements: [
      'Kupiłem bilet na lot 2 godziny przed startem tylko na weekendową kawę.',
      'Przebiegłem maraton na Antarktydzie w sandałach.',
      'Potrafię rozpoznać ulubioną kawiarnię po samym zapachu przelewu.'
    ],
    lieIndex: 1
  },
  {
    title: 'Zestaw: Muzyka i kino',
    statements: [
      'Byłem na koncercie, który zaczął się o 3:00 nad ranem na dachu.',
      'Znam na pamięć dialogi z co najmniej trzech kultowych filmów.',
      'Mam w domu kolekcję 4000 kaset VHS z operą mydlaną.'
    ],
    lieIndex: 2
  }
];

const THIS_OR_THAT_ROUNDS = [
  {
    question: 'Runda 1 / 3 · Poranny rytuał',
    a: 'Espresso na mieście',
    imgA: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80',
    b: 'Długie śniadanie w domu',
    imgB: 'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=600&q=80'
  },
  {
    question: 'Runda 2 / 3 · Idealny piątek',
    a: 'Kameralny koncert na żywo',
    imgA: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
    b: 'Wieczór planszówek i wina',
    imgB: 'https://images.unsplash.com/photo-1610890716171-6b1bb98ffd09?auto=format&fit=crop&w=600&q=80'
  },
  {
    question: 'Runda 3 / 3 · Weekendowy reset',
    a: 'Spontaniczny wypad w góry',
    imgA: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80',
    b: 'Spacer po galerii sztuki i lunch',
    imgB: 'https://images.unsplash.com/photo-1518998053901-5348d3961a04?auto=format&fit=crop&w=600&q=80'
  }
];

const FINISH_SENTENCE_PROMPTS = [
  {
    prompt: 'Najlepsze niedzielne popołudnie zaczyna się od...',
    partnerReply: 'dobrego przelewu na Mokotowskiej i spaceru bez patrzenia na zegarek.',
    bg: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=700&q=80'
  },
  {
    prompt: 'Gdybym mógł zabrać Cię dziś w jedno miejsce w mieście, byłoby to...',
    partnerReply: 'kameralny koncert przy winylach albo cichy dziedziniec z dobrą kawą.',
    bg: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=700&q=80'
  },
  {
    prompt: 'Piosenka, przy której zawsze poprawia mi się humor, to...',
    partnerReply: '„Midnight City” M83 albo coś z repertuaru Tame Impala podczas nocnej jazdy.',
    bg: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=700&q=80'
  }
];

const welcomeSlidesData = [
  { caption: 'Nowe znajomości na żywo' },
  { caption: 'Wieczorne spotkania w Twoim mieście' },
  { caption: 'Prawdziwe rozmowy bez pośpiechu' },
  { caption: 'Wspólne wyjścia, kawa i spontaniczność' },
  { caption: 'Zweryfikowana społeczność 18+' }
];

const categorizedVibeTags = [
  {
    category: 'Wieczory & Nocne życie',
    items: ['Nocne miasto', 'Muzyka live', 'Jazz & Vinyl', 'Cocktail bary', 'Klubowe sety', 'Koncerty kameralne']
  },
  {
    category: 'Kultura, Sztuka & Film',
    items: ['Sztuka & Wernisaże', 'Kino studyjne', 'Design', 'Teatr & Stand-up', 'Fotografia', 'Architektura']
  },
  {
    category: 'Smaki & Spotkania',
    items: ['Kawa & Wino', 'Kolacje & Foodies', 'Kuchnia azjatycka', 'Rzemieślnicze piwo', 'Degustacje', 'Brunche']
  },
  {
    category: 'Aktywnie, Podróże & Relaks',
    items: ['Podróże', 'Spontaniczne wyjazdy', 'Bieganie & Sport', 'Wellness & Spa', 'Góry & Trekking', 'Rowery / Padel']
  }
];

const availableVibeTags = categorizedVibeTags.flatMap(g => g.items);
