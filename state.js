/* ============================================================
 * state.js — Stan aplikacji, localStorage oraz stan rejestracji
 * ============================================================ */

const HOURS_72_MS = 72 * 60 * 60 * 1000;
const STORAGE_KEY_PS = 'project_social_etap4_plus_v1';

const state = {
  index: 0,
  filterGoal: 'Wszystkie',
  filterStatus: 'Wszystkie',
  preferredGenders: new Set(['Kobiety', 'Mężczyźni', 'Pary', 'TV/TS']),
  ageFrom: 18,
  ageTo: 34,
  radiusKm: 25,
  myMeetStatus: 'Otwarty na spotkanie',
  isVerified: true,
  subscriptionPlan: 'free', // 'free' | 'pro'
  myBasics: {
    height: '181 cm',
    role: 'Product Designer',
    smoking: 'Nie palę',
    drinking: 'Towarzysko',
    pets: 'Zwierzęta: Tak',
    zodiac: 'Lew'
  },
  seenStories: new Set(),
  activeChatId: null,
  chatSenderPerspective: 'me', // 'me' | 'them'
  detailOpen: false,
  discoverSlideIdx: 0,
  blockedProfileIds: [],
  reportedProfileIds: [],
  activeInterestCatId: INTEREST_CATEGORIES[0].id,
  selectedInterests: new Set([
    'City breaki', 'Wyjazdy w góry', 'Koncerty na żywo',
    'Bieganie', 'Kawa specialty', 'Kino autorskie', 'Planszówki strategiczne'
  ]),
  mapFilter: 'Wszystkie',
  selectedMapPlaceId: 'place-roast',
  tonightActivity: 'Kawa lub spacer',
  tonightActive: true,
  myMusic: [...DEFAULT_MUSIC],
  myMovies: [...DEFAULT_MOVIES],
  savedPlaces: ['place-roast'],
  reservedPlaces: [],
  ticketedPlaces: [],
  myPhotos: [
    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=85',
    null,
    null
  ],
  privacy: {
    pausedDiscover: false,
    showOnline: true,
    strictRadiusOnly: false,
    trustedContact: 'Ania (Siostra) · +48 600 123 456'
  },
  activeCheckIns: {},
  matches: [
    {
      id: 'demo-julia-24',
      name: 'Julia',
      age: 24,
      location: 'Warszawa · 2 km',
      photo: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=1000&q=85',
      expiresAt: Date.now() + HOURS_72_MS,
      messages: [{ sender: 'them', type: 'text', text: 'Cześć! Widzę, że też lubisz poranną kawę i wypady za miasto.', time: '18:42' }]
    },
    {
      id: 'demo-dawid-29',
      name: 'Dawid',
      age: 29,
      location: 'Warszawa · 3 km',
      photo: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=1000&q=85',
      expiresAt: Date.now() + HOURS_72_MS,
      messages: [{ sender: 'them', type: 'text', text: 'Hej! Jakbyś miał ochotę na kawę albo ściankę w tym tygodniu, daj znać.', time: '17:15' }]
    },
    {
      id: 'demo-natalia-26',
      name: 'Natalia',
      age: 26,
      location: 'Warszawa · 4 km',
      photo: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1000&q=85',
      expiresAt: Date.now() + HOURS_72_MS,
      messages: [{ sender: 'them', type: 'text', text: 'Widziałam Twój profil — świetny gust muzyczny! Idziesz na piątkowy koncert?', time: '16:08' }]
    }
  ]
};

const authState = {
  currentScreen: 'welcome',
  regMethod: 'email',
  savedContact: '',
  otpCode: '',
  password: '',
  otpTimer: null,
  otpSecondsLeft: 30
};

const regProfile = {
  name: 'Alex',
  partnerName: '',
  age: 27,
  partnerAge: null,
  gender: 'Kobieta',
  height: '',
  weight: '',
  weightRaw: '',
  showWeight: true,
  orientation: '',
  lookingFor: [],
  intent: 'Spontaniczne spotkania na żywo',
  city: 'Warszawa',
  radius: 15,
  tags: [],
  role: '',
  education: '',
  relationshipStatus: '',
  bio: '',
  voiceBioDuration: 0,
  music: [],
  movies: [],
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=85'
};

function saveStateToStorage() {
  try {
    const payload = {
      filterGoal: state.filterGoal,
      filterStatus: state.filterStatus,
      preferredGenders: Array.from(state.preferredGenders),
      ageFrom: state.ageFrom,
      ageTo: state.ageTo,
      radiusKm: state.radiusKm,
      myMeetStatus: state.myMeetStatus,
      isVerified: state.isVerified,
      subscriptionPlan: state.subscriptionPlan,
      myBasics: state.myBasics,
      seenStories: Array.from(state.seenStories),
      selectedInterests: Array.from(state.selectedInterests),
      blockedProfileIds: state.blockedProfileIds,
      reportedProfileIds: state.reportedProfileIds,
      myMusic: state.myMusic,
      myMovies: state.myMovies,
      savedPlaces: state.savedPlaces,
      reservedPlaces: state.reservedPlaces,
      ticketedPlaces: state.ticketedPlaces,
      matches: state.matches,
      myPhotos: state.myPhotos,
      privacy: state.privacy,
      tonightActivity: state.tonightActivity,
      tonightActive: state.tonightActive,
      activeCheckIns: state.activeCheckIns,
      bioText: document.getElementById('bio-input')?.value || ''
    };
    localStorage.setItem(STORAGE_KEY_PS, JSON.stringify(payload));
  } catch (err) {
    // Ignoruj błędy storage w trybie prywatnym
  }
}

function loadStateFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PS);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.filterGoal) state.filterGoal = data.filterGoal;
    if (data.filterStatus) state.filterStatus = data.filterStatus;
    if (Array.isArray(data.preferredGenders) && data.preferredGenders.length) {
      state.preferredGenders = new Set(data.preferredGenders);
    }
    if (typeof data.ageFrom === 'number') state.ageFrom = data.ageFrom;
    if (typeof data.ageTo === 'number') state.ageTo = data.ageTo;
    if (typeof data.radiusKm === 'number') state.radiusKm = data.radiusKm;
    if (data.myMeetStatus) state.myMeetStatus = data.myMeetStatus;
    if (typeof data.isVerified === 'boolean') state.isVerified = data.isVerified;
    if (data.subscriptionPlan) state.subscriptionPlan = data.subscriptionPlan;
    if (data.myBasics) state.myBasics = { ...state.myBasics, ...data.myBasics };
    if (Array.isArray(data.seenStories)) state.seenStories = new Set(data.seenStories);
    if (Array.isArray(data.selectedInterests)) state.selectedInterests = new Set(data.selectedInterests);
    if (Array.isArray(data.blockedProfileIds)) state.blockedProfileIds = data.blockedProfileIds;
    if (Array.isArray(data.reportedProfileIds)) state.reportedProfileIds = data.reportedProfileIds;
    if (Array.isArray(data.myMusic)) state.myMusic = data.myMusic;
    if (Array.isArray(data.myMovies)) state.myMovies = data.myMovies;
    if (Array.isArray(data.savedPlaces)) state.savedPlaces = data.savedPlaces;
    if (Array.isArray(data.reservedPlaces)) state.reservedPlaces = data.reservedPlaces;
    if (Array.isArray(data.ticketedPlaces)) state.ticketedPlaces = data.ticketedPlaces;
    if (Array.isArray(data.matches) && data.matches.length) state.matches = data.matches;
    if (Array.isArray(data.myPhotos) && data.myPhotos.length === 3) state.myPhotos = data.myPhotos;
    if (data.privacy) state.privacy = { ...state.privacy, ...data.privacy };
    if (data.tonightActivity) state.tonightActivity = data.tonightActivity;
    if (typeof data.tonightActive === 'boolean') state.tonightActive = data.tonightActive;
    if (data.activeCheckIns) state.activeCheckIns = data.activeCheckIns;

    const bioEl = document.getElementById('bio-input');
    if (bioEl && data.bioText) bioEl.value = data.bioText;
  } catch (err) {
    // Ignoruj uszkodzony JSON
  }
}
