if (typeof tailwind !== 'undefined') {
  tailwind.config = {
    darkMode: 'class',
    theme: {
      extend: {
        colors: {
          brand: {
            50: '#fef2f2',
            100: '#fee2e2',
            500: '#ef4444',
            600: '#dc2626',
            700: '#b91c1c',
            900: '#7f1d1d'
          },
          leaf: {
            50: '#ecfdf5',
            100: '#d1fae5',
            500: '#10b981',
            600: '#059669',
            700: '#047857',
            900: '#064e3b'
          }
        },
        fontFamily: {
          heading: ['Fraunces', 'Georgia', 'serif'],
          subheading: ['Sora', 'system-ui', 'sans-serif'],
          sans: ['Work Sans', 'system-ui', 'sans-serif']
        }
      }
    }
  };
}

const DEFAULT_LAYOUT_CONFIG = {
  homeSectionOrder: [
    'hero',
    'stats',
    'banners',
    'updatesTicker',
    'quickClasses',
    'welcome',
    'topStudents',
    'whyUs',
    'successStories',
    'socialVideos',
    'classes',
    'product3d',
    'extras',
    'googleReviews',
    'about'
  ],
  heroColumnOrder: ['textCol', 'holoCol'],
  heroTextPartsOrder: ['badge', 'headline', 'subtext', 'buttons'],
  welcomePartsOrder: ['media', 'content'],
  welcomeContentPartsOrder: ['badge', 'title', 'text', 'button'],
  product3dPartsOrder: ['titleSide', 'centerProduct', 'descSide'],
  extrasPartsOrder: ['pomodoro', 'eisenhower'],
  aboutPartsOrder: ['header', 'welcome', 'stats', 'whyUs', 'specialities', 'location'],
  statsOrder: ['students', 'courses', 'materials'],
  footerColOrder: ['brand', 'contact', 'social'],
  chapterTabOrder: ['audio', 'video', 'notes', 'flashcards', 'slides', 'mindmap', 'quiz', 'infographic', 'datatable', 'chatbot'],
  globalBottomOrder: ['inquiry', 'footer']
};

const HOME_SECTION_LABELS = {
  hero: 'Hero Banner & HoloCard',
  stats: 'Animated Stats Boxes',
  banners: 'Wide Banner Carousel',
  updatesTicker: 'Latest Updates Moving Bar',
  quickClasses: 'Quick Class Access Scroll',
  welcome: 'Welcome to New GURUKULAM',
  topStudents: 'Our Top Students',
  whyUs: 'Why Choose Us',
  successStories: 'Success Stories',
  socialVideos: 'Social Media Videos',
  classes: 'Academic Classes Grid',
  product3d: '3D Product Showcase',
  extras: 'Extras (Pomodoro & Eisenhower)',
  googleReviews: 'Google Maps 5-Star Reviews',
  about: 'About Us Section'
};

function normalizeOrderArray(arr, defaults) {
  const validSet = new Set(defaults);
  const seen = new Set();
  const out = [];
  if (Array.isArray(arr)) {
    for (const item of arr) {
      if (validSet.has(item) && !seen.has(item)) {
        seen.add(item);
        out.push(item);
      }
    }
  }
  for (const d of defaults) {
    if (!seen.has(d)) out.push(d);
  }
  return out;
}

function swapArrayItems(arr, idxA, idxB) {
  if (!Array.isArray(arr) || idxA < 0 || idxB < 0 || idxA >= arr.length || idxB >= arr.length || idxA === idxB) return false;
  const tmp = arr[idxA];
  arr[idxA] = arr[idxB];
  arr[idxB] = tmp;
  return true;
}

function getLayoutConfig() {
  const layout = (appState.data?.config?.layout && typeof appState.data.config.layout === 'object')
    ? appState.data.config.layout
    : {};
  return {
    homeSectionOrder: normalizeOrderArray(layout.homeSectionOrder, DEFAULT_LAYOUT_CONFIG.homeSectionOrder),
    heroColumnOrder: normalizeOrderArray(layout.heroColumnOrder, DEFAULT_LAYOUT_CONFIG.heroColumnOrder),
    heroTextPartsOrder: normalizeOrderArray(layout.heroTextPartsOrder, DEFAULT_LAYOUT_CONFIG.heroTextPartsOrder),
    welcomePartsOrder: normalizeOrderArray(layout.welcomePartsOrder, DEFAULT_LAYOUT_CONFIG.welcomePartsOrder),
    welcomeContentPartsOrder: normalizeOrderArray(layout.welcomeContentPartsOrder, DEFAULT_LAYOUT_CONFIG.welcomeContentPartsOrder),
    product3dPartsOrder: normalizeOrderArray(layout.product3dPartsOrder, DEFAULT_LAYOUT_CONFIG.product3dPartsOrder),
    extrasPartsOrder: normalizeOrderArray(layout.extrasPartsOrder, DEFAULT_LAYOUT_CONFIG.extrasPartsOrder),
    aboutPartsOrder: normalizeOrderArray(layout.aboutPartsOrder, DEFAULT_LAYOUT_CONFIG.aboutPartsOrder),
    statsOrder: normalizeOrderArray(layout.statsOrder, DEFAULT_LAYOUT_CONFIG.statsOrder),
    footerColOrder: normalizeOrderArray(layout.footerColOrder, DEFAULT_LAYOUT_CONFIG.footerColOrder),
    chapterTabOrder: normalizeOrderArray(layout.chapterTabOrder, DEFAULT_LAYOUT_CONFIG.chapterTabOrder),
    globalBottomOrder: normalizeOrderArray(layout.globalBottomOrder, DEFAULT_LAYOUT_CONFIG.globalBottomOrder)
  };
}

function escapeHtml(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/'/g, '&#39;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeAttr(str) {
  return escapeHtml(str);
}

function sanitizeUrl(rawUrl, { forImage = false, allowIdb = true, allowBlob = true, allowTelMail = false } = {}) {
  const url = String(rawUrl || '').trim();
  if (!url || /[\u0000-\u001F\u007F]/.test(url)) return '';
  if (url.startsWith('./') || url.startsWith('../') || (url.startsWith('/') && !url.startsWith('//'))) {
    return url;
  }
  if (allowIdb && /^idb:\/\/[a-zA-Z0-9_-]+$/.test(url)) {
    return url;
  }
  if (allowBlob && /^blob:https?:\/\//i.test(url)) {
    return url;
  }
  if (forImage && /^data:image\/(?:png|jpeg|jpg|webp|gif|svg\+xml);base64,[a-zA-Z0-9+/=\s]+$/i.test(url)) {
    return url;
  }
  try {
    const parsed = new URL(url, window.location.origin);
    const proto = parsed.protocol.toLowerCase();
    if (proto === 'http:' || proto === 'https:') return parsed.href;
    if (allowTelMail && (proto === 'tel:' || proto === 'mailto:')) return url;
  } catch (e) {}
  return '';
}

function sanitizeIconClass(icon, fallback = 'fa-star') {
  const cleaned = String(icon || '').trim();
  return /^[a-zA-Z0-9\s-]+$/.test(cleaned) && cleaned.length > 0 ? cleaned : fallback;
}

function sanitizeHexColor(color, fallback = '#059669') {
  const cleaned = String(color || '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(cleaned) ? cleaned : fallback;
}

// --- RESTRICTION MAPPING ---
const FILE_RESTRICTIONS = {
  audio: { accept: ".mp3,.wav,.mp4,.ogg", label: "Audio (.MP3, .WAV, .MP4 or Google Drive Link)" },
  video: { accept: ".mp4,.mov,.webm", label: "Video (.MP4, .MOV or Google Drive Link)" },
  notes: { accept: ".pdf,.doc,.docx", label: "Notes / Reports (.PDF or Google Drive Link)" },
  flashcards: { accept: ".csv", label: "Flashcards (.CSV or Google Drive/Sheets Link)" },
  slides: { accept: ".pdf,.ppt,.pptx", label: "Slides (.PDF, .PPT, .PPTX or Google Drive Link)" },
  quiz: { accept: ".csv", label: "Quiz (.CSV or Google Drive/Sheets Link)" },
  infographic: { accept: ".jpg,.jpeg,.png,.webp,.svg,.pdf,.glb,.gltf,.obj,.stl", label: "Infographic & 3D Models (.JPG, .PNG, .PDF, .GLB, .GLTF, .OBJ, .STL)" },
  datatable: { accept: ".csv", label: "Data Table (.CSV or Google Drive/Sheets Link)" }
};

// --- GOOGLE DRIVE & CSV UTILITIES ---
function extractGoogleDriveInfo(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return { isDrive: false, kind: null, id: null, raw: url };

  let m = url.match(/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/i);
  if (m) return { isDrive: true, kind: 'sheet', id: m[1], raw: url };

  m = url.match(/docs\.google\.com\/document\/d\/([a-zA-Z0-9_-]+)/i);
  if (m) return { isDrive: true, kind: 'doc', id: m[1], raw: url };

  m = url.match(/docs\.google\.com\/presentation\/d\/([a-zA-Z0-9_-]+)/i);
  if (m) return { isDrive: true, kind: 'slides', id: m[1], raw: url };

  m = url.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/i);
  if (m) return { isDrive: true, kind: 'file', id: m[1], raw: url };

  m = url.match(/drive\.google\.com\/(?:open|uc|thumbnail)\?[^#]*\bid=([a-zA-Z0-9_-]+)/i);
  if (m) return { isDrive: true, kind: 'file', id: m[1], raw: url };

  m = url.match(/drive\.usercontent\.google\.com\/[^#]*\bid=([a-zA-Z0-9_-]+)/i);
  if (m) return { isDrive: true, kind: 'file', id: m[1], raw: url };

  m = url.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/i);
  if (m) return { isDrive: true, kind: 'file', id: m[1], raw: url };

  return { isDrive: false, kind: null, id: null, raw: url };
}

function isGoogleDriveUrl(url) {
  return extractGoogleDriveInfo(url).isDrive;
}

function resolveDriveImageUrl(url) {
  const info = extractGoogleDriveInfo(url);
  if (!info.isDrive || !info.id) return String(url || '').trim();
  return `https://lh3.googleusercontent.com/d/${info.id}=w1600`;
}

function handleDriveImgError(imgEl, driveId) {
  if (!imgEl || !driveId) return;
  const step = parseInt(imgEl.dataset.fallbackStep || '0', 10);
  if (step === 0) {
    imgEl.dataset.fallbackStep = '1';
    imgEl.src = `https://drive.google.com/thumbnail?id=${driveId}&sz=w1600`;
  } else if (step === 1) {
    imgEl.dataset.fallbackStep = '2';
    imgEl.src = `https://drive.google.com/uc?export=view&id=${driveId}`;
  }
}

function buildDriveImgFallbackAttr(url) {
  const info = extractGoogleDriveInfo(url);
  if (!info.isDrive || !info.id) return '';
  return `onerror="handleDriveImgError(this, '${info.id}')"`;
}

function resolveDriveEmbedUrl(url) {
  const info = extractGoogleDriveInfo(url);
  if (!info.isDrive || !info.id) return String(url || '').trim();
  if (info.kind === 'sheet') return `https://docs.google.com/spreadsheets/d/${info.id}/preview`;
  if (info.kind === 'doc') return `https://docs.google.com/document/d/${info.id}/preview`;
  if (info.kind === 'slides') return `https://docs.google.com/presentation/d/${info.id}/embed?start=false&loop=false&delayms=3000`;
  return `https://drive.google.com/file/d/${info.id}/preview`;
}

function resolveDriveDownloadUrl(url) {
  const info = extractGoogleDriveInfo(url);
  if (!info.isDrive || !info.id) return String(url || '').trim();
  if (info.kind === 'sheet') return `https://docs.google.com/spreadsheets/d/${info.id}/export?format=csv`;
  if (info.kind === 'doc') return `https://docs.google.com/document/d/${info.id}/export?format=pdf`;
  if (info.kind === 'slides') return `https://docs.google.com/presentation/d/${info.id}/export?format=pdf`;
  return `https://drive.google.com/uc?export=download&id=${info.id}`;
}

function resolveDriveMediaStreamUrl(url) {
  const info = extractGoogleDriveInfo(url);
  if (!info.isDrive || !info.id) return String(url || '').trim();
  return `https://drive.usercontent.google.com/download?id=${info.id}&export=download&confirm=t`;
}

function resolveVideoStreamCandidates(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return [];
  const info = extractGoogleDriveInfo(trimmed);
  if (!info.isDrive || !info.id) return [trimmed];
  return [
    `https://drive.usercontent.google.com/download?id=${info.id}&export=download&confirm=t`,
    `https://drive.google.com/uc?export=download&id=${info.id}`,
    `https://drive.google.com/uc?export=view&id=${info.id}`
  ];
}

function extractYouTubeId(rawUrl) {
  const url = String(rawUrl || '').trim();
  if (!url) return '';
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/i,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/i
  ];
  for (const re of patterns) {
    const m = url.match(re);
    if (m && m[1]) return m[1];
  }
  return '';
}

function resolveDriveCsvFetchUrls(url) {
  const info = extractGoogleDriveInfo(url);
  if (!info.isDrive || !info.id) return [String(url || '').trim()];
  if (info.kind === 'sheet') {
    return [
      `https://docs.google.com/spreadsheets/d/${info.id}/gviz/tq?tqx=out:csv`,
      `https://docs.google.com/spreadsheets/d/${info.id}/export?format=csv`
    ];
  }
  return [
    `https://drive.google.com/uc?export=download&id=${info.id}`,
    `https://drive.google.com/uc?export=view&id=${info.id}`
  ];
}

function parseCsvRows(csvText) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  const text = String(csvText || '').replace(/^\uFEFF/, '');

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\r' && next === '\n') {
        row.push(cell.trim());
        if (row.some(c => c !== '')) rows.push(row);
        row = [];
        cell = '';
        i++;
      } else if (ch === '\n' || ch === '\r') {
        row.push(cell.trim());
        if (row.some(c => c !== '')) rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }
  row.push(cell.trim());
  if (row.some(c => c !== '')) rows.push(row);
  return rows;
}

async function fetchCsvTextFromUrl(rawUrl) {
  const candidates = resolveDriveCsvFetchUrls(rawUrl);
  let lastError = null;
  for (const candidate of candidates) {
    if (!candidate) continue;
    try {
      const resp = await fetch(candidate, { mode: 'cors' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const text = await resp.text();
      if (/^\s*<!doctype html/i.test(text) || /<html[\s>]/i.test(text.slice(0, 300))) {
        throw new Error('Drive returned an HTML page instead of raw CSV');
      }
      return text;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Could not fetch CSV from URL');
}

// --- INDEXEDDB LOCAL BINARY PERSISTENCE FOR UPLOADED 3D / MEDIA FILES ---
const IDB_NAME = 'newgurukulam_files_db';
const IDB_STORE = 'files';
const idbBlobUrlCache = new Map();

function openFilesIDB() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') return reject(new Error('IndexedDB unavailable'));
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function saveFileToIDB(file) {
  const key = 'f-' + Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  const db = await openFilesIDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(file, key);
    tx.oncomplete = () => {
      const idbUrl = `idb://${key}`;
      idbBlobUrlCache.set(idbUrl, URL.createObjectURL(file));
      resolve(idbUrl);
    };
    tx.onerror = () => reject(tx.error);
  });
}

async function resolvePlayableUrl(url) {
  const str = String(url || '').trim();
  if (!str.startsWith('idb://')) return str;
  if (idbBlobUrlCache.has(str)) return idbBlobUrlCache.get(str);
  try {
    const key = str.slice('idb://'.length);
    const db = await openFilesIDB();
    const blob = await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
    if (blob) {
      const objUrl = URL.createObjectURL(blob);
      idbBlobUrlCache.set(str, objUrl);
      return objUrl;
    }
  } catch (err) {
    console.warn('IDB read failed:', err);
  }
  return '';
}

async function hydrateIDBElements() {
  const els = document.querySelectorAll('[data-idb-src]');
  for (const el of els) {
    const idbUrl = el.dataset.idbSrc;
    if (!idbUrl) continue;
    const resolved = await resolvePlayableUrl(idbUrl);
    if (!resolved) continue;
    if (el.tagName === 'SOURCE') {
      el.src = resolved;
      if (el.parentElement && typeof el.parentElement.load === 'function') {
        el.parentElement.load();
      }
    } else {
      el.src = resolved;
    }
    el.removeAttribute('data-idb-src');
  }
}

// --- INITIAL SEED DATA WITH UNIVERSAL CUSTOMIZABLE STRINGS ---
const INITIAL_DATA = {
  config: {
    brandName: "New GURUKULAM",
    headerSubtitle: "Learning Portal",
    logoUrl: "",
    homeHoloImage: "",
    homeVideoDark: "",
    homeVideoLight: "",
    welcomePoster: "",
    cloudSyncUrl: "",
    cloudSyncKey: "",
    heroTickerText: "Admissions Open for 2026–27 Academic Batches • Interactive 3D Models, Mind Maps & AI Syllabus Tutor Available • Call +91 8129567800",
    updatesTickerText: "Latest Updates: New chapter notes, flashcards & quizzes added weekly • Class 10 English & Malayalam Medium hubs active • Try Pomodoro & Eisenhower Matrix in Extras",
    stats: {
      students: 1250,
      studentsLabel: "No. of Students",
      courses: 24,
      coursesLabel: "Courses",
      materials: 680,
      materialsLabel: "Study Materials"
    },
    banners: [
      {
        id: "ban-1",
        imageUrl: "https://placehold.co/1600x520/064e3b/ecfdf5?text=New+GURUKULAM+%E2%80%93+Tuition+Centre+in+Chittur",
        title: "New GURUKULAM – Tuition Centre in Chittur"
      },
      {
        id: "ban-2",
        imageUrl: "https://placehold.co/1600x520/b91c1c/ffffff?text=10-in-1+Interactive+Chapter+Hubs+%E2%80%A2+3D+%E2%80%A2+Mind+Maps+%E2%80%A2+AI+Tutor",
        title: "Interactive Chapter Hubs"
      }
    ],
    welcome: {
      badge: "Welcome to New GURUKULAM",
      title: "Empowering Every Learner with Clarity & Confidence",
      text: "At New GURUKULAM – Tuition Centre in Chittur, Palakkad, we blend structured syllabus guidance with interactive tools—audio & video lectures, visual mind maps, 3D learning models, flashcards, quizzes, and focused study timers—so every student can master concepts at their own pace.",
      photoUrl: "https://placehold.co/900x600/064e3b/ecfdf5?text=Welcome+to+New+GURUKULAM"
    },
    topStudents: [
      { id: "stu-1", name: "Aarav Menon", achievement: "99.2% • Class 10 Topper", imageUrl: "https://placehold.co/500x500/059669/ffffff?text=Aarav+M." },
      { id: "stu-2", name: "Diya Nair", achievement: "98.8% • Science Excellence", imageUrl: "https://placehold.co/500x500/dc2626/ffffff?text=Diya+N." },
      { id: "stu-3", name: "Rohan Krishnan", achievement: "98.4% • State Merit", imageUrl: "https://placehold.co/500x500/047857/ffffff?text=Rohan+K." },
      { id: "stu-4", name: "Meera Pillai", achievement: "97.9% • Maths Top Scorer", imageUrl: "https://placehold.co/500x500/b91c1c/ffffff?text=Meera+P." },
      { id: "stu-5", name: "Karthik Varma", achievement: "97.5% • Full A+ Achiever", imageUrl: "https://placehold.co/500x500/15803d/ffffff?text=Karthik+V." }
    ],
    products3d: [
      {
        id: "prod-1",
        badge: "Featured Study Kit",
        title: "New GURUKULAM Smart Revision Kit",
        sideText: "Carefully curated printed notes, chapter formula sheets, and visual memory maps designed for students in Chittur to revise faster and score higher.",
        imageUrl: "https://placehold.co/620x740/10b981/ffffff?text=Smart+Study+Kit"
      },
      {
        id: "prod-2",
        badge: "Exam Mastery Bundle",
        title: "Class 10 Board Success Pack",
        sideText: "Complete question banks, chapter-wise mock tests, and high-yield flashcards built to strengthen concept clarity and exam confidence.",
        imageUrl: "https://placehold.co/620x740/dc2626/ffffff?text=Board+Success+Pack"
      },
      {
        id: "prod-3",
        badge: "Interactive Lab Pack",
        title: "Visual Science & 3D Concept Guide",
        sideText: "Hands-on diagrams, QR-linked 3D learning models, and structured practice guides for effortless daily preparation.",
        imageUrl: "https://placehold.co/620x740/047857/ffffff?text=Visual+3D+Guide"
      }
    ],
    whyChooseUs: [
      { id: "why-1", icon: "fa-layer-group", title: "Structured Class-to-Chapter Path", description: "Navigate cleanly by Class, Language Medium, Subject, and Chapter without distractions." },
      { id: "why-2", icon: "fa-diagram-project", title: "Visual & Interactive Learning", description: "Master difficult concepts faster with interactive mind maps, 3D models, and infographics." },
      { id: "why-3", icon: "fa-robot", title: "24/7 Syllabus AI Tutor & Practice", description: "Practice with flashcards, timed quizzes, data tables, and an instant chapter-aware AI tutor." },
      { id: "why-4", icon: "fa-mobile-screen-button", title: "Seamless Cross-Device Sync", description: "Study smoothly on phone, tablet, or desktop with live cloud-synced lessons and updates." }
    ],
    ourSpecialities: [
      { id: "spc-1", icon: "fa-cubes", title: "Interactive 3D Object Studio", description: "Inspect 3D scientific and geometric models (.GLB, .OBJ, .STL) with rotation, zoom, and wireframe." },
      { id: "spc-2", icon: "fa-sitemap", title: "NotebookLM-Style Mind Maps", description: "Expandable, pan-and-zoom topic trees with instant concept notes and AI tutor links." },
      { id: "spc-3", icon: "fa-stopwatch", title: "Built-in Pomodoro Focus Engine", description: "Stay consistent with floating focus timers, session counters, and custom study presets." },
      { id: "spc-4", icon: "fa-language", title: "Multi-Medium Support", description: "Dedicated English and regional medium tracks designed for every student's comfort." }
    ],
    successStories: [
      {
        id: "ss-1",
        name: "Ananya Krishnan",
        details: "Class 10 • 99% Aggregate",
        imageUrl: "https://placehold.co/240x240/059669/ffffff?text=Ananya",
        story: "The chapter flashcards and interactive mind maps helped me revise Physics and Chemistry in half the time before board exams."
      },
      {
        id: "ss-2",
        name: "Vishnu Prasad",
        details: "Class 10 • Science Topper",
        imageUrl: "https://placehold.co/240x240/dc2626/ffffff?text=Vishnu",
        story: "Watching the video overviews and testing myself with chapter quizzes every evening turned weak topics into my highest scores."
      },
      {
        id: "ss-3",
        name: "Nandana S.",
        details: "Class 10 • Full A+ Merit",
        imageUrl: "https://placehold.co/240x240/047857/ffffff?text=Nandana",
        story: "Using the Pomodoro timer alongside organized PDF notes and the AI tutor kept my daily study routine focused and stress-free."
      }
    ],
    socialVideos: [
      { id: "sv-1", title: "Smart Learning Portal Walkthrough", platform: "YouTube", url: "" },
      { id: "sv-2", title: "Concept Mastery & Study Tips", platform: "YouTube", url: "" }
    ],
    googleReviews: {
      placeUrl: "https://www.google.com/maps?q=10.701390,76.740577",
      placeId: "",
      apiKey: "",
      items: [
        { id: "gr-1", author: "Sreelakshmi R.", rating: 5, time: "2 weeks ago", text: "Excellent learning portal! Every chapter has notes, quizzes, flashcards, and mind maps in one clean place." },
        { id: "gr-2", author: "Arjun K.", rating: 5, time: "1 month ago", text: "My son improved his Physics and Maths scores quickly. Very well-organized and easy to use on mobile." },
        { id: "gr-3", author: "Fathima N.", rating: 5, time: "1 month ago", text: "Love the 3D models, interactive flashcards, and Pomodoro timer. Truly helpful for board exam preparation!" }
      ]
    },
    locationCoords: {
      lat: "10.701390",
      lng: "76.740577",
      dmsLat: "N 10° 42' 5.003''",
      dmsLng: "E 76° 44' 26.078''"
    },
    socialLinks: {
      facebook: "",
      instagram: "",
      youtube: "",
      x: ""
    },
    googleForm: {
      url: "https://docs.google.com/forms/d/e/1FAIpQLSfCldvPEjN1H7QEv8d69e6k1Ou0CkgczZZCUz8lF46lzI4cFw/viewform?usp=publish-editor",
      entryName: "",
      entryEmail: "",
      entryPhone: "",
      entryDistrict: "",
      entryCourse: ""
    },
    uiTexts: {
      homeBadge: "Smart Interactive Learning • Chittur",
      homeHeadline: "Learn Smarter. Grow Beyond Limits.",
      homeSubtext: "Trusted tuition centre in Chittur, Palakkad — structured lessons, interactive tools, and guided practice for every learner.",
      startNowBtn: "Start Now",
      quickStartClass10Btn: "Quick Start - Class 10",
      classesTitle: "Academic Classes",
      classesSubtitle: "Select a class level to proceed to language medium selection.",
      selectMediumBtn: "Select Medium",
      backToClassesBtn: "Back to Classes",
      selectSubjectBtn: "View Subjects",
      backToMediumsBtn: "Back to Mediums",
      viewChaptersBtn: "View Chapters",
      backToSubjectsBtn: "Back to Subjects",
      openChapterHubBtn: "Open Chapter Hub",
      quizCompletedTitle: "Quiz Completed",
      retryQuizBtn: "Retry Quiz",
      submitQuizBtn: "Submit Assessment",
      searchPlaceholder: "Search rows...",
      aiChatTitle: "Chapter Syllabus AI Tutor",
      aiChatSubtitle: "Ask anything about this chapter's concepts, formulas, and topics",
      aiChatPlaceholder: "Ask your tutor a question about this chapter...",
      aboutBadge: "About Us",
      aboutTitle: "About New GURUKULAM",
      aboutDescription: "New GURUKULAM – Tuition Centre in Chittur & Smart Learning Portal is designed to make structured academic lessons, visual tools, and guided self-practice accessible on every device.",
      aboutMissionTitle: "Our Mission",
      aboutMissionText: "Empowering learners in Chittur and beyond with organized chapter hubs covering audio lectures, video overviews, notes, flashcards, mind maps, quizzes, 3D models, and focused study tools.",
      aboutPhone: "+91 8129567800",
      aboutEmail: "newgurukulam@gmail.com",
      aboutLocation: "Chittur, Palakkad, Kerala — N 10° 42' 5.003'', E 76° 44' 26.078'' (10.701390, 76.740577)"
    },
    layout: JSON.parse(JSON.stringify(DEFAULT_LAYOUT_CONFIG))
  },
  classes: [
    {
      id: "cls-10",
      name: "Class 10",
      description: "Secondary Education Level Curriculum",
      imageUrl: "",
      mediums: [
        {
          id: "med-en",
          name: "English Medium",
          code: "ENG",
          icon: "fa-language",
          imageUrl: "",
          subjects: [
            {
              id: "sbj-phy",
              name: "Physics",
              code: "PHY10",
              description: "General Physics Concepts & Mechanics",
              icon: "fa-bolt",
              imageUrl: "",
              chapters: [
                {
                  id: "ch-optics",
                  name: "Optics & Light Reflection",
                  description: "Laws of reflection, spherical mirrors, refraction, Snell's law, and optical instruments.",
                  resources: {
                    audio: [
                      { id: "aud-1", title: "Optics Core Lecture", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", type: "audio/mp3", content: "Introduction to Reflection & Spherical Mirror Laws." }
                    ],
                    video: [
                      { id: "vid-1", title: "Spherical Mirrors & Ray Diagrams", url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4", type: "video/mp4", content: "Ray tracing tutorial for concave and convex mirrors." }
                    ],
                    notes: [
                      { id: "not-1", title: "Comprehensive Optics Notes", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", content: "### Optics Standard Formulas\n1. Mirror Formula: 1/f = 1/v + 1/u\n2. Magnification: m = -v/u\n3. Snell's Law: n1 * sin(i) = n2 * sin(r)" }
                    ],
                    flashcards: [
                      { id: "fc-1", q: "What is the unit of power of a lens?", a: "Diopter (D)" },
                      { id: "fc-2", q: "What is the mirror formula?", a: "1/f = 1/v + 1/u" }
                    ],
                    slides: [
                      { id: "sld-1", title: "Optics Slide Deck Part 1", url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf", type: "pdf", content: "Presentation deck covering mirror ray diagrams." }
                    ],
                    mindmap: {
                      name: "Optics & Light",
                      children: [
                        { name: "Reflection", color: "#0284c7", children: [{ name: "Concave Mirrors" }, { name: "Convex Mirrors" }] },
                        { name: "Refraction", color: "#10b981", children: [{ name: "Snell's Law" }, { name: "Lenses & Power" }] }
                      ]
                    },
                    quiz: [
                      { id: "qz-1", question: "What is the SI unit of power of a lens?", options: ["Diopter", "Meter", "Watt", "Joule"], answer: 0 }
                    ],
                    infographic: [
                      { id: "inf-1", title: "Ray Diagram Cheat Sheet", url: "https://placehold.co/1200x800/0284c7/ffffff?text=Optics", type: "image/png" }
                    ],
                    datatable: [
                      {
                        id: "dt-1",
                        columns: ["Medium", "Refractive Index (n)", "Speed of Light (km/s)"],
                        rows: [
                          ["Vacuum", "1.00", "300,000"],
                          ["Air", "1.0003", "299,700"]
                        ]
                      }
                    ]
                  }
                }
              ]
            }
          ]
        }
      ]
    }
  ]
};

function getDeviceTheme() {
  return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
}

let appState = {
  isAdmin: false,
  theme: getDeviceTheme(),
  currentView: 'home',
  selectedClassId: null,
  selectedMediumId: null,
  selectedSubjectId: null,
  selectedChapterId: null,
  selectedTab: 'video',
  data: { ...INITIAL_DATA, updatedAt: 0 }
};

let modalAction = null;
let modalTargetId = null;
let cursorMode = 'normal';

function applyCursorMode() {
  const canvas = document.getElementById('splash-cursor-canvas');
  const label = document.getElementById('cursor-mode-label');
  if (cursorMode === 'splash') {
    if (canvas) canvas.style.opacity = '1';
    if (label) {
      label.textContent = 'Splash';
      label.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-500/15 text-brand-600 dark:text-brand-300';
    }
    if (typeof window.__resumeSplashCursor === 'function') {
      window.__resumeSplashCursor();
    }
  } else {
    if (canvas) canvas.style.opacity = '0';
    if (label) {
      label.textContent = 'Off';
      label.className = 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300';
    }
  }
}

function toggleCursorMode() {
  cursorMode = cursorMode === 'splash' ? 'normal' : 'splash';
  applyCursorMode();
}

function toggleTopRightMenu(event) {
  if (event) event.stopPropagation();
  const dropdown = document.getElementById('top-right-menu-dropdown');
  const btn = document.getElementById('top-right-menu-btn');
  const chevron = document.getElementById('top-right-menu-chevron');
  if (!dropdown) return;
  const isOpen = !dropdown.classList.contains('hidden');
  if (isOpen) {
    closeTopRightMenu();
  } else {
    dropdown.classList.remove('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    if (chevron) chevron.style.transform = 'rotate(180deg)';
  }
}

function closeTopRightMenu() {
  const dropdown = document.getElementById('top-right-menu-dropdown');
  const btn = document.getElementById('top-right-menu-btn');
  const chevron = document.getElementById('top-right-menu-chevron');
  if (dropdown) dropdown.classList.add('hidden');
  if (btn) btn.setAttribute('aria-expanded', 'false');
  if (chevron) chevron.style.transform = 'rotate(0deg)';
}

document.addEventListener('click', (e) => {
  const wrap = document.getElementById('top-right-menu-wrap');
  if (wrap && !wrap.contains(e.target)) {
    closeTopRightMenu();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeTopRightMenu();
    closeAdminModal();
    closeRealAdminModal();
    return;
  }
  if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'R' || e.key === 'r' || e.code === 'KeyR')) {
    e.preventDefault();
    e.stopPropagation();
    closeTopRightMenu();
    closeAdminModal();
    if (appState.isAdmin) logoutAdmin();
    else openRealAdminModal();
  }
}, true);

// --- MULTI-USER PERSISTENCE & LIVE SYNC (SERVER / CLOUD / STATIC JSON / CROSS-TAB) ---
const PORTAL_STORAGE_KEY = 'newgurukulam_v4_data';
const POSTER_STORAGE_KEY = 'newgurukulam_welcome_poster';
const CLOUD_URL_STORAGE_KEY = 'newgurukulam_cloud_sync_url';
const CLOUD_KEY_STORAGE_KEY = 'newgurukulam_cloud_sync_key';

const syncState = {
  serverAvailable: false,
  serverChecked: false,
  mode: 'local', // 'server' | 'cloud' | 'static' | 'local'
  eventSource: null,
  pollTimer: null,
  lastAppliedTimestamp: 0,
  lastSyncError: '',
  lastSyncOkAt: 0,
  isSyncing: false
};

const syncChannel = typeof BroadcastChannel !== 'undefined'
  ? new BroadcastChannel('newgurukulam_portal_sync')
  : null;

function ensureDataShape(raw) {
  const base = JSON.parse(JSON.stringify(INITIAL_DATA));
  const data = raw && typeof raw === 'object' ? { ...base, ...raw } : base;
  if (!Array.isArray(data.classes)) data.classes = base.classes;
  data.classes = data.classes.filter(Boolean).map(cls => ({
    ...cls,
    mediums: (Array.isArray(cls.mediums) ? cls.mediums : []).filter(Boolean).map(med => ({
      ...med,
      subjects: (Array.isArray(med.subjects) ? med.subjects : []).filter(Boolean).map(sbj => ({
        ...sbj,
        chapters: (Array.isArray(sbj.chapters) ? sbj.chapters : []).filter(Boolean).map(ch => {
          const res = ch.resources && typeof ch.resources === 'object' ? { ...ch.resources } : {};
          if (Array.isArray(res.quiz)) {
            res.quiz = res.quiz.filter(Boolean).map(q => ({
              ...q,
              options: Array.isArray(q.options) ? q.options : ['', '', '', '']
            }));
          }
          if (Array.isArray(res.datatable)) {
            res.datatable = res.datatable.filter(Boolean).map(dt => ({
              ...dt,
              columns: Array.isArray(dt.columns) ? dt.columns : [],
              rows: Array.isArray(dt.rows) ? dt.rows : []
            }));
          }
          return { ...ch, resources: res };
        })
      }))
    }))
  }));
  data.config = { ...base.config, ...(data.config || {}) };
  data.config.uiTexts = { ...base.config.uiTexts, ...((data.config && data.config.uiTexts) || {}) };
  if (!data.config.uiTexts.aboutLocation || data.config.uiTexts.aboutLocation === 'Kerala, India') {
    data.config.uiTexts.aboutLocation = base.config.uiTexts.aboutLocation;
  }
  data.config.locationCoords = { ...base.config.locationCoords, ...(data.config.locationCoords || {}) };
  data.config.stats = { ...base.config.stats, ...(data.config.stats || {}) };
  data.config.welcome = { ...base.config.welcome, ...(data.config.welcome || {}) };
  data.config.socialLinks = { ...base.config.socialLinks, ...(data.config.socialLinks || {}) };
  data.config.googleForm = { ...base.config.googleForm, ...(data.config.googleForm || {}) };
  data.config.googleReviews = {
    ...base.config.googleReviews,
    ...(data.config.googleReviews || {}),
    items: Array.isArray(data.config.googleReviews?.items) ? data.config.googleReviews.items.filter(Boolean) : base.config.googleReviews.items
  };
  if (!data.config.googleReviews.placeUrl || data.config.googleReviews.placeUrl === 'https://www.google.com/maps') {
    data.config.googleReviews.placeUrl = base.config.googleReviews.placeUrl;
  }
  if (!Array.isArray(data.config.banners)) data.config.banners = base.config.banners;
  if (!Array.isArray(data.config.topStudents)) data.config.topStudents = base.config.topStudents;
  if (!Array.isArray(data.config.products3d)) data.config.products3d = base.config.products3d;
  if (!Array.isArray(data.config.whyChooseUs)) data.config.whyChooseUs = base.config.whyChooseUs;
  if (!Array.isArray(data.config.ourSpecialities)) data.config.ourSpecialities = base.config.ourSpecialities;
  if (!Array.isArray(data.config.successStories)) data.config.successStories = base.config.successStories;
  if (!Array.isArray(data.config.socialVideos)) data.config.socialVideos = base.config.socialVideos;
  const rawLayout = (data.config.layout && typeof data.config.layout === 'object') ? data.config.layout : {};
  data.config.layout = {
    homeSectionOrder: normalizeOrderArray(rawLayout.homeSectionOrder, DEFAULT_LAYOUT_CONFIG.homeSectionOrder),
    heroColumnOrder: normalizeOrderArray(rawLayout.heroColumnOrder, DEFAULT_LAYOUT_CONFIG.heroColumnOrder),
    heroTextPartsOrder: normalizeOrderArray(rawLayout.heroTextPartsOrder, DEFAULT_LAYOUT_CONFIG.heroTextPartsOrder),
    welcomePartsOrder: normalizeOrderArray(rawLayout.welcomePartsOrder, DEFAULT_LAYOUT_CONFIG.welcomePartsOrder),
    welcomeContentPartsOrder: normalizeOrderArray(rawLayout.welcomeContentPartsOrder, DEFAULT_LAYOUT_CONFIG.welcomeContentPartsOrder),
    product3dPartsOrder: normalizeOrderArray(rawLayout.product3dPartsOrder, DEFAULT_LAYOUT_CONFIG.product3dPartsOrder),
    extrasPartsOrder: normalizeOrderArray(rawLayout.extrasPartsOrder, DEFAULT_LAYOUT_CONFIG.extrasPartsOrder),
    aboutPartsOrder: normalizeOrderArray(rawLayout.aboutPartsOrder, DEFAULT_LAYOUT_CONFIG.aboutPartsOrder),
    statsOrder: normalizeOrderArray(rawLayout.statsOrder, DEFAULT_LAYOUT_CONFIG.statsOrder),
    footerColOrder: normalizeOrderArray(rawLayout.footerColOrder, DEFAULT_LAYOUT_CONFIG.footerColOrder),
    chapterTabOrder: normalizeOrderArray(rawLayout.chapterTabOrder, DEFAULT_LAYOUT_CONFIG.chapterTabOrder),
    globalBottomOrder: normalizeOrderArray(rawLayout.globalBottomOrder, DEFAULT_LAYOUT_CONFIG.globalBottomOrder)
  };
  if (data.config.homeHoloImage === undefined) data.config.homeHoloImage = "";
  if (data.config.homeVideoDark === undefined) data.config.homeVideoDark = "";
  if (data.config.homeVideoLight === undefined) data.config.homeVideoLight = "";
  if (data.config.welcomePoster === undefined) data.config.welcomePoster = "";
  if (data.config.cloudSyncUrl === undefined) data.config.cloudSyncUrl = "";
  if (data.config.cloudSyncKey === undefined) data.config.cloudSyncKey = "";
  if (data.config.heroTickerText === undefined) data.config.heroTickerText = base.config.heroTickerText;
  if (data.config.updatesTickerText === undefined) data.config.updatesTickerText = base.config.updatesTickerText;
  if (typeof data.updatedAt !== 'number') data.updatedAt = 0;
  return data;
}

function getCloudSyncConfig() {
  const url = (appState.data?.config?.cloudSyncUrl || localStorage.getItem(CLOUD_URL_STORAGE_KEY) || '').trim();
  const key = (appState.data?.config?.cloudSyncKey || localStorage.getItem(CLOUD_KEY_STORAGE_KEY) || '').trim();
  return { url, key };
}

function buildCloudSyncHeaders(key, isWrite = false) {
  const headers = {};
  if (isWrite) headers['Content-Type'] = 'application/json';
  if (key) {
    if (key.startsWith('Bearer ') || key.startsWith('Basic ')) {
      headers['Authorization'] = key;
    } else {
      headers['X-Master-Key'] = key;
      headers['X-Access-Key'] = key;
    }
  }
  return headers;
}

function isFirebaseRtdbUrl(rawUrl) {
  const u = String(rawUrl || '').toLowerCase();
  return u.includes('firebaseio.com') || u.includes('firebasedatabase.app');
}

function resolveFirebaseTimestampUrl(rawUrl) {
  const readUrl = resolveCloudReadUrl(rawUrl);
  if (!readUrl || !isFirebaseRtdbUrl(readUrl)) return '';
  const [basePart, queryPart] = readUrl.split('?');
  const tsBase = basePart.replace(/\.json$/i, '') + '/updatedAt.json';
  return queryPart ? `${tsBase}?${queryPart}` : tsBase;
}

function resolveCloudReadUrl(rawUrl) {
  let u = String(rawUrl || '').trim();
  if (!u) return '';
  if (u.includes('firebaseio.com') || u.includes('firebasedatabase.app')) {
    if (!u.endsWith('.json') && !u.includes('.json?')) {
      u = u.replace(/\/$/, '') + '/portal.json';
    }
  }
  if (u.includes('api.jsonbin.io/v3/b/') && !u.includes('/latest')) {
    u = u.replace(/\/$/, '') + '/latest';
  }
  return u;
}

function resolveCloudWriteUrl(rawUrl) {
  let u = String(rawUrl || '').trim();
  if (!u) return '';
  if (u.includes('firebaseio.com') || u.includes('firebasedatabase.app')) {
    if (!u.endsWith('.json') && !u.includes('.json?')) {
      u = u.replace(/\/$/, '') + '/portal.json';
    }
  }
  if (u.includes('api.jsonbin.io/v3/b/')) {
    u = u.replace(/\/latest\/?$/, '');
  }
  return u;
}

function extractRemotePayload(json) {
  if (!json || typeof json !== 'object') return null;
  if (json.record && typeof json.record === 'object') return json.record; // JSONBin v3
  if (json.data && typeof json.data === 'object' && Array.isArray(json.data.classes)) return json.data;
  if (Array.isArray(json.classes)) return json;
  return null;
}

function updateSyncStatusBadge() {
  const btn = document.getElementById('sync-status-btn');
  const label = document.getElementById('sync-status-label');
  if (!btn || !label) return;

  const { url: cloudUrl } = getCloudSyncConfig();
  if (syncState.serverAvailable) {
    syncState.mode = 'server';
    label.textContent = 'Live Sync (Server)';
    btn.className = 'bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 rounded text-xs transition flex items-center gap-1 cursor-pointer';
  } else if (cloudUrl) {
    syncState.mode = 'cloud';
    if (syncState.lastSyncError) {
      label.textContent = 'Cloud Sync Error';
      btn.className = 'bg-rose-700 hover:bg-rose-800 text-white px-2.5 py-1 rounded text-xs transition flex items-center gap-1 cursor-pointer';
      btn.title = syncState.lastSyncError;
    } else {
      label.textContent = 'Live Sync (Cloud)';
      btn.className = 'bg-emerald-700 hover:bg-emerald-800 text-white px-2.5 py-1 rounded text-xs transition flex items-center gap-1 cursor-pointer';
      btn.title = 'Connected to Cloud Sync database';
    }
  } else {
    syncState.mode = 'local';
    label.textContent = 'Local Only (Sync Off)';
    btn.className = 'bg-amber-700 hover:bg-amber-800 text-white px-2.5 py-1 rounded text-xs transition flex items-center gap-1 cursor-pointer';
    btn.title = 'Changes are only saved on this browser until you connect a Cloud Database or publish portal-data.json';
  }
}

function applySharedData(rawData, { fromRemote = false } = {}) {
  const normalized = ensureDataShape(rawData);
  const { url: localCloudUrl, key: localCloudKey } = getCloudSyncConfig();
  if (!normalized.config.cloudSyncUrl && localCloudUrl) normalized.config.cloudSyncUrl = localCloudUrl;
  if (!normalized.config.cloudSyncKey && localCloudKey) normalized.config.cloudSyncKey = localCloudKey;

  const prevPoster = appState.data?.config?.welcomePoster || '';
  appState.data = normalized;
  syncState.lastAppliedTimestamp = normalized.updatedAt || Date.now();

  try {
    localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(appState.data));
    if (normalized.config.welcomePoster) {
      localStorage.setItem(POSTER_STORAGE_KEY, normalized.config.welcomePoster);
    } else if (fromRemote) {
      localStorage.removeItem(POSTER_STORAGE_KEY);
    }
  } catch (e) {}

  updateGlobalBranding();
  updateHoloAdminControls();
  updatePopupAdminStatus();
  updateSyncStatusBadge();

  const newPoster = normalized.config.welcomePoster || '';
  if (fromRemote && newPoster !== prevPoster) {
    if (newPoster) showWelcomeModal(newPoster);
    else closeWelcomePopup();
  }

  const actionModalOpen = !document.getElementById('action-modal')?.classList.contains('hidden');
  const activeTag = document.activeElement?.tagName;
  const userTypingInContent = (activeTag === 'INPUT' || activeTag === 'TEXTAREA') && document.getElementById('app-content')?.contains(document.activeElement);

  if (!actionModalOpen && !userTypingInContent) {
    const scrollY = window.scrollY;
    renderBreadcrumb();
    renderView();
    if (appState.currentView === 'home') {
      requestAnimationFrame(() => window.scrollTo(0, scrollY));
    }
  } else {
    syncHomeBackgroundVideo();
  }
}

async function fetchSharedData({ force = false } = {}) {
  if (syncState.isSyncing) return;
  syncState.isSyncing = true;
  try {
    let remotePayload = null;
    let staticFallbackPayload = null;
    let { url: cloudUrl, key: cloudKey } = getCloudSyncConfig();
    const hasLocalSaved = Boolean(localStorage.getItem(PORTAL_STORAGE_KEY));

    // 1. If no Cloud Sync URL yet on a web host, check static ./portal-data.json first to discover cloudSyncUrl
    if (!cloudUrl && window.location.protocol !== 'file:') {
      try {
        const resp = await fetch(`./portal-data.json?t=${Date.now()}`, { cache: 'no-store' });
        if (resp.ok) {
          const json = await resp.json();
          const parsed = extractRemotePayload(json);
          if (parsed) {
            const staticCloudUrl = (parsed.config?.cloudSyncUrl || '').trim();
            const staticCloudKey = (parsed.config?.cloudSyncKey || '').trim();
            if (staticCloudUrl) {
              cloudUrl = staticCloudUrl;
              cloudKey = staticCloudKey || cloudKey;
              appState.data.config.cloudSyncUrl = staticCloudUrl;
              if (staticCloudKey) appState.data.config.cloudSyncKey = staticCloudKey;
              try {
                localStorage.setItem(CLOUD_URL_STORAGE_KEY, staticCloudUrl);
                if (staticCloudKey) localStorage.setItem(CLOUD_KEY_STORAGE_KEY, staticCloudKey);
              } catch (e) {}
            }
            if (parsed.updatedAt > 0 || (!hasLocalSaved && syncState.lastAppliedTimestamp === 0)) {
              staticFallbackPayload = parsed;
            }
          }
        }
      } catch (err) {}
    }

    // 2. Try Cloud Sync endpoint if configured
    if (cloudUrl) {
      try {
        let shouldFetchFull = true;
        const localTs = typeof appState.data?.updatedAt === 'number' ? appState.data.updatedAt : 0;
        if (!force && localTs > 0 && isFirebaseRtdbUrl(cloudUrl)) {
          const tsUrl = resolveFirebaseTimestampUrl(cloudUrl);
          if (tsUrl) {
            try {
              const tsSep = tsUrl.includes('?') ? '&' : '?';
              const tsResp = await fetch(`${tsUrl}${tsSep}t=${Date.now()}`, {
                headers: buildCloudSyncHeaders(cloudKey, false),
                cache: 'no-store'
              });
              if (tsResp.ok) {
                const remoteTsVal = await tsResp.json();
                if (typeof remoteTsVal === 'number' && remoteTsVal === localTs) {
                  shouldFetchFull = false;
                  syncState.mode = 'cloud';
                  syncState.lastSyncError = '';
                  syncState.lastSyncOkAt = Date.now();
                }
              }
            } catch (e) {}
          }
        }

        if (shouldFetchFull) {
          const readUrl = resolveCloudReadUrl(cloudUrl);
          const sep = readUrl.includes('?') ? '&' : '?';
          const resp = await fetch(`${readUrl}${sep}t=${Date.now()}`, {
            headers: buildCloudSyncHeaders(cloudKey, false),
            cache: 'no-store'
          });
          if (resp.ok) {
            const json = await resp.json();
            const parsedCloud = extractRemotePayload(json);
            if (parsedCloud) remotePayload = parsedCloud;
            syncState.mode = 'cloud';
            syncState.lastSyncError = '';
            syncState.lastSyncOkAt = Date.now();
          } else {
            syncState.lastSyncError = `Cloud read failed (HTTP ${resp.status})`;
          }
        }
      } catch (err) {
        console.warn('Cloud sync fetch failed:', err);
        syncState.lastSyncError = err.message || 'Cloud read network/CORS error';
      }
    }

    // 3. Probe built-in server API (/api/portal-data) once, or poll if server is confirmed
    if (!remotePayload && window.location.protocol !== 'file:' && (!syncState.serverChecked || syncState.serverAvailable)) {
      syncState.serverChecked = true;
      try {
        const resp = await fetch(`/api/portal-data?t=${Date.now()}`, { cache: 'no-store' });
        if (resp.headers.get('X-Gurukulam-Server') === '1') {
          syncState.serverAvailable = true;
        }
        if (resp.ok) {
          const json = await resp.json();
          if (json && json.server === true) syncState.serverAvailable = true;
          remotePayload = extractRemotePayload(json);
        }
      } catch (err) {}
    }

    // 4. Fallback to static published portal-data.json when no cloud/server payload was loaded
    if (!remotePayload && staticFallbackPayload) {
      remotePayload = staticFallbackPayload;
    }

    if (syncState.serverAvailable && !syncState.eventSource && typeof EventSource !== 'undefined') {
      startServerSseListener();
    }

    updateSyncStatusBadge();

    if (remotePayload) {
      const remoteTs = typeof remotePayload.updatedAt === 'number' ? remotePayload.updatedAt : 0;
      const localTs = typeof appState.data?.updatedAt === 'number' ? appState.data.updatedAt : 0;
      const isInitialLoad = !hasLocalSaved && syncState.lastAppliedTimestamp === 0;
      const shouldApply = isInitialLoad || (force
        ? (remoteTs > 0 && remoteTs !== localTs)
        : (remoteTs > localTs || (!appState.isAdmin && remoteTs > 0 && remoteTs !== localTs)));

      if (shouldApply) {
        applySharedData(remotePayload, { fromRemote: true });
      }
    }
  } finally {
    syncState.isSyncing = false;
  }
}

async function pushSharedData(data) {
  const payload = JSON.stringify(data);

  // Broadcast across tabs in same browser
  if (syncChannel) {
    try {
      syncChannel.postMessage({ type: 'data-update', updatedAt: data.updatedAt, data });
    } catch (e) {}
  }

  // Push to built-in server API if available
  if (window.location.protocol !== 'file:' && (!syncState.serverChecked || syncState.serverAvailable)) {
    try {
      const resp = await fetch('/api/portal-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: payload
      });
      if (resp.headers.get('X-Gurukulam-Server') === '1') {
        syncState.serverAvailable = true;
      }
      if (resp.status === 401) {
        syncState.lastSyncError = 'Admin session expired. Please log in again.';
        appState.isAdmin = false;
        updateAdminUI();
        renderView();
      } else if (resp.ok) {
        syncState.lastSyncError = '';
      }
    } catch (e) {}
  }

  // Push to configured Cloud Sync endpoint
  const { url: cloudUrl, key: cloudKey } = getCloudSyncConfig();
  if (cloudUrl) {
    try {
      const writeUrl = resolveCloudWriteUrl(cloudUrl);
      let resp = await fetch(writeUrl, {
        method: 'PUT',
        headers: buildCloudSyncHeaders(cloudKey, true),
        body: payload
      });
      if (!resp.ok) {
        resp = await fetch(writeUrl, {
          method: 'POST',
          headers: buildCloudSyncHeaders(cloudKey, true),
          body: payload
        });
      }
      if (resp.ok) {
        syncState.lastSyncError = '';
        syncState.lastSyncOkAt = Date.now();
      } else {
        const errText = await resp.text().catch(() => '');
        syncState.lastSyncError = `Cloud save failed (HTTP ${resp.status})${errText ? ': ' + errText.slice(0, 120) : ''}`;
        console.warn(syncState.lastSyncError);
      }
    } catch (err) {
      syncState.lastSyncError = err.message || 'Cloud save network/CORS error';
      console.warn('Cloud sync push failed:', err);
    }
  }

  updateSyncStatusBadge();
  return !syncState.lastSyncError;
}

async function tryUploadFileToServer(file) {
  if (!file || window.location.protocol === 'file:') return null;
  if (!syncState.serverAvailable) {
    try {
      const probe = await fetch(`/api/portal-data?t=${Date.now()}`, { cache: 'no-store' });
      if (probe.headers.get('X-Gurukulam-Server') === '1') syncState.serverAvailable = true;
    } catch (e) {}
  }
  if (!syncState.serverAvailable) return null;
  try {
    const resp = await fetch('/api/upload', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': file.type || 'application/octet-stream',
        'X-Filename': encodeURIComponent(file.name || 'file')
      },
      body: file
    });
    if (resp.status === 401) {
      alert('Admin session expired. Please log in again to upload files.');
      appState.isAdmin = false;
      updateAdminUI();
      renderView();
      return null;
    }
    if (!resp.ok) return null;
    const json = await resp.json();
    return json && json.url ? json.url : null;
  } catch (e) {
    return null;
  }
}

function startServerSseListener() {
  if (syncState.eventSource || window.location.protocol === 'file:' || typeof EventSource === 'undefined') return;
  try {
    const es = new EventSource('/api/events');
    es.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg && msg.type === 'portal-update') {
          fetchSharedData({ force: true });
        }
      } catch (e) {}
    };
    es.onerror = () => {
      es.close();
      syncState.eventSource = null;
    };
    syncState.eventSource = es;
  } catch (e) {}
}

function initSharedStateSync() {
  fetchSharedData({ force: true });

  // Cross-tab BroadcastChannel sync
  if (syncChannel) {
    syncChannel.onmessage = (evt) => {
      const msg = evt.data;
      if (msg && msg.type === 'data-update' && msg.data) {
        if ((msg.updatedAt || 0) !== (appState.data?.updatedAt || 0)) {
          applySharedData(msg.data, { fromRemote: true });
        }
      }
    };
  }

  // Cross-tab localStorage fallback event
  window.addEventListener('storage', (e) => {
    if (e.key === PORTAL_STORAGE_KEY && e.newValue) {
      try {
        const parsed = JSON.parse(e.newValue);
        if ((parsed.updatedAt || 0) !== (appState.data?.updatedAt || 0)) {
          applySharedData(parsed, { fromRemote: true });
        }
      } catch (err) {}
    }
  });

  // Periodic polling for Cloud Sync / server updates across devices
  if (syncState.pollTimer) clearInterval(syncState.pollTimer);
  syncState.pollTimer = setInterval(() => {
    if (document.visibilityState === 'visible') {
      const { url } = getCloudSyncConfig();
      if (url || syncState.serverAvailable) {
        fetchSharedData({ force: false });
      }
    }
  }, 5000);

  window.addEventListener('focus', () => fetchSharedData({ force: false }));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') fetchSharedData({ force: false });
  });
}

function exportPortalDataJson() {
  const payload = JSON.stringify(appState.data, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'portal-data.json';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    URL.revokeObjectURL(a.href);
    a.remove();
  }, 100);
}

async function pushCurrentDataToCloud() {
  const urlInput = document.getElementById('f-cloud-sync-url');
  const keyInput = document.getElementById('f-cloud-sync-key');
  if (urlInput) {
    const nextUrl = urlInput.value.trim();
    const nextKey = (keyInput?.value || '').trim();
    appState.data.config.cloudSyncUrl = nextUrl;
    appState.data.config.cloudSyncKey = nextKey;
    if (nextUrl) localStorage.setItem(CLOUD_URL_STORAGE_KEY, nextUrl);
    else localStorage.removeItem(CLOUD_URL_STORAGE_KEY);
    if (nextKey) localStorage.setItem(CLOUD_KEY_STORAGE_KEY, nextKey);
    else localStorage.removeItem(CLOUD_KEY_STORAGE_KEY);
  }
  const { url } = getCloudSyncConfig();
  if (!url && !syncState.serverAvailable) {
    alert('Enter a Cloud Sync JSON URL first (e.g. Firebase Realtime Database .json URL), or download portal-data.json to commit to GitHub.');
    return;
  }
  appState.data = ensureDataShape(appState.data);
  appState.data.updatedAt = Date.now();
  try { localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(appState.data)); } catch (e) {}
  const ok = await pushSharedData(appState.data);
  const feedbackEl = document.getElementById('sync-modal-feedback');
  if (feedbackEl) {
    if (ok) {
      feedbackEl.className = 'p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-300 font-semibold';
      feedbackEl.textContent = 'Pushed successfully! All users on other devices connected to this endpoint will receive the update.';
    } else {
      feedbackEl.className = 'p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300 font-semibold';
      feedbackEl.textContent = syncState.lastSyncError || 'Push failed. Check your database URL, API key, or CORS/permission rules.';
    }
    feedbackEl.classList.remove('hidden');
  }
}

function copyShareableSyncLink() {
  const shareUrl = window.location.origin + window.location.pathname;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(shareUrl).then(() => {
      alert('Portal link copied to clipboard!');
    }).catch(() => prompt('Copy this portal link:', shareUrl));
  } else {
    prompt('Copy this portal link:', shareUrl);
  }
}

function loadState() {
  const saved = localStorage.getItem(PORTAL_STORAGE_KEY);
  if (saved) {
    try { appState.data = ensureDataShape(JSON.parse(saved)); } catch (e) { console.error(e); appState.data = ensureDataShape(INITIAL_DATA); }
  } else {
    appState.data = ensureDataShape(INITIAL_DATA);
  }

  // Migrate legacy standalone welcome poster into unified config
  const legacyPoster = localStorage.getItem(POSTER_STORAGE_KEY);
  if (legacyPoster && !appState.data.config.welcomePoster) {
    appState.data.config.welcomePoster = legacyPoster;
  }

  const { url: cloudUrl, key: cloudKey } = getCloudSyncConfig();
  if (cloudUrl) appState.data.config.cloudSyncUrl = cloudUrl;
  if (cloudKey) appState.data.config.cloudSyncKey = cloudKey;

  localStorage.removeItem('newgurukulam_admin');
  if (window.location.protocol === 'file:' && sessionStorage.getItem('newgurukulam_admin') === 'true') {
    appState.isAdmin = true;
  }
  const savedTheme = localStorage.getItem('newgurukulam_theme');
  appState.theme = (savedTheme === 'dark' || savedTheme === 'light') ? savedTheme : getDeviceTheme();
  applyTheme(true);
  applyCursorMode();
  updateGlobalBranding();
  updateSyncStatusBadge();
}

function saveData() {
  appState.data = ensureDataShape(appState.data);
  appState.data.updatedAt = Date.now();
  try {
    localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(appState.data));
  } catch (e) {
    console.warn('LocalStorage save failed (quota exceeded):', e);
  }
  pushSharedData(appState.data);
}

function resetToDefaults() {
  if (confirm("Reset all classes, subjects, branding, and all customized texts to defaults?")) {
    const cloudUrl = appState.data?.config?.cloudSyncUrl || '';
    const cloudKey = appState.data?.config?.cloudSyncKey || '';
    appState.data = ensureDataShape(INITIAL_DATA);
    appState.data.config.cloudSyncUrl = cloudUrl;
    appState.data.config.cloudSyncKey = cloudKey;
    localStorage.removeItem(POSTER_STORAGE_KEY);
    saveData();
    updateGlobalBranding();
    updateHoloAdminControls();
    updatePopupAdminStatus();
    closeWelcomePopup();
    renderBreadcrumb();
    renderView();
  }
}

function updateGlobalBranding() {
  const brandSpan = document.getElementById('app-brand-title');
  const brand = appState.data.config?.brandName || "New GURUKULAM";
  const sub = appState.data.config?.headerSubtitle || "Learning Portal";
  const namePart = document.getElementById('brand-name-part');
  const subPart = document.getElementById('brand-sub-part');
  if (namePart && subPart) {
    namePart.textContent = brand;
    subPart.textContent = sub ? `– ${sub}` : '';
  } else if (brandSpan) {
    brandSpan.textContent = sub ? `${brand} – ${sub}` : brand;
  }

  const logoImg = document.getElementById('header-logo-img');
  const logoIconWrap = document.getElementById('header-logo-icon-wrap');
  const logoUrl = appState.data.config?.logoUrl;
  if (logoImg && logoIconWrap) {
    if (logoUrl) {
      const info = extractGoogleDriveInfo(logoUrl);
      logoImg.dataset.fallbackStep = '0';
      logoImg.onerror = info.isDrive && info.id ? () => handleDriveImgError(logoImg, info.id) : null;
      logoImg.src = resolveDriveImageUrl(logoUrl);
      logoImg.classList.remove('hidden');
      logoIconWrap.classList.add('hidden');
    } else {
      logoImg.classList.add('hidden');
      logoIconWrap.classList.remove('hidden');
    }
  }
}

// --- BACKGROUND ANIMATION TOGGLE ---
if (appState.bgEnabled === undefined) {
  appState.bgEnabled = localStorage.getItem('newgurukulam_bg') !== 'false';
}

function toggleBackground() {
  appState.bgEnabled = !appState.bgEnabled;
  localStorage.setItem('newgurukulam_bg', appState.bgEnabled);
  applyBackgroundState();
}

function applyBackgroundState() {
  const bgStatus = document.getElementById('bg-status');
  const glCanvas = document.getElementById('galaxy-canvas');
  const dotCanvas = document.getElementById('dot-grid-canvas');

  if (bgStatus) {
    bgStatus.textContent = appState.bgEnabled ? 'ON' : 'OFF';
    bgStatus.className = appState.bgEnabled
      ? 'text-emerald-600 dark:text-emerald-400 font-bold'
      : 'text-red-500 font-bold';
  }

  if (!appState.bgEnabled) {
    if (glCanvas) glCanvas.style.display = 'none';
    if (dotCanvas) dotCanvas.style.display = 'none';
  } else {
    if (glCanvas) glCanvas.style.display = 'block';
    if (dotCanvas) dotCanvas.style.display = 'block';
    if (typeof initBackgroundParticlesCanvas === 'function') {
      initBackgroundParticlesCanvas();
    }
  }
}

// --- THEME MANAGEMENT ---
function toggleTheme() {
  appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('newgurukulam_theme', appState.theme);
  applyTheme();
}

if (window.matchMedia) {
  const systemThemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
  const onSystemThemeChange = (e) => {
    const savedTheme = localStorage.getItem('newgurukulam_theme');
    if (savedTheme !== 'dark' && savedTheme !== 'light') {
      appState.theme = e.matches ? 'dark' : 'light';
      applyTheme();
    }
  };
  if (systemThemeQuery.addEventListener) systemThemeQuery.addEventListener('change', onSystemThemeChange);
  else if (systemThemeQuery.addListener) systemThemeQuery.addListener(onSystemThemeChange);
}

function applyTheme(skipRender = false) {
  const html = document.documentElement;
  const icon = document.getElementById('theme-icon');
  if (appState.theme === 'dark') {
    html.classList.add('dark');
    if (icon) icon.className = "fa-solid fa-sun text-yellow-400";
  } else {
    html.classList.remove('dark');
    if (icon) icon.className = "fa-solid fa-moon text-slate-700";
  }
  if (skipRender) return;
  if (appState.currentView === 'home') {
    renderHomeView(document.getElementById('app-content'));
  } else {
    syncHomeBackgroundVideo();
  }
}

// --- AUTH MANAGEMENT (DECOY + HIDDEN REAL ADMIN LOGIN) ---
const clientAuthGuard = {
  decoyAttempts: 0,
  decoyLockedUntil: 0,
  realAttempts: 0,
  realLockedUntil: 0
};

function openAdminModal() {
  if (appState.isAdmin) {
    logoutAdmin();
    return;
  }
  const modal = document.getElementById('admin-login-modal');
  if (modal) modal.classList.remove('hidden');
  const pwdInput = document.getElementById('admin-password-input');
  if (pwdInput) {
    pwdInput.value = '';
    setTimeout(() => pwdInput.focus(), 40);
  }
}

function closeAdminModal() {
  const modal = document.getElementById('admin-login-modal');
  if (modal) modal.classList.add('hidden');
  const errEl = document.getElementById('admin-login-error');
  if (errEl) errEl.classList.add('hidden');
  const pwdInput = document.getElementById('admin-password-input');
  if (pwdInput) pwdInput.value = '';
}

function openRealAdminModal() {
  if (appState.isAdmin) {
    logoutAdmin();
    return;
  }
  closeAdminModal();
  const modal = document.getElementById('real-admin-login-modal');
  if (modal) modal.classList.remove('hidden');
  const errEl = document.getElementById('real-admin-login-error');
  if (errEl) errEl.classList.add('hidden');
  const pwdInput = document.getElementById('real-admin-password-input');
  if (pwdInput) {
    pwdInput.value = '';
    setTimeout(() => pwdInput.focus(), 40);
  }
}

function closeRealAdminModal() {
  const modal = document.getElementById('real-admin-login-modal');
  if (modal) modal.classList.add('hidden');
  const errEl = document.getElementById('real-admin-login-error');
  if (errEl) errEl.classList.add('hidden');
  const pwdInput = document.getElementById('real-admin-password-input');
  if (pwdInput) pwdInput.value = '';
}

function constantTimeMatchMasked(val, maskedBytes, maskKey) {
  if (typeof val !== 'string' || val.length !== maskedBytes.length) return false;
  let diff = 0;
  for (let i = 0; i < maskedBytes.length; i++) {
    diff |= val.charCodeAt(i) ^ (maskedBytes[i] ^ maskKey);
  }
  return diff === 0;
}

function verifyDecoyTriggerCode(val) {
  return constantTimeMatchMasked(val, [8, 15, 4, 10], 0x3C);
}

function verifyStaticFallbackPasscode(val) {
  return constantTimeMatchMasked(val, [109, 108, 111, 111], 0x5A);
}

function checkDecoySecretCode(val) {
  if (verifyDecoyTriggerCode(String(val || '').trim())) {
    closeAdminModal();
    openRealAdminModal();
  }
}

function handleDecoyAdminLogin(e) {
  e.preventDefault();
  const input = document.getElementById('admin-password-input');
  const errEl = document.getElementById('admin-login-error');
  const val = String(input ? input.value : '').trim();
  if (errEl) errEl.classList.add('hidden');

  if (verifyDecoyTriggerCode(val)) {
    closeAdminModal();
    openRealAdminModal();
    return;
  }

  const now = Date.now();
  if (clientAuthGuard.decoyLockedUntil > now) {
    const secs = Math.ceil((clientAuthGuard.decoyLockedUntil - now) / 1000);
    if (errEl) {
      errEl.textContent = `Too many attempts. Try again in ${secs}s.`;
      errEl.classList.remove('hidden');
    }
    return;
  }

  clientAuthGuard.decoyAttempts += 1;
  if (clientAuthGuard.decoyAttempts >= 5) {
    clientAuthGuard.decoyLockedUntil = now + 60000;
    clientAuthGuard.decoyAttempts = 0;
  }
  if (input) input.value = '';
  if (errEl) {
    errEl.textContent = 'Invalid passcode. Please try again.';
    errEl.classList.remove('hidden');
  }
}

async function checkServerAdminSession() {
  if (window.location.protocol === 'file:') return;
  try {
    const resp = await fetch(`/api/admin/session?t=${Date.now()}`, {
      cache: 'no-store',
      credentials: 'same-origin'
    });
    if (resp.headers.get('X-Gurukulam-Server') === '1' && resp.ok) {
      syncState.serverAvailable = true;
      const json = await resp.json();
      const nextAdmin = Boolean(json && json.authenticated);
      if (appState.isAdmin !== nextAdmin) {
        appState.isAdmin = nextAdmin;
        updateAdminUI();
        renderView();
      }
      return;
    }
  } catch (e) {}
  if (!syncState.serverAvailable && sessionStorage.getItem('newgurukulam_admin') === 'true') {
    appState.isAdmin = true;
    updateAdminUI();
    renderView();
  }
}

async function handleAdminLogin(e) {
  e.preventDefault();
  const input = document.getElementById('real-admin-password-input');
  const errEl = document.getElementById('real-admin-login-error');
  const val = input ? input.value : '';
  if (errEl) errEl.classList.add('hidden');

  const now = Date.now();
  if (clientAuthGuard.realLockedUntil > now) {
    const secs = Math.ceil((clientAuthGuard.realLockedUntil - now) / 1000);
    if (errEl) {
      errEl.textContent = `Too many failed attempts. Please wait ${secs}s.`;
      errEl.classList.remove('hidden');
    }
    return;
  }

  if (window.location.protocol !== 'file:') {
    try {
      const resp = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ passcode: val })
      });
      if (resp.headers.get('X-Gurukulam-Server') === '1') {
        syncState.serverAvailable = true;
        if (resp.ok) {
          clientAuthGuard.realAttempts = 0;
          appState.isAdmin = true;
          sessionStorage.removeItem('newgurukulam_admin');
          closeRealAdminModal();
          updateAdminUI();
          await fetchSharedData({ force: true });
          renderView();
          return;
        }
        const errJson = await resp.json().catch(() => ({}));
        if (errEl) {
          errEl.textContent = errJson.error || 'Invalid passcode. Please try again.';
          errEl.classList.remove('hidden');
        }
        return;
      }
    } catch (err) {}
  }

  // Static-only fallback (when running without server.js, e.g. file:// or GitHub Pages)
  if (verifyStaticFallbackPasscode(val)) {
    clientAuthGuard.realAttempts = 0;
    appState.isAdmin = true;
    sessionStorage.setItem('newgurukulam_admin', 'true');
    closeRealAdminModal();
    updateAdminUI();
    renderView();
  } else {
    clientAuthGuard.realAttempts += 1;
    if (clientAuthGuard.realAttempts >= 5) {
      clientAuthGuard.realLockedUntil = now + 60000;
      clientAuthGuard.realAttempts = 0;
    }
    if (errEl) {
      errEl.textContent = 'Invalid passcode. Please try again.';
      errEl.classList.remove('hidden');
    }
  }
}

async function logoutAdmin() {
  appState.isAdmin = false;
  sessionStorage.removeItem('newgurukulam_admin');
  localStorage.removeItem('newgurukulam_admin');
  if (window.location.protocol !== 'file:') {
    try {
      await fetch('/api/admin/logout', { method: 'POST', credentials: 'same-origin' });
    } catch (e) {}
  }
  updateAdminUI();
  renderView();
}

// --- EXTRAS SECTION: POMODORO TIMER ---
const DEFAULT_POMODORO_DURATIONS = { focus: 25, short: 5, long: 15 };
let pomodoroState = {
  mode: 'focus',
  durations: { ...DEFAULT_POMODORO_DURATIONS },
  remainingSeconds: 25 * 60,
  isRunning: false,
  intervalId: null,
  completedCount: 0,
  soundEnabled: true,
  taskLabel: '',
  isSectionOpen: false,
  floatVisible: false
};

(function loadPomodoroPrefs() {
  try {
    const savedDurations = localStorage.getItem('newgurukulam_pomodoro_durations');
    if (savedDurations) {
      const parsed = JSON.parse(savedDurations);
      pomodoroState.durations = {
        focus: Math.max(1, Math.min(120, parseInt(parsed.focus || 25, 10))),
        short: Math.max(1, Math.min(60, parseInt(parsed.short || 5, 10))),
        long: Math.max(1, Math.min(90, parseInt(parsed.long || 15, 10)))
      };
    }
    const savedCount = parseInt(localStorage.getItem('newgurukulam_pomodoro_count') || '0', 10);
    if (!isNaN(savedCount)) pomodoroState.completedCount = savedCount;
    pomodoroState.remainingSeconds = pomodoroState.durations.focus * 60;
  } catch (e) {}
})();

function savePomodoroPrefs() {
  try {
    localStorage.setItem('newgurukulam_pomodoro_durations', JSON.stringify(pomodoroState.durations));
    localStorage.setItem('newgurukulam_pomodoro_count', String(pomodoroState.completedCount));
  } catch (e) {}
}

function getPomodoroModeMeta(mode) {
  switch (mode) {
    case 'short': return { label: 'Short Break', color: '#10b981', badge: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30' };
    case 'long': return { label: 'Long Break', color: '#047857', badge: 'bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border-emerald-600/30' };
    default: return { label: 'Focus Session', color: '#ef4444', badge: 'bg-red-500/15 text-red-600 dark:text-red-300 border-red-500/30' };
  }
}

function formatMMSS(totalSec) {
  const sec = Math.max(0, Math.floor(totalSec));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function playPomodoroChime() {
  if (!pomodoroState.soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.14);
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + idx * 0.14 + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.14);
      osc.stop(ctx.currentTime + idx * 0.14 + 0.48);
    });
  } catch (e) {}
}

function setPomodoroMode(mode) {
  if (!['focus', 'short', 'long'].includes(mode)) return;
  if (pomodoroState.intervalId) {
    clearInterval(pomodoroState.intervalId);
    pomodoroState.intervalId = null;
  }
  pomodoroState.isRunning = false;
  pomodoroState.mode = mode;
  pomodoroState.remainingSeconds = pomodoroState.durations[mode] * 60;
  updatePomodoroDOM();
}

function togglePomodoroSection(forceOpen = null) {
  pomodoroState.isSectionOpen = forceOpen !== null ? Boolean(forceOpen) : !pomodoroState.isSectionOpen;
  const panel = document.getElementById('extras-pomodoro-panel');
  const btn = document.getElementById('extras-pomodoro-btn');
  const chevron = document.getElementById('extras-pomodoro-chevron');
  const actionLabel = document.getElementById('extras-pomodoro-btn-label');

  if (panel) {
    panel.classList.toggle('hidden', !pomodoroState.isSectionOpen);
  }
  if (chevron) {
    chevron.style.transform = pomodoroState.isSectionOpen ? 'rotate(180deg)' : 'rotate(0deg)';
  }
  if (actionLabel) {
    actionLabel.textContent = pomodoroState.isSectionOpen ? 'Hide Pomodoro' : 'Open Pomodoro';
  }
  if (btn) {
    btn.setAttribute('aria-expanded', pomodoroState.isSectionOpen ? 'true' : 'false');
  }
  initClassCards3D();
  updatePomodoroDOM();
}

function closePomodoroFloat() {
  pomodoroState.floatVisible = false;
  updatePomodoroDOM();
}

function openPomodoroFromFloat() {
  pomodoroState.isSectionOpen = true;
  scrollToSection('extras-section');
  requestAnimationFrame(() => {
    togglePomodoroSection(true);
  });
}

function togglePomodoroTimer() {
  if (pomodoroState.isRunning) {
    clearInterval(pomodoroState.intervalId);
    pomodoroState.intervalId = null;
    pomodoroState.isRunning = false;
    updatePomodoroDOM();
    return;
  }

  pomodoroState.isRunning = true;
  pomodoroState.floatVisible = true;
  pomodoroState.intervalId = setInterval(() => {
    if (pomodoroState.remainingSeconds > 0) {
      pomodoroState.remainingSeconds -= 1;
      updatePomodoroDOM();
    } else {
      completePomodoroPhase();
    }
  }, 1000);
  updatePomodoroDOM();
}

function completePomodoroPhase() {
  clearInterval(pomodoroState.intervalId);
  pomodoroState.intervalId = null;
  pomodoroState.isRunning = false;
  playPomodoroChime();

  if (pomodoroState.mode === 'focus') {
    pomodoroState.completedCount += 1;
    savePomodoroPrefs();
    const nextMode = pomodoroState.completedCount % 4 === 0 ? 'long' : 'short';
    pomodoroState.mode = nextMode;
  } else {
    pomodoroState.mode = 'focus';
  }
  pomodoroState.remainingSeconds = pomodoroState.durations[pomodoroState.mode] * 60;
  updatePomodoroDOM();
}

function resetPomodoroTimer() {
  if (pomodoroState.intervalId) {
    clearInterval(pomodoroState.intervalId);
    pomodoroState.intervalId = null;
  }
  pomodoroState.isRunning = false;
  pomodoroState.remainingSeconds = pomodoroState.durations[pomodoroState.mode] * 60;
  updatePomodoroDOM();
}

function skipPomodoroPhase() {
  if (pomodoroState.intervalId) {
    clearInterval(pomodoroState.intervalId);
    pomodoroState.intervalId = null;
  }
  pomodoroState.isRunning = false;
  pomodoroState.mode = pomodoroState.mode === 'focus' ? 'short' : 'focus';
  pomodoroState.remainingSeconds = pomodoroState.durations[pomodoroState.mode] * 60;
  updatePomodoroDOM();
}

function updatePomodoroDuration(mode, value) {
  const mins = Math.max(1, Math.min(120, parseInt(value || 1, 10)));
  pomodoroState.durations[mode] = mins;
  savePomodoroPrefs();
  if (pomodoroState.mode === mode && !pomodoroState.isRunning) {
    pomodoroState.remainingSeconds = mins * 60;
  }
  updatePomodoroDOM();
}

function applyPomodoroPreset(focusMins, shortMins, longMins) {
  pomodoroState.durations = { focus: focusMins, short: shortMins, long: longMins };
  savePomodoroPrefs();
  if (!pomodoroState.isRunning) {
    pomodoroState.remainingSeconds = pomodoroState.durations[pomodoroState.mode] * 60;
  }
  const fIn = document.getElementById('pomo-input-focus');
  const sIn = document.getElementById('pomo-input-short');
  const lIn = document.getElementById('pomo-input-long');
  if (fIn) fIn.value = focusMins;
  if (sIn) sIn.value = shortMins;
  if (lIn) lIn.value = longMins;
  updatePomodoroDOM();
}

function togglePomodoroSound() {
  pomodoroState.soundEnabled = !pomodoroState.soundEnabled;
  updatePomodoroDOM();
}

function resetPomodoroCount() {
  pomodoroState.completedCount = 0;
  savePomodoroPrefs();
  updatePomodoroDOM();
}

function updatePomodoroDOM() {
  const timeEl = document.getElementById('pomodoro-time-display');
  const modeBadge = document.getElementById('pomodoro-mode-badge');
  const ringEl = document.getElementById('pomodoro-ring-progress');
  const toggleBtn = document.getElementById('pomodoro-toggle-btn');
  const countEl = document.getElementById('pomodoro-completed-count');
  const soundBtn = document.getElementById('pomodoro-sound-btn');

  const meta = getPomodoroModeMeta(pomodoroState.mode);
  const formatted = formatMMSS(pomodoroState.remainingSeconds);

  if (pomodoroState.isRunning) {
    document.title = `${formatted} • ${meta.label} — ${appState.data.config?.brandName || 'New GURUKULAM'}`;
  } else {
    const brand = appState.data.config?.brandName || 'New GURUKULAM';
    const sub = appState.data.config?.headerSubtitle || 'Learning Portal';
    document.title = sub ? `${brand} – ${sub}` : brand;
  }

  if (timeEl) timeEl.textContent = formatted;
  if (modeBadge) {
    modeBadge.textContent = meta.label;
    modeBadge.className = `inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${meta.badge}`;
  }

  if (ringEl) {
    const total = Math.max(1, pomodoroState.durations[pomodoroState.mode] * 60);
    const radius = 104;
    const circumference = 2 * Math.PI * radius;
    const progress = Math.max(0, Math.min(1, pomodoroState.remainingSeconds / total));
    ringEl.style.strokeDasharray = `${circumference}`;
    ringEl.style.strokeDashoffset = `${circumference * (1 - progress)}`;
    ringEl.style.stroke = meta.color;
  }

  if (toggleBtn) {
    toggleBtn.innerHTML = pomodoroState.isRunning
      ? `<i class="fa-solid fa-pause"></i> <span>Pause</span>`
      : `<i class="fa-solid fa-play"></i> <span>Start</span>`;
  }

  if (countEl) countEl.textContent = String(pomodoroState.completedCount);

  if (soundBtn) {
    soundBtn.innerHTML = pomodoroState.soundEnabled
      ? `<i class="fa-solid fa-volume-high text-emerald-500"></i> <span>Sound On</span>`
      : `<i class="fa-solid fa-volume-xmark text-slate-400"></i> <span>Muted</span>`;
  }

  document.querySelectorAll('[data-pomo-tab]').forEach(btn => {
    const active = btn.dataset.pomoTab === pomodoroState.mode;
    btn.className = `px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
      active
        ? 'bg-brand-600 text-white shadow-md'
        : 'bg-slate-100 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
    }`;
  });

  // Update Extras launch button status badge
  const btnStatusEl = document.getElementById('extras-pomodoro-status');
  if (btnStatusEl) {
    btnStatusEl.textContent = pomodoroState.isRunning
      ? `${formatted} • Running`
      : (pomodoroState.isSectionOpen ? `${formatted} • Active` : 'Click to launch');
  }

    // Update small floating Pomodoro widget
  const floatEl = document.getElementById('pomodoro-floating-widget');
  if (floatEl) {
    floatEl.classList.toggle('hidden', !pomodoroState.floatVisible);
    const floatTime = document.getElementById('pomo-float-time');
    const floatMode = document.getElementById('pomo-float-mode');
    const floatDot = document.getElementById('pomo-float-dot');
    const floatToggleBtn = document.getElementById('pomo-float-toggle-btn');

    if (floatTime) floatTime.textContent = formatted;
    if (floatMode) floatMode.textContent = meta.label;
    if (floatDot) {
      floatDot.style.backgroundColor = meta.color;
      floatDot.classList.toggle('animate-pulse', pomodoroState.isRunning);
    }
    if (floatToggleBtn) {
      floatToggleBtn.innerHTML = pomodoroState.isRunning
        ? '<i class="fa-solid fa-pause"></i>'
        : '<i class="fa-solid fa-play"></i>';
      floatToggleBtn.title = pomodoroState.isRunning ? 'Pause Timer' : 'Resume Timer';
    }
  }
}

// --- EXTRAS SECTION: EISENHOWER MATRIX ---
const EISENHOWER_STORAGE_KEY = 'newgurukulam_eisenhower_tasks';
const EISENHOWER_QUADRANTS = [
  {
    id: 'q1',
    title: 'Do First',
    tag: 'Urgent & Important',
    desc: 'Deadlines, exams, and immediate priorities',
    icon: 'fa-fire',
    accentText: 'text-rose-600 dark:text-rose-400',
    accentBg: 'bg-rose-500/10 border-rose-500/25',
    dot: 'bg-rose-500'
  },
  {
    id: 'q2',
    title: 'Schedule',
    tag: 'Not Urgent & Important',
    desc: 'Deep study, concept mastery, and planning',
    icon: 'fa-calendar-check',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    accentBg: 'bg-emerald-500/10 border-emerald-500/25',
    dot: 'bg-emerald-500'
  },
  {
    id: 'q3',
    title: 'Delegate / Quick',
    tag: 'Urgent & Not Important',
    desc: 'Routine tasks, quick replies, minor errands',
    icon: 'fa-bolt',
    accentText: 'text-amber-600 dark:text-amber-400',
    accentBg: 'bg-amber-500/10 border-amber-500/25',
    dot: 'bg-amber-500'
  },
  {
    id: 'q4',
    title: 'Eliminate',
    tag: 'Not Urgent & Not Important',
    desc: 'Distractions to skip or defer',
    icon: 'fa-ban',
    accentText: 'text-slate-600 dark:text-slate-400',
    accentBg: 'bg-slate-500/10 border-slate-500/25',
    dot: 'bg-slate-400'
  }
];

const DEFAULT_EISENHOWER_TASKS = [
  { id: 'em-1', text: 'Revise Physics Optics mirror formulas', quadrant: 'q1', done: false },
  { id: 'em-2', text: 'Practice 20 flashcards & mind map review', quadrant: 'q2', done: false },
  { id: 'em-3', text: 'Organize chapter PDF notes', quadrant: 'q3', done: false },
  { id: 'em-4', text: 'Limit social media during study blocks', quadrant: 'q4', done: false }
];

let eisenhowerState = {
  isSectionOpen: false,
  selectedQuadrant: 'q1',
  tasks: []
};

(function loadEisenhowerTasks() {
  try {
    const raw = localStorage.getItem(EISENHOWER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        eisenhowerState.tasks = parsed.filter(t => t && t.text);
        return;
      }
    }
  } catch (e) {}
  eisenhowerState.tasks = DEFAULT_EISENHOWER_TASKS.map(t => ({ ...t }));
})();

function saveEisenhowerTasks() {
  try {
    localStorage.setItem(EISENHOWER_STORAGE_KEY, JSON.stringify(eisenhowerState.tasks));
  } catch (e) {}
}

function getEisenhowerPendingCount() {
  return eisenhowerState.tasks.filter(t => !t.done).length;
}

function toggleEisenhowerSection(forceOpen = null) {
  eisenhowerState.isSectionOpen = forceOpen !== null ? Boolean(forceOpen) : !eisenhowerState.isSectionOpen;
  const panel = document.getElementById('extras-eisenhower-panel');
  const btn = document.getElementById('extras-eisenhower-btn');
  const chevron = document.getElementById('extras-eisenhower-chevron');
  const actionLabel = document.getElementById('extras-eisenhower-btn-label');

  if (panel) panel.classList.toggle('hidden', !eisenhowerState.isSectionOpen);
  if (chevron) chevron.style.transform = eisenhowerState.isSectionOpen ? 'rotate(180deg)' : 'rotate(0deg)';
  if (actionLabel) actionLabel.textContent = eisenhowerState.isSectionOpen ? 'Hide Matrix' : 'Open Matrix';
  if (btn) btn.setAttribute('aria-expanded', eisenhowerState.isSectionOpen ? 'true' : 'false');
  updateEisenhowerDOM();
  initClassCards3D();
}

function addEisenhowerTask(e) {
  if (e) e.preventDefault();
  const input = document.getElementById('eisenhower-task-input');
  const quadSel = document.getElementById('eisenhower-quadrant-select');
  const text = (input?.value || '').trim();
  const quadrant = quadSel?.value || eisenhowerState.selectedQuadrant || 'q1';
  if (!text) return;

  eisenhowerState.selectedQuadrant = quadrant;
  eisenhowerState.tasks.unshift({
    id: 'em-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
    text,
    quadrant,
    done: false
  });
  saveEisenhowerTasks();
  if (input) input.value = '';
  updateEisenhowerDOM();
}

function toggleEisenhowerTaskDone(id) {
  const task = eisenhowerState.tasks.find(t => t.id === id);
  if (!task) return;
  task.done = !task.done;
  saveEisenhowerTasks();
  updateEisenhowerDOM();
}

function moveEisenhowerTask(id, nextQuad) {
  const task = eisenhowerState.tasks.find(t => t.id === id);
  if (!task || !EISENHOWER_QUADRANTS.some(q => q.id === nextQuad)) return;
  task.quadrant = nextQuad;
  saveEisenhowerTasks();
  updateEisenhowerDOM();
}

function deleteEisenhowerTask(id) {
  eisenhowerState.tasks = eisenhowerState.tasks.filter(t => t.id !== id);
  saveEisenhowerTasks();
  updateEisenhowerDOM();
}

function clearCompletedEisenhowerTasks() {
  eisenhowerState.tasks = eisenhowerState.tasks.filter(t => !t.done);
  saveEisenhowerTasks();
  updateEisenhowerDOM();
}

function resetEisenhowerSampleTasks() {
  eisenhowerState.tasks = DEFAULT_EISENHOWER_TASKS.map(t => ({ ...t, id: 'em-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6) }));
  saveEisenhowerTasks();
  updateEisenhowerDOM();
}

function sendEisenhowerTaskToPomodoro(id) {
  const task = eisenhowerState.tasks.find(t => t.id === id);
  if (!task) return;
  pomodoroState.taskLabel = task.text;
  togglePomodoroSection(true);
  const taskInput = document.querySelector('#extras-pomodoro-panel input[type="text"]');
  if (taskInput) taskInput.value = task.text;
  document.getElementById('extras-pomodoro-panel')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function buildEisenhowerMatrixGridHtml() {
  return EISENHOWER_QUADRANTS.map(q => {
    const qTasks = eisenhowerState.tasks.filter(t => t.quadrant === q.id);
    const pendingInQ = qTasks.filter(t => !t.done).length;
    return `
      <div class="rounded-2xl p-4 sm:p-5 bg-slate-50/90 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-700/80 flex flex-col justify-between space-y-3">
        <div class="flex items-start justify-between gap-2 pb-2 border-b border-slate-200/70 dark:border-slate-700/70">
          <div class="min-w-0">
            <div class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${q.accentBg} ${q.accentText} mb-1">
              <i class="fa-solid ${q.icon} text-[10px]"></i> ${q.tag}
            </div>
            <h3 class="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">${q.title}</h3>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">${q.desc}</p>
          </div>
          <span class="px-2 py-0.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
            ${pendingInQ}/${qTasks.length}
          </span>
        </div>

        <div class="space-y-2 flex-grow min-h-[110px]">
          ${qTasks.length === 0 ? `
            <div class="h-full min-h-[96px] rounded-xl border border-dashed border-slate-200 dark:border-slate-700/80 flex items-center justify-center text-[11px] text-slate-400 p-3 text-center">
              No tasks in ${q.title}
            </div>
          ` : qTasks.map(t => `
            <div class="p-2.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 flex items-start justify-between gap-2 transition ${t.done ? 'opacity-60' : ''}">
              <button type="button" onclick="toggleEisenhowerTaskDone('${t.id}')" class="flex items-start gap-2.5 text-left flex-grow min-w-0 cursor-pointer">
                <span class="w-4 h-4 mt-0.5 rounded border flex items-center justify-center shrink-0 ${t.done ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-600'}">
                  ${t.done ? '<i class="fa-solid fa-check text-[9px]"></i>' : ''}
                </span>
                <span class="text-xs text-slate-800 dark:text-slate-100 leading-snug break-words ${t.done ? 'line-through text-slate-400' : ''}">${escapeAttr(t.text)}</span>
              </button>
              <div class="flex items-center gap-1 shrink-0">
                <select aria-label="Move quadrant" onchange="moveEisenhowerTask('${t.id}', this.value)" class="px-1.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] text-slate-600 dark:text-slate-300 cursor-pointer">
                  ${EISENHOWER_QUADRANTS.map(opt => `<option value="${opt.id}" ${opt.id === q.id ? 'selected' : ''}>${opt.title}</option>`).join('')}
                </select>
                <button type="button" onclick="sendEisenhowerTaskToPomodoro('${t.id}')" title="Focus in Pomodoro" class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-brand-600 hover:text-white text-slate-500 dark:text-slate-300 flex items-center justify-center text-[10px] transition cursor-pointer">
                  <i class="fa-solid fa-stopwatch"></i>
                </button>
                <button type="button" onclick="deleteEisenhowerTask('${t.id}')" title="Delete task" class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 hover:bg-rose-600 hover:text-white text-slate-400 flex items-center justify-center text-[10px] transition cursor-pointer">
                  <i class="fa-solid fa-xmark"></i>
                </button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }).join('');
}

function updateEisenhowerDOM() {
  const grid = document.getElementById('eisenhower-quadrants-grid');
  if (grid) grid.innerHTML = buildEisenhowerMatrixGridHtml();

  const statusEl = document.getElementById('extras-eisenhower-status');
  if (statusEl) {
    const pending = getEisenhowerPendingCount();
    statusEl.textContent = eisenhowerState.isSectionOpen
      ? `${pending} pending • Active`
      : (pending > 0 ? `${pending} pending • Click to launch` : 'Click to launch');
  }

  const summaryEl = document.getElementById('eisenhower-summary-count');
  if (summaryEl) {
    const total = eisenhowerState.tasks.length;
    const done = total - getEisenhowerPendingCount();
    summaryEl.textContent = `${done}/${total} completed`;
  }
}

function buildEisenhowerPanelHtml() {
  return `
    <div id="extras-eisenhower-panel" class="${eisenhowerState.isSectionOpen ? '' : 'hidden'} mt-6 bg-white dark:bg-slate-800/95 rounded-3xl p-5 sm:p-8 border border-slate-200/90 dark:border-slate-700/80 shadow-lg space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-base">
            <i class="fa-solid fa-table-cells-large"></i>
          </div>
          <div>
            <h2 class="text-base sm:text-lg font-semibold text-slate-900 dark:text-white leading-tight">Eisenhower Matrix</h2>
            <p class="text-[11px] text-slate-500 dark:text-slate-400">Sort study tasks by urgency and importance</p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          <span id="eisenhower-summary-count" class="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-900 text-[11px] font-medium text-slate-600 dark:text-slate-300 tabular-nums">
            ${eisenhowerState.tasks.length - getEisenhowerPendingCount()}/${eisenhowerState.tasks.length} completed
          </span>
          <button type="button" onclick="clearCompletedEisenhowerTasks()" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
            Clear Done
          </button>
          <button type="button" onclick="resetEisenhowerSampleTasks()" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-medium text-slate-600 dark:text-slate-300 cursor-pointer">
            Reset Sample
          </button>
        </div>
      </div>

      <form onsubmit="addEisenhowerTask(event)" class="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
        <input id="eisenhower-task-input" type="text" required placeholder="Add a study task, homework, or exam topic..." class="sm:col-span-6 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500" />
        <select id="eisenhower-quadrant-select" onchange="eisenhowerState.selectedQuadrant = this.value" class="sm:col-span-4 px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer">
          ${EISENHOWER_QUADRANTS.map(q => `<option value="${q.id}" ${eisenhowerState.selectedQuadrant === q.id ? 'selected' : ''}>${q.title} (${q.tag})</option>`).join('')}
        </select>
        <button type="submit" class="sm:col-span-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium shadow flex items-center justify-center gap-1.5 cursor-pointer btn-3d">
          <i class="fa-solid fa-plus"></i> Add Task
        </button>
      </form>

      <div id="eisenhower-quadrants-grid" class="grid grid-cols-1 md:grid-cols-2 gap-4">
        ${buildEisenhowerMatrixGridHtml()}
      </div>
    </div>
  `;
}

function buildExtrasSectionHtml() {
  const meta = getPomodoroModeMeta(pomodoroState.mode);
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const layout = getLayoutConfig();
  const extrasOrder = layout.extrasPartsOrder;

  const launcherMap = {
    pomodoro: `
      <button id="extras-pomodoro-btn" type="button" onclick="togglePomodoroSection()" aria-expanded="${pomodoroState.isSectionOpen ? 'true' : 'false'}" class="text-left bg-white dark:bg-slate-800/95 rounded-2xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-700/80 class-card-3d cursor-pointer group">
        <div class="class-card-3d__glare"></div>
        <div class="class-card-3d__body flex items-center justify-between gap-3 sm:gap-4">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-red-500 to-red-700 text-white flex items-center justify-center text-lg sm:text-xl shadow-md badge-3d group-hover:scale-105 transition shrink-0">
              <i class="fa-solid fa-stopwatch"></i>
            </div>
            <div class="min-w-0">
              <h2 class="text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate">Pomodoro Timer</h2>
              <p id="extras-pomodoro-status" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                ${pomodoroState.isRunning ? `${formatMMSS(pomodoroState.remainingSeconds)} • Running` : (pomodoroState.isSectionOpen ? `${formatMMSS(pomodoroState.remainingSeconds)} • Active` : 'Click to launch')}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span id="extras-pomodoro-btn-label" class="px-2.5 sm:px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-900/40 text-red-600 dark:text-red-300 text-[11px] sm:text-xs font-medium">
              ${pomodoroState.isSectionOpen ? 'Hide' : 'Open'}
            </span>
            <i id="extras-pomodoro-chevron" class="fa-solid fa-chevron-down text-xs text-slate-400 transition-transform duration-200" style="transform: ${pomodoroState.isSectionOpen ? 'rotate(180deg)' : 'rotate(0deg)'}"></i>
          </div>
        </div>
      </button>
    `,
    eisenhower: `
      <button id="extras-eisenhower-btn" type="button" onclick="toggleEisenhowerSection()" aria-expanded="${eisenhowerState.isSectionOpen ? 'true' : 'false'}" class="text-left bg-white dark:bg-slate-800/95 rounded-2xl p-4 sm:p-5 border border-slate-200/90 dark:border-slate-700/80 class-card-3d cursor-pointer group">
        <div class="class-card-3d__glare"></div>
        <div class="class-card-3d__body flex items-center justify-between gap-3 sm:gap-4">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 text-white flex items-center justify-center text-lg sm:text-xl shadow-md badge-3d group-hover:scale-105 transition shrink-0">
              <i class="fa-solid fa-table-cells-large"></i>
            </div>
            <div class="min-w-0">
              <h2 class="text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate">Eisenhower Matrix</h2>
              <p id="extras-eisenhower-status" class="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                ${eisenhowerState.isSectionOpen ? `${getEisenhowerPendingCount()} pending • Active` : (getEisenhowerPendingCount() > 0 ? `${getEisenhowerPendingCount()} pending • Click to launch` : 'Click to launch')}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span id="extras-eisenhower-btn-label" class="px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-300 text-[11px] sm:text-xs font-medium">
              ${eisenhowerState.isSectionOpen ? 'Hide' : 'Open'}
            </span>
            <i id="extras-eisenhower-chevron" class="fa-solid fa-chevron-down text-xs text-slate-400 transition-transform duration-200" style="transform: ${eisenhowerState.isSectionOpen ? 'rotate(180deg)' : 'rotate(0deg)'}"></i>
          </div>
        </div>
      </button>
    `
  };

  const pomodoroPanelHtml = `
    <div id="extras-pomodoro-panel" class="${pomodoroState.isSectionOpen ? '' : 'hidden'} mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 class-card-grid">
      <!-- Pomodoro Timer Card -->
      <div class="lg:col-span-7 bg-white dark:bg-slate-800/95 rounded-3xl p-5 sm:p-8 border border-slate-200/90 dark:border-slate-700/80 class-card-3d">
        <div class="class-card-3d__glare"></div>
        <div class="class-card-3d__body flex flex-col items-center text-center space-y-6">
          <div class="w-full flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <div class="w-9 h-9 rounded-xl bg-red-500/15 text-red-600 dark:text-red-400 flex items-center justify-center text-lg badge-3d">
                <i class="fa-solid fa-stopwatch"></i>
              </div>
              <div class="text-left">
                <h2 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-tight">Pomodoro Timer</h2>
                <p class="text-[11px] text-slate-400">Timed focus intervals &amp; restorative breaks</p>
              </div>
            </div>
            <span id="pomodoro-mode-badge" class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${meta.badge}">
              ${meta.label}
            </span>
          </div>

          <div class="flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-2xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700">
            <button type="button" data-pomo-tab="focus" onclick="setPomodoroMode('focus')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer">Focus</button>
            <button type="button" data-pomo-tab="short" onclick="setPomodoroMode('short')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer">Short Break</button>
            <button type="button" data-pomo-tab="long" onclick="setPomodoroMode('long')" class="px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer">Long Break</button>
          </div>

          <div class="relative w-52 h-52 sm:w-64 sm:h-64 flex items-center justify-center">
            <svg class="w-full h-full" viewBox="0 0 240 240">
              <circle cx="120" cy="120" r="${radius}" fill="none" stroke="currentColor" stroke-width="12" class="text-slate-200 dark:text-slate-700/60" />
              <circle id="pomodoro-ring-progress" cx="120" cy="120" r="${radius}" fill="none" stroke="${meta.color}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${circumference}" stroke-dashoffset="0" class="pomodoro-ring-progress" />
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <span id="pomodoro-time-display" class="text-4xl sm:text-5xl font-black tracking-tight text-slate-900 dark:text-white tabular-nums">
                ${formatMMSS(pomodoroState.remainingSeconds)}
              </span>
              <span class="text-[11px] font-semibold uppercase tracking-widest text-slate-400 mt-1">Minutes : Seconds</span>
            </div>
          </div>

          <div class="w-full max-w-sm">
            <input type="text" value="${escapeAttr(pomodoroState.taskLabel || '')}" oninput="pomodoroState.taskLabel = this.value" placeholder="What chapter or topic are you studying?" class="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-xs sm:text-sm text-center text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-emerald-500" />
          </div>

          <div class="flex flex-wrap items-center justify-center gap-3">
            <button id="pomodoro-toggle-btn" type="button" onclick="togglePomodoroTimer()" class="px-7 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-emerald-600 hover:from-red-700 hover:to-emerald-700 text-white font-extrabold text-sm shadow-lg flex items-center gap-2 cursor-pointer btn-3d">
              <i class="fa-solid fa-play"></i> <span>Start</span>
            </button>
            <button type="button" onclick="resetPomodoroTimer()" class="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer btn-3d" title="Reset Timer">
              <i class="fa-solid fa-rotate-left"></i> <span>Reset</span>
            </button>
            <button type="button" onclick="skipPomodoroPhase()" class="px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-200 font-bold text-xs sm:text-sm flex items-center gap-2 cursor-pointer btn-3d" title="Skip to Next Phase">
              <i class="fa-solid fa-forward-step"></i> <span>Skip</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Settings & Session Tracker Card -->
      <div class="lg:col-span-5 bg-white dark:bg-slate-800/95 rounded-3xl p-5 sm:p-8 border border-slate-200/90 dark:border-slate-700/80 class-card-3d flex flex-col justify-between">
        <div class="class-card-3d__glare"></div>
        <div class="class-card-3d__body space-y-6">
          <div class="flex items-center justify-between">
            <h3 class="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <i class="fa-solid fa-sliders text-emerald-500"></i> Timer Settings
            </h3>
            <button id="pomodoro-sound-btn" type="button" onclick="togglePomodoroSound()" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 flex items-center gap-1.5 cursor-pointer">
              <i class="fa-solid fa-volume-high text-emerald-500"></i> <span>Sound On</span>
            </button>
          </div>

          <div class="p-4 rounded-2xl bg-gradient-to-br from-red-500/10 via-emerald-500/10 to-green-500/10 border border-emerald-500/20 flex items-center justify-between">
            <div>
              <p class="text-xs font-semibold text-slate-500 dark:text-slate-400">Completed Focus Sessions</p>
              <p id="pomodoro-completed-count" class="text-3xl font-black text-slate-900 dark:text-white mt-0.5">${pomodoroState.completedCount}</p>
            </div>
            <button type="button" onclick="resetPomodoroCount()" class="px-3 py-1.5 rounded-xl bg-white/80 dark:bg-slate-800 text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-red-500 border border-slate-200 dark:border-slate-700 cursor-pointer">
              Reset Count
            </button>
          </div>

          <div class="grid grid-cols-3 gap-3">
            <div>
              <label class="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Focus (min)</label>
              <input id="pomo-input-focus" type="number" min="1" max="120" value="${pomodoroState.durations.focus}" onchange="updatePomodoroDuration('focus', this.value)" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold text-center text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Short (min)</label>
              <input id="pomo-input-short" type="number" min="1" max="60" value="${pomodoroState.durations.short}" onchange="updatePomodoroDuration('short', this.value)" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold text-center text-slate-900 dark:text-white" />
            </div>
            <div>
              <label class="block text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">Long (min)</label>
              <input id="pomo-input-long" type="number" min="1" max="90" value="${pomodoroState.durations.long}" onchange="updatePomodoroDuration('long', this.value)" class="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-sm font-bold text-center text-slate-900 dark:text-white" />
            </div>
          </div>

          <div class="space-y-2">
            <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Quick Presets</p>
            <div class="grid grid-cols-3 gap-2">
              <button type="button" onclick="applyPomodoroPreset(25, 5, 15)" class="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-emerald-600 hover:text-white text-xs font-bold transition cursor-pointer">
                25 / 5<br><span class="text-[10px] font-normal opacity-75">Classic</span>
              </button>
              <button type="button" onclick="applyPomodoroPreset(50, 10, 20)" class="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-emerald-600 hover:text-white text-xs font-bold transition cursor-pointer">
                50 / 10<br><span class="text-[10px] font-normal opacity-75">Deep Study</span>
              </button>
              <button type="button" onclick="applyPomodoroPreset(15, 3, 10)" class="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 hover:bg-emerald-600 hover:text-white text-xs font-bold transition cursor-pointer">
                15 / 3<br><span class="text-[10px] font-normal opacity-75">Sprint</span>
              </button>
            </div>
          </div>

          <div class="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-700/60 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            <strong class="text-slate-700 dark:text-slate-200">How it works:</strong> Study with full focus for one interval, take a short break, and after 4 focus sessions enjoy a longer break. Timer keeps running even if you browse chapters!
          </div>
        </div>
      </div>
    </div>
  `;

  const panelMap = {
    pomodoro: pomodoroPanelHtml,
    eisenhower: buildEisenhowerPanelHtml()
  };

  return `
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <div>
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold mb-2">
          <i class="fa-solid fa-sparkles"></i> Study Productivity Tools
        </div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Extras</h1>
        <p class="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">Choose a study productivity tool below to get started.</p>
      </div>
      ${appState.isAdmin ? `
        <button type="button" onclick="swapPartOrder('extrasPartsOrder', 0, 1)" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow flex items-center gap-1.5 cursor-pointer btn-3d">
          <i class="fa-solid fa-arrows-left-right"></i> Swap Tool Order
        </button>
      ` : ''}
    </div>

    <!-- Extras Launcher Buttons -->
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 class-card-grid">
      ${extrasOrder.map(k => launcherMap[k] || '').join('')}
    </div>

    ${extrasOrder.map(k => panelMap[k] || '').join('')}
  `;
}

function updateHeaderOffset() {
  const header = document.getElementById('main-header') || document.querySelector('header');
  if (!header) return;
  document.documentElement.style.setProperty('--header-h', `${header.offsetHeight}px`);
}

function initHeaderOffsetObserver() {
  const header = document.getElementById('main-header') || document.querySelector('header');
  if (!header) return;
  updateHeaderOffset();
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => updateHeaderOffset());
    ro.observe(header);
  }
  window.addEventListener('resize', updateHeaderOffset, { passive: true });
}

function updateAdminUI() {
  const bar = document.getElementById('admin-bar');
  const text = document.getElementById('admin-btn-text');
  const icon = document.getElementById('admin-btn-icon');
  const dot = document.getElementById('admin-active-dot');
  if (appState.isAdmin) {
    if (bar) bar.classList.remove('hidden');
    if (text) text.textContent = "Exit Admin";
    if (icon) icon.className = "fa-solid fa-lock-open text-emerald-500 w-4 text-center";
    if (dot) dot.classList.remove('hidden');
    updateHoloAdminControls();
  } else {
    if (bar) bar.classList.add('hidden');
    if (text) text.textContent = "Admin Login";
    if (icon) icon.className = "fa-solid fa-lock text-amber-500 w-4 text-center";
    if (dot) dot.classList.add('hidden');
  }
  updateHeaderOffset();
}

// --- NAVIGATION ROUTER & BREADCRUMBS ---
function navigateTo(view, classId = null, mediumId = null, subjectId = null, chapterId = null) {
  if (view === 'classes') {
    scrollToSection('portal-overview');
    return;
  }
  appState.currentView = view;
  if (classId !== null) appState.selectedClassId = classId;
  if (mediumId !== null) appState.selectedMediumId = mediumId;
  if (subjectId !== null) appState.selectedSubjectId = subjectId;
  if (chapterId !== null) {
    if (appState.selectedChapterId !== chapterId) {
      chatHistories = {};
      resetFlashcardStudyState(chapterId);
    }
    appState.selectedChapterId = chapterId;
  }
  renderBreadcrumb();
  renderView();
  window.scrollTo(0, 0);
}

const HOME_SECTIONS = [
  { id: 'home-section', key: 'hero', label: 'Home', icon: 'fa-house' },
  { id: 'portal-overview', key: 'classes', label: 'Classes & Hubs', icon: 'fa-layer-group' },
  { id: 'home-product-3d-section', key: 'product3d', label: 'Products', icon: 'fa-cube' },
  { id: 'extras-section', key: 'extras', label: 'Extras', icon: 'fa-stopwatch' },
  { id: 'about-section', key: 'about', label: 'About', icon: 'fa-circle-info' }
];

let activeSectionId = 'home-section';

function renderBreadcrumb() {
  const container = document.getElementById('breadcrumb');
  if (!container) return;
  const order = getLayoutConfig().homeSectionOrder;
  const orderedNav = [...HOME_SECTIONS].sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key));

  container.innerHTML = orderedNav.map(sec => {
    const isActive = appState.currentView === 'home' && activeSectionId === sec.id;
    return `
      <button type="button" data-section-id="${sec.id}" onclick="scrollToSection('${sec.id}')" class="liquid-glass-nav-btn ${isActive ? 'is-active' : ''} px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0">
        <i class="fa-solid ${sec.icon} text-[10px] sm:text-[11px]"></i>
        <span>${sec.label}</span>
      </button>
    `;
  }).join('');
}

function setActiveSectionPill(sectionId) {
  activeSectionId = sectionId;
  const container = document.getElementById('breadcrumb');
  if (!container) return;
  container.querySelectorAll('[data-section-id]').forEach(btn => {
    const match = appState.currentView === 'home' && btn.dataset.sectionId === sectionId;
    btn.classList.toggle('is-active', match);
  });
}

function scrollToSection(sectionId) {
  const wasHome = appState.currentView === 'home';
  const performScroll = (smooth) => {
    if (sectionId === 'home-section') {
      if (smooth) window.scrollTo({ top: 0, behavior: 'smooth' });
      else window.scrollTo(0, 0);
    } else {
      const target = document.getElementById(sectionId);
      if (target) {
        const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY);
        if (smooth) window.scrollTo({ top, behavior: 'smooth' });
        else window.scrollTo(0, top);
      }
    }
    setActiveSectionPill(sectionId);
  };

  if (!wasHome) {
    appState.currentView = 'home';
    renderBreadcrumb();
    renderView();
    requestAnimationFrame(() => performScroll(false));
  } else {
    performScroll(true);
  }
}

let scrollSpyTicking = false;
let cachedHomeSectionOffsets = [];

function refreshHomeSectionOffsetsCache() {
  if (appState.currentView !== 'home') {
    cachedHomeSectionOffsets = [];
    return;
  }
  const scrollY = window.scrollY || window.pageYOffset || 0;
  cachedHomeSectionOffsets = HOME_SECTIONS.map(sec => {
    const el = document.getElementById(sec.id);
    if (!el) return null;
    return { id: sec.id, top: el.getBoundingClientRect().top + scrollY };
  }).filter(Boolean);
}

window.addEventListener('scroll', () => {
  if (appState.currentView !== 'home') return;
  scheduleFlowScrollUpdate();
  if (scrollSpyTicking) return;
  scrollSpyTicking = true;
  requestAnimationFrame(() => {
    scrollSpyTicking = false;
    if (appState.currentView !== 'home') return;
    if (!cachedHomeSectionOffsets.length) refreshHomeSectionOffsetsCache();
    const y = (window.scrollY || window.pageYOffset || 0) + window.innerHeight * 0.45;
    let nextActive = 'home-section';
    let bestTop = -Infinity;
    for (let i = 0; i < cachedHomeSectionOffsets.length; i++) {
      const item = cachedHomeSectionOffsets[i];
      if (item.top <= y && item.top > bestTop) {
        bestTop = item.top;
        nextActive = item.id;
      }
    }
    if (nextActive !== activeSectionId) {
      setActiveSectionPill(nextActive);
    }
  });
}, { passive: true });

function setMainLayout(isHome) {
  const main = document.getElementById('app-content');
  if (!main) return;
  updateHeaderOffset();
  main.className = isHome
    ? 'flex-grow w-full overflow-visible'
    : 'app-main-padded flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-8 overflow-visible';
}

function renderView() {
  disposeAll3DModelViewers();
  if (typeof bannerCarouselTimer !== 'undefined' && bannerCarouselTimer) {
    clearInterval(bannerCarouselTimer);
    bannerCarouselTimer = null;
  }
  const main = document.getElementById('app-content');
  setMainLayout(appState.currentView === 'home');
  switch (appState.currentView) {
    case 'home': renderHomeView(main); break;
    case 'classes': renderClassesView(main); break;
    case 'mediums': renderMediumsView(main); break;
    case 'subjects': renderSubjectsView(main); break;
    case 'chapters': renderChaptersView(main); break;
    case 'chapter-detail': renderChapterDetailView(main); break;
  }
  renderGlobalBottomSections();
  initClassCards3D();
  hydrateIDBElements();
  initAll3DModelViewers();
  bindFlashcardTilt();
  initScrollCountAnimations();
  initBannerCarousel();
  initMindMapViewports();
  updatePomodoroDOM();
  if (appState.currentView === 'home') {
    initProduct3dInteractions();
    initContinuousFlowLine();
    refreshHomeSectionOffsetsCache();
    observeWelcomePopupTrigger();
  }
}

// --- UNIVERSAL REORDERING & LAYOUT HELPERS (ADMIN) ---
function ensureLayoutState() {
  if (!appState.data.config) appState.data.config = {};
  appState.data.config.layout = getLayoutConfig();
  return appState.data.config.layout;
}

function moveHomeSection(sectionKey, delta) {
  if (!appState.isAdmin) return;
  const layout = ensureLayoutState();
  const idx = layout.homeSectionOrder.indexOf(sectionKey);
  if (idx < 0) return;
  const nextIdx = idx + delta;
  if (swapArrayItems(layout.homeSectionOrder, idx, nextIdx)) {
    saveData();
    renderBreadcrumb();
    renderView();
  }
}

function swapPartOrder(orderKey, idxA, idxB) {
  if (!appState.isAdmin) return;
  const layout = ensureLayoutState();
  if (Array.isArray(layout[orderKey]) && swapArrayItems(layout[orderKey], idxA, idxB)) {
    saveData();
    renderView();
  }
}

function movePartInOrder(orderKey, partKey, delta) {
  if (!appState.isAdmin) return;
  const layout = ensureLayoutState();
  const arr = layout[orderKey];
  if (!Array.isArray(arr)) return;
  const idx = arr.indexOf(partKey);
  if (idx < 0) return;
  if (swapArrayItems(arr, idx, idx + delta)) {
    saveData();
    renderView();
  }
}

function moveConfigArrayItem(configKey, index, delta) {
  if (!appState.isAdmin) return;
  let arr = null;
  if (configKey === 'googleReviews.items') {
    arr = appState.data.config?.googleReviews?.items;
  } else {
    arr = appState.data.config?.[configKey];
  }
  if (!Array.isArray(arr)) return;
  if (swapArrayItems(arr, index, index + delta)) {
    saveData();
    renderView();
  }
}

function moveCurriculumItem(kind, index, delta) {
  if (!appState.isAdmin) return;
  let arr = null;
  if (kind === 'class') {
    arr = appState.data.classes;
  } else if (kind === 'medium') {
    const cls = appState.data.classes.find(c => c.id === appState.selectedClassId);
    arr = cls?.mediums;
  } else if (kind === 'subject') {
    const cls = appState.data.classes.find(c => c.id === appState.selectedClassId);
    const med = cls?.mediums?.find(m => m.id === appState.selectedMediumId);
    arr = med?.subjects;
  } else if (kind === 'chapter') {
    const cls = appState.data.classes.find(c => c.id === appState.selectedClassId);
    const med = cls?.mediums?.find(m => m.id === appState.selectedMediumId);
    const sbj = med?.subjects?.find(s => s.id === appState.selectedSubjectId);
    arr = sbj?.chapters;
  }
  if (!Array.isArray(arr)) return;
  if (swapArrayItems(arr, index, index + delta)) {
    saveData();
    renderView();
  }
}

function moveChapterResourceItem(tab, index, delta) {
  if (!appState.isAdmin) return;
  const cls = appState.data.classes.find(c => c.id === appState.selectedClassId);
  const med = cls?.mediums?.find(m => m.id === appState.selectedMediumId);
  const sbj = med?.subjects?.find(s => s.id === appState.selectedSubjectId);
  const ch = sbj?.chapters?.find(c => c.id === appState.selectedChapterId);
  const arr = ch?.resources?.[tab];
  if (!Array.isArray(arr)) return;
  if (swapArrayItems(arr, index, index + delta)) {
    saveData();
    renderView();
  }
}

function buildAdminSectionBarHtml(sectionKey, idx, total, extraButtonsHtml = '') {
  if (!appState.isAdmin) return '';
  const label = HOME_SECTION_LABELS[sectionKey] || sectionKey;
  return `
    <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-2 pb-1 flex flex-wrap items-center justify-end gap-1.5 relative z-20">
      <div class="inline-flex flex-wrap items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-400/90 text-slate-950 text-[11px] font-semibold shadow-sm border border-amber-500/40">
        <span class="px-1.5 font-bold">${escapeHtml(label)}</span>
        <button type="button" onclick="moveHomeSection('${escapeAttr(sectionKey)}', -1)" ${idx === 0 ? 'disabled' : ''} title="Move Section Up" class="w-6 h-6 rounded-lg bg-slate-900/10 hover:bg-slate-900 hover:text-white disabled:opacity-30 flex items-center justify-center cursor-pointer transition">
          <i class="fa-solid fa-arrow-up text-[10px]"></i>
        </button>
        <button type="button" onclick="moveHomeSection('${escapeAttr(sectionKey)}', 1)" ${idx === total - 1 ? 'disabled' : ''} title="Move Section Down" class="w-6 h-6 rounded-lg bg-slate-900/10 hover:bg-slate-900 hover:text-white disabled:opacity-30 flex items-center justify-center cursor-pointer transition">
          <i class="fa-solid fa-arrow-down text-[10px]"></i>
        </button>
        ${extraButtonsHtml}
      </div>
    </div>
  `;
}

// --- ANIMATED GREEN & RED PARTICLES IN BLANK SPACES ---
function buildBlankParticlesHtml(seed = 1) {
  if (appState.bgEnabled === false) return '';
  const spots = [
    { top: '12%', left: '4%', size: 12, color: 'green', px: '14px', py: '-16px', dur: '8s', delay: '0s' },
    { top: '26%', right: '5%', size: 10, color: 'red', px: '-16px', py: '14px', dur: '10s', delay: '-2s' },
    { top: '58%', left: '3%', size: 8, color: 'red', px: '12px', py: '18px', dur: '9s', delay: '-4s' },
    { bottom: '18%', right: '4%', size: 14, color: 'green', px: '-12px', py: '-18px', dur: '11s', delay: '-3s' },
    { top: '42%', right: '11%', size: 7, color: 'green', px: '10px', py: '-12px', dur: '7.5s', delay: '-1.5s' },
    { bottom: '28%', left: '9%', size: 9, color: 'red', px: '-10px', py: '12px', dur: '9.5s', delay: '-5s' }
  ];
  return `
    <div class="blank-particles-field" aria-hidden="true">
      ${spots.map((sp, i) => {
        const shift = ((seed * 7 + i * 13) % 9) - 4;
        const pos = [
          sp.top ? `top:calc(${sp.top} + ${shift}%)` : '',
          sp.bottom ? `bottom:calc(${sp.bottom} + ${shift}%)` : '',
          sp.left ? `left:${sp.left}` : '',
          sp.right ? `right:${sp.right}` : ''
        ].filter(Boolean).join(';');
        return `<span class="blank-particle blank-particle--${sp.color}" style="${pos};width:${sp.size}px;height:${sp.size}px;--px:${sp.px};--py:${sp.py};--pdur:${sp.dur};--pdelay:${sp.delay};"></span>`;
      }).join('')}
    </div>
  `;
}

// --- CONTINUOUS LINE FLOW BEHIND ELEMENTS ORIGINATING WITH SCROLL ---
let flowLineObserver = null;
let cachedFlowPathLen = 0;
let cachedFlowWrapperTop = 0;
let cachedFlowScrollRange = 1200;
let cachedFlowWrapperHeight = 1200;
let cachedFlowNodes = [];
let flowCurrentRatio = 0.015;
let flowTargetRatio = 0.015;
let flowAnimRaf = null;

function initContinuousFlowLine() {
  const wrapper = document.getElementById('home-flow-wrapper');
  const svg = document.getElementById('continuous-flow-svg');
  if (!wrapper || !svg) return;

  const draw = () => {
    const w = Math.max(320, wrapper.clientWidth || window.innerWidth);
    const h = Math.max(600, wrapper.scrollHeight || 1200);
    cachedFlowWrapperHeight = h;
    cachedFlowWrapperTop = wrapper.getBoundingClientRect().top + (window.scrollY || window.pageYOffset || 0);
    cachedFlowScrollRange = Math.max(1, h - window.innerHeight * 0.65);

    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));

    const leftX = w < 640 ? 18 : Math.max(26, w * 0.035);
    const rightX = w < 640 ? w - 18 : Math.min(w - 26, w * 0.965);
    const step = 460;
    const pts = [];
    let y = 0;
    let side = 0;
    pts.push({ x: leftX, y: 0 });
    while (y < h) {
      const nextY = Math.min(h, y + step);
      const nextX = side % 2 === 0 ? rightX : leftX;
      pts.push({ x: nextX, y: nextY });
      y = nextY;
      side += 1;
    }

    let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const cur = pts[i];
      const midY = (prev.y + cur.y) / 2;
      d += ` C ${prev.x.toFixed(1)} ${midY.toFixed(1)}, ${cur.x.toFixed(1)} ${midY.toFixed(1)}, ${cur.x.toFixed(1)} ${cur.y.toFixed(1)}`;
    }

    const nodesHtml = pts.slice(1, -1).map((pt, idx) => {
      const fill = idx % 2 === 0 ? '#10b981' : '#ef4444';
      return `<circle data-flow-node-y="${pt.y.toFixed(1)}" cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="4.5" fill="${fill}" fill-opacity="0.1" />`;
    }).join('');

    svg.innerHTML = `
      <defs>
        <linearGradient id="ngFlowGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#10b981" stop-opacity="0.88" />
          <stop offset="35%" stop-color="#ef4444" stop-opacity="0.88" />
          <stop offset="70%" stop-color="#10b981" stop-opacity="0.88" />
          <stop offset="100%" stop-color="#dc2626" stop-opacity="0.92" />
        </linearGradient>
        <mask id="ng-flow-reveal-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}">
          <path id="ng-flow-mask-path" d="${d}" fill="none" stroke="#ffffff" stroke-width="16" stroke-linecap="round" />
        </mask>
      </defs>
      <g mask="url(#ng-flow-reveal-mask)">
        <path d="${d}" fill="none" stroke="url(#ngFlowGrad)" stroke-width="3" stroke-opacity="0.68" stroke-linecap="round" />
        <path d="${d}" fill="none" stroke="url(#ngFlowGrad)" stroke-width="3.8" stroke-opacity="0.9" stroke-linecap="round" class="flow-energy-pulse" />
      </g>
      ${nodesHtml}
      <circle id="ng-flow-head-halo" class="flow-head-halo" cx="${leftX.toFixed(1)}" cy="0" r="10" fill="#10b981" />
      <circle id="ng-flow-head-dot" class="flow-head-dot" cx="${leftX.toFixed(1)}" cy="0" r="5" fill="#10b981" stroke="#ffffff" stroke-width="1.5" />
    `;

    const maskPathEl = document.getElementById('ng-flow-mask-path');
    cachedFlowPathLen = (maskPathEl && typeof maskPathEl.getTotalLength === 'function') ? maskPathEl.getTotalLength() : 0;
    if (maskPathEl && cachedFlowPathLen > 0) {
      maskPathEl.style.strokeDasharray = `${cachedFlowPathLen}`;
    }
    cachedFlowNodes = Array.from(svg.querySelectorAll('[data-flow-node-y]')).map(el => ({
      el,
      y: parseFloat(el.getAttribute('data-flow-node-y') || '0'),
      active: false
    }));
    refreshHomeSectionOffsetsCache();
    applyFlowVisualRatio(flowCurrentRatio);
    scheduleFlowScrollUpdate();
  };

  draw();
  if (flowLineObserver) {
    flowLineObserver.disconnect();
    flowLineObserver = null;
  }
  if (typeof ResizeObserver !== 'undefined') {
    flowLineObserver = new ResizeObserver(() => draw());
    flowLineObserver.observe(wrapper);
  }
}

function applyFlowVisualRatio(ratio) {
  const maskPath = document.getElementById('ng-flow-mask-path');
  if (!maskPath || !cachedFlowPathLen) return;
  try {
    const clamped = Math.max(0.012, Math.min(1, ratio));
    const drawnLen = cachedFlowPathLen * clamped;
    maskPath.style.strokeDashoffset = `${cachedFlowPathLen - drawnLen}`;

    if (typeof maskPath.getPointAtLength === 'function') {
      const pt = maskPath.getPointAtLength(drawnLen);
      const color = clamped > 0.45 && Math.floor(clamped * 8) % 2 === 1 ? '#ef4444' : '#10b981';
      const headDot = document.getElementById('ng-flow-head-dot');
      const headHalo = document.getElementById('ng-flow-head-halo');
      if (headDot) {
        headDot.setAttribute('cx', pt.x.toFixed(1));
        headDot.setAttribute('cy', pt.y.toFixed(1));
        headDot.setAttribute('fill', color);
      }
      if (headHalo) {
        headHalo.setAttribute('cx', pt.x.toFixed(1));
        headHalo.setAttribute('cy', pt.y.toFixed(1));
        headHalo.setAttribute('fill', color);
      }
    }

    const drawnY = cachedFlowWrapperHeight * clamped;
    for (let i = 0; i < cachedFlowNodes.length; i++) {
      const n = cachedFlowNodes[i];
      const nextActive = n.y <= drawnY + 14;
      if (nextActive !== n.active) {
        n.active = nextActive;
        n.el.setAttribute('fill-opacity', nextActive ? '0.88' : '0.1');
      }
    }
  } catch (e) {}
}

function tickFlowAnimation() {
  flowAnimRaf = null;
  const diff = flowTargetRatio - flowCurrentRatio;
  if (Math.abs(diff) <= 0.0005) {
    flowCurrentRatio = flowTargetRatio;
    applyFlowVisualRatio(flowCurrentRatio);
    return;
  }
  flowCurrentRatio += diff * 0.16;
  applyFlowVisualRatio(flowCurrentRatio);
  flowAnimRaf = requestAnimationFrame(tickFlowAnimation);
}

function scheduleFlowScrollUpdate() {
  if (!cachedFlowPathLen) return;
  const scrollY = window.scrollY || window.pageYOffset || 0;
  const scrolled = Math.max(0, scrollY - cachedFlowWrapperTop + window.innerHeight * 0.25);
  flowTargetRatio = Math.max(0.012, Math.min(1, scrolled / cachedFlowScrollRange));
  if (!flowAnimRaf) {
    flowAnimRaf = requestAnimationFrame(tickFlowAnimation);
  }
}

// --- HOME SECTION & MEDIA CONTROLS ---
function quickStartClass10() {
  const cls10 = appState.data.classes.find(c =>
    c.id === 'cls-10' ||
    (c.name && c.name.toLowerCase().includes('10'))
  ) || appState.data.classes[0];

  if (cls10) {
    navigateTo('mediums', cls10.id);
  } else {
    navigateTo('classes');
  }
}

const homeVideoLoopState = {
  currentUrl: '',
  activeLayer: 'a',
  rafId: null,
  isCrossfading: false,
  fallbackLoop: false,
  sessionToken: 0,
  lastError: ''
};

function stopHomeVideoLoop() {
  homeVideoLoopState.sessionToken += 1;
  if (homeVideoLoopState.rafId) {
    cancelAnimationFrame(homeVideoLoopState.rafId);
    homeVideoLoopState.rafId = null;
  }
  homeVideoLoopState.isCrossfading = false;
  homeVideoLoopState.fallbackLoop = false;
  const videoA = document.getElementById('home-bg-video-a');
  const videoB = document.getElementById('home-bg-video-b');
  [videoA, videoB].forEach(v => {
    if (!v) return;
    v.pause();
    v.onended = null;
    v.onerror = null;
    v.oncanplay = null;
  });
}

function getRawActiveHomeVideoUrl() {
  const cfg = appState.data.config || {};
  const isDark = document.documentElement.classList.contains('dark') || appState.theme === 'dark';
  return (isDark ? (cfg.homeVideoDark || '') : (cfg.homeVideoLight || '')).trim();
}

function getActiveHomeVideoUrl() {
  const raw = getRawActiveHomeVideoUrl();
  if (!raw) return '';
  if (extractYouTubeId(raw)) return raw;
  return resolveDriveMediaStreamUrl(raw);
}

async function syncHomeBackgroundVideo() {
  const videoA = document.getElementById('home-bg-video-a');
  const videoB = document.getElementById('home-bg-video-b');
  const ytLayer = document.getElementById('home-bg-youtube-layer');
  const wrapperEl = document.getElementById('home-bg-video-wrapper');
  if (!videoA || !videoB || !wrapperEl) return;

  const rawInputUrl = getRawActiveHomeVideoUrl();
  if (!rawInputUrl) {
    stopHomeVideoLoop();
    homeVideoLoopState.currentUrl = '';
    homeVideoLoopState.lastError = '';
    if (ytLayer) {
      ytLayer.innerHTML = '';
      ytLayer.classList.add('hidden');
    }
    [videoA, videoB].forEach(v => {
      v.classList.remove('hidden');
      v.removeAttribute('src');
      v.dataset.currentSrc = '';
    });
    wrapperEl.classList.add('hidden');
    return;
  }

  // Handle YouTube URLs as muted, looping background embed
  const ytId = extractYouTubeId(rawInputUrl);
  if (ytId && ytLayer) {
    stopHomeVideoLoop();
    homeVideoLoopState.currentUrl = rawInputUrl;
    homeVideoLoopState.lastError = '';
    [videoA, videoB].forEach(v => {
      v.classList.add('hidden');
      v.removeAttribute('src');
      v.dataset.currentSrc = '';
    });
    const embedSrc = `https://www.youtube.com/embed/${ytId}?autoplay=1&mute=1&loop=1&playlist=${ytId}&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&disablekb=1`;
    if (ytLayer.dataset.ytId !== ytId) {
      ytLayer.dataset.ytId = ytId;
      ytLayer.innerHTML = `<iframe src="${escapeAttr(embedSrc)}" allow="autoplay; encrypted-media" tabindex="-1" aria-hidden="true" class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[177.78vh] min-w-full h-[56.25vw] min-h-full pointer-events-none border-0"></iframe>`;
    }
    ytLayer.classList.remove('hidden');
    wrapperEl.classList.remove('hidden');
    return;
  }

  if (ytLayer) {
    ytLayer.innerHTML = '';
    ytLayer.dataset.ytId = '';
    ytLayer.classList.add('hidden');
  }
  [videoA, videoB].forEach(v => v.classList.remove('hidden'));

  let candidates = resolveVideoStreamCandidates(rawInputUrl);
  if (rawInputUrl.startsWith('idb://')) {
    const resolvedIdb = await resolvePlayableUrl(rawInputUrl);
    candidates = resolvedIdb ? [resolvedIdb] : [];
  }

  if (candidates.length === 0) {
    stopHomeVideoLoop();
    homeVideoLoopState.currentUrl = '';
    homeVideoLoopState.lastError = rawInputUrl.startsWith('idb://')
      ? 'Local browser video (idb://) is not available on this device. Use a direct .mp4 URL or YouTube link.'
      : '';
    wrapperEl.classList.add('hidden');
    return;
  }

  const targetUrl = candidates[0];
  if (homeVideoLoopState.currentUrl === rawInputUrl && videoA.dataset.rawUrl === rawInputUrl && homeVideoLoopState.rafId) {
    return;
  }

  stopHomeVideoLoop();
  const token = homeVideoLoopState.sessionToken;
  homeVideoLoopState.currentUrl = rawInputUrl;
  homeVideoLoopState.activeLayer = 'a';
  homeVideoLoopState.isCrossfading = false;
  homeVideoLoopState.fallbackLoop = false;
  homeVideoLoopState.lastError = '';

  let candidateIndex = 0;
  const isDrive = isGoogleDriveUrl(rawInputUrl);

  const loadCandidate = (idx) => {
    if (token !== homeVideoLoopState.sessionToken) return;
    const url = candidates[idx];
    if (!url) {
      stopHomeVideoLoop();
      wrapperEl.classList.add('hidden');
      homeVideoLoopState.lastError = isDrive
        ? 'Google Drive blocked direct <video> streaming for this link. Upload the .mp4 into your GitHub repo (e.g. ./videos/bg.mp4), use Firebase Storage / a direct .mp4 URL, or paste a YouTube link.'
        : 'Video URL failed to load or is not a playable MP4/WebM stream.';
      return;
    }

    wrapperEl.classList.remove('hidden');
    [videoA, videoB].forEach((v, vIdx) => {
      v.muted = true;
      v.playsInline = true;
      v.loop = false;
      v.dataset.currentSrc = url;
      v.dataset.rawUrl = rawInputUrl;
      v.src = url;
      v.style.opacity = vIdx === 0 ? '1' : '0';
      v.style.zIndex = vIdx === 0 ? '1' : '2';
      v.load();
    });

    videoA.play().catch(() => {});
  };

  videoA.onerror = () => {
    if (token !== homeVideoLoopState.sessionToken) return;
    candidateIndex += 1;
    loadCandidate(candidateIndex);
  };

  videoA.oncanplay = () => {
    if (token !== homeVideoLoopState.sessionToken) return;
    homeVideoLoopState.lastError = '';
    wrapperEl.classList.remove('hidden');
  };

  const completeSwap = (active, standby, nextLayer) => {
    if (token !== homeVideoLoopState.sessionToken) return;
    standby.style.opacity = '1';
    standby.style.zIndex = '1';
    active.pause();
    try { active.currentTime = 0; } catch (e) {}
    active.style.opacity = '0';
    active.style.zIndex = '2';
    homeVideoLoopState.activeLayer = nextLayer;
    homeVideoLoopState.isCrossfading = false;
  };

  const attachEndedFallback = (layer) => {
    const el = layer === 'a' ? videoA : videoB;
    const other = layer === 'a' ? videoB : videoA;
    const otherLayer = layer === 'a' ? 'b' : 'a';
    el.onended = () => {
      if (token !== homeVideoLoopState.sessionToken) return;
      if (homeVideoLoopState.fallbackLoop) return;
      if (other.paused) {
        try { other.currentTime = 0; } catch (e) {}
        other.play().catch(() => {
          el.loop = true;
          el.play().catch(() => {});
        });
      }
      completeSwap(el, other, otherLayer);
    };
  };

  attachEndedFallback('a');
  attachEndedFallback('b');

  videoB.onerror = () => {
    if (token !== homeVideoLoopState.sessionToken) return;
    homeVideoLoopState.fallbackLoop = true;
    videoA.loop = true;
  };

  loadCandidate(0);

  const tick = () => {
    if (token !== homeVideoLoopState.sessionToken) return;
    if (!document.body.contains(videoA) || !document.body.contains(videoB)) {
      stopHomeVideoLoop();
      return;
    }

    const active = homeVideoLoopState.activeLayer === 'a' ? videoA : videoB;
    const standby = homeVideoLoopState.activeLayer === 'a' ? videoB : videoA;
    const nextLayer = homeVideoLoopState.activeLayer === 'a' ? 'b' : 'a';

    if (!homeVideoLoopState.fallbackLoop && active.duration > 0 && isFinite(active.duration)) {
      const dur = active.duration;
      if (dur <= 0.8) {
        homeVideoLoopState.fallbackLoop = true;
        active.loop = true;
      } else {
        const fadeDur = Math.min(1.5, Math.max(0.45, dur * 0.22));
        const fadeStart = dur - fadeDur;

        if (!homeVideoLoopState.isCrossfading && active.currentTime >= fadeStart && !active.paused) {
          homeVideoLoopState.isCrossfading = true;
          try { standby.currentTime = 0; } catch (e) {}
          standby.style.opacity = '0';
          standby.style.zIndex = '2';
          active.style.zIndex = '1';
          standby.play().catch(() => {
            homeVideoLoopState.fallbackLoop = true;
            active.loop = true;
            homeVideoLoopState.isCrossfading = false;
          });
        }

        if (homeVideoLoopState.isCrossfading) {
          const elapsed = Math.max(active.currentTime - fadeStart, standby.currentTime);
          const progress = Math.min(1, Math.max(0, elapsed / fadeDur));
          const eased = progress * progress * (3 - 2 * progress);
          standby.style.opacity = eased.toFixed(4);
          if (progress >= 1 || active.ended) {
            completeSwap(active, standby, nextLayer);
          }
        }
      }
    }

    homeVideoLoopState.rafId = requestAnimationFrame(tick);
  };

  homeVideoLoopState.rafId = requestAnimationFrame(tick);
}

async function handleHomeHoloImageUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';

  const serverUrl = await tryUploadFileToServer(file);
  if (serverUrl) {
    appState.data.config.homeHoloImage = serverUrl;
    saveData();
    updateHoloAdminControls();
    if (appState.currentView === 'home') renderView();
    return;
  }

  const reader = new FileReader();
  reader.onload = (evt) => {
    const isTransparentType = /image\/(png|webp|svg\+xml|gif)/i.test(file.type || '');
    if (file.type === 'image/svg+xml') {
      appState.data.config.homeHoloImage = evt.target.result;
      saveData();
      updateHoloAdminControls();
      if (appState.currentView === 'home') renderView();
      return;
    }
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX_W = 900;
      let w = img.width;
      let h = img.height;
      if (w > MAX_W) {
        h *= MAX_W / w;
        w = MAX_W;
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      appState.data.config.homeHoloImage = isTransparentType
        ? canvas.toDataURL('image/png')
        : canvas.toDataURL('image/jpeg', 0.88);
      saveData();
      updateHoloAdminControls();
      if (appState.currentView === 'home') renderView();
    };
    img.src = evt.target.result;
  };
  reader.readAsDataURL(file);
}

function setHomeHoloImageByUrl() {
  const current = appState.data.config.homeHoloImage || '';
  const entered = prompt('Enter image URL or path for the Home HoloCard:', current.startsWith('data:') ? '' : current);
  if (entered === null) return;
  appState.data.config.homeHoloImage = entered.trim();
  saveData();
  updateHoloAdminControls();
  if (appState.currentView === 'home') renderView();
}

function removeHomeHoloImage() {
  appState.data.config.homeHoloImage = '';
  saveData();
  updateHoloAdminControls();
  if (appState.currentView === 'home') renderView();
}

async function handleHomeVideoFileUpload(event, mode) {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';

  let storedUrl = await tryUploadFileToServer(file);
  if (!storedUrl) {
    try {
      storedUrl = await saveFileToIDB(file);
      if (!syncState.serverAvailable && window.location.protocol !== 'file:') {
        alert('Note: Local video files (idb://) are stored ONLY in this browser and will NOT appear on other users\' devices on GitHub Pages. To show background videos on all devices, paste a direct MP4 URL or Google Drive video link instead.');
      }
    } catch (err) {
      storedUrl = URL.createObjectURL(file);
    }
  }

  if (mode === 'dark') {
    appState.data.config.homeVideoDark = storedUrl;
    const input = document.getElementById('f-home-video-dark');
    if (input) input.value = storedUrl;
  } else {
    appState.data.config.homeVideoLight = storedUrl;
    const input = document.getElementById('f-home-video-light');
    if (input) input.value = storedUrl;
  }
  saveData();
  syncHomeBackgroundVideo();
}

function updateHoloAdminControls() {
  const clearBtn = document.getElementById('remove-holo-img-btn');
  if (!clearBtn) return;
  if (appState.data.config?.homeHoloImage) {
    clearBtn.classList.remove('hidden');
  } else {
    clearBtn.classList.add('hidden');
  }
}

let bannerCarouselIndex = 0;
let bannerCarouselTimer = null;

function buildStatsBoxesHtml(idPrefix = 'stats') {
  const stats = appState.data.config?.stats || INITIAL_DATA.config.stats;
  const statsOrder = getLayoutConfig().statsOrder;
  const itemMap = {
    students: {
      key: 'students',
      label: stats.studentsLabel || 'No. of Students',
      value: Math.max(0, parseInt(stats.students ?? 1250, 10) || 0),
      suffix: '+',
      icon: 'fa-user-graduate',
      gradient: 'from-red-500 to-red-700'
    },
    courses: {
      key: 'courses',
      label: stats.coursesLabel || 'Courses',
      value: Math.max(0, parseInt(stats.courses ?? 24, 10) || 0),
      suffix: '+',
      icon: 'fa-book-open-reader',
      gradient: 'from-emerald-500 to-green-700'
    },
    materials: {
      key: 'materials',
      label: stats.materialsLabel || 'Study Materials',
      value: Math.max(0, parseInt(stats.materials ?? 680, 10) || 0),
      suffix: '+',
      icon: 'fa-folder-open',
      gradient: 'from-red-600 to-emerald-600'
    }
  };
  const items = statsOrder.map(k => itemMap[k]).filter(Boolean);

  return `
    <div class="space-y-4">
      ${appState.isAdmin ? `
        <div class="flex justify-end">
          <button type="button" onclick="openModal('editStats')" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow flex items-center gap-1.5 cursor-pointer btn-3d">
            <i class="fa-solid fa-pen"></i> Edit Stats Numbers
          </button>
        </div>
      ` : ''}
      <div class="grid grid-cols-1 md:grid-cols-3 gap-5 class-card-grid">
        ${items.map((item, idx) => `
          <div class="bg-white dark:bg-slate-800/95 rounded-3xl p-6 sm:p-7 border border-slate-200/90 dark:border-slate-700/80 class-card-3d text-center relative">
            <div class="class-card-3d__glare"></div>
            <div class="class-card-3d__body flex flex-col items-center space-y-3">
              ${appState.isAdmin ? `
                <div class="self-end flex items-center gap-1 -mt-2 -mr-2">
                  <button type="button" onclick="movePartInOrder('statsOrder', '${item.key}', -1)" ${idx === 0 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 text-[10px] cursor-pointer" title="Move Left"><i class="fa-solid fa-arrow-left"></i></button>
                  <button type="button" onclick="movePartInOrder('statsOrder', '${item.key}', 1)" ${idx === items.length - 1 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 text-[10px] cursor-pointer" title="Move Right"><i class="fa-solid fa-arrow-right"></i></button>
                </div>
              ` : ''}
              <div class="w-12 h-12 rounded-2xl bg-gradient-to-br ${item.gradient} text-white flex items-center justify-center text-xl shadow-md badge-3d">
                <i class="fa-solid ${item.icon}"></i>
              </div>
              <p class="text-xs sm:text-sm font-subheading font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">${escapeHtml(item.label)}</p>
              <div class="text-4xl sm:text-5xl font-heading font-semibold tracking-tight text-slate-900 dark:text-white tabular-nums">
                <span id="${idPrefix}-count-${idx}" data-count-target="${item.value}" data-count-suffix="${item.suffix}">0${item.suffix}</span>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function initScrollCountAnimations() {
  const counters = document.querySelectorAll('[data-count-target]');
  if (!counters.length) return;

  const animateCounter = (el) => {
    if (el.dataset.animated === 'true') return;
    el.dataset.animated = 'true';
    const target = parseInt(el.dataset.countTarget || '0', 10);
    const suffix = el.dataset.countSuffix || '';
    const duration = 1400;
    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = `${current.toLocaleString()}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = `${target.toLocaleString()}${suffix}`;
    };
    requestAnimationFrame(step);
  };

  if (typeof IntersectionObserver === 'undefined') {
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.25 });

  counters.forEach(el => observer.observe(el));
}

function buildBannerCarouselHtml() {
  const banners = Array.isArray(appState.data.config?.banners) ? appState.data.config.banners.filter(b => b && b.imageUrl) : [];
  if (bannerCarouselIndex >= banners.length) bannerCarouselIndex = 0;

  return `
    <div class="space-y-3">
      ${appState.isAdmin ? `
        <div class="flex justify-end">
          <button type="button" onclick="openModal('editBanners')" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow flex items-center gap-1.5 cursor-pointer btn-3d">
            <i class="fa-solid fa-images"></i> Manage Banners (${banners.length})
          </button>
        </div>
      ` : ''}
      ${banners.length > 0 ? `
        <div id="home-banner-carousel" class="relative w-full overflow-hidden rounded-3xl border border-slate-200/80 dark:border-slate-700/80 shadow-xl bg-slate-900/5 dark:bg-slate-950/30">
          <div id="home-banner-track" class="flex transition-transform duration-700 ease-out" style="transform: translateX(-${bannerCarouselIndex * 100}%);">
            ${banners.map((b, i) => `
              <div class="w-full shrink-0">
                <img src="${escapeAttr(sanitizeUrl(resolveDriveImageUrl(b.imageUrl), { forImage: true }))}" ${buildDriveImgFallbackAttr(b.imageUrl)} loading="lazy" decoding="async" alt="${escapeAttr(b.title || `Banner ${i + 1}`)}" class="w-full h-auto block object-contain" />
              </div>
            `).join('')}
          </div>
          ${banners.length > 1 ? `
            <button type="button" onclick="stepBannerSlide(-1)" aria-label="Previous Banner" class="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center text-xs backdrop-blur-sm transition cursor-pointer">
              <i class="fa-solid fa-chevron-left"></i>
            </button>
            <button type="button" onclick="stepBannerSlide(1)" aria-label="Next Banner" class="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center text-xs backdrop-blur-sm transition cursor-pointer">
              <i class="fa-solid fa-chevron-right"></i>
            </button>
            <div class="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/35 backdrop-blur-sm">
              ${banners.map((_, idx) => `
                <button type="button" data-banner-dot="${idx}" onclick="goToBannerSlide(${idx})" aria-label="Banner ${idx + 1}" class="w-2 h-2 rounded-full transition cursor-pointer ${idx === bannerCarouselIndex ? 'bg-white scale-110' : 'bg-white/45 hover:bg-white/75'}"></button>
              `).join('')}
            </div>
          ` : ''}
        </div>
      ` : (appState.isAdmin ? `
        <div class="p-8 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-500">
          No banners added yet. Click <strong>Manage Banners</strong> above to add wide banner images.
        </div>
      ` : '')}
    </div>
  `;
}

function updateBannerCarouselDom() {
  const track = document.getElementById('home-banner-track');
  if (track) track.style.transform = `translateX(-${bannerCarouselIndex * 100}%)`;
  document.querySelectorAll('[data-banner-dot]').forEach(dot => {
    const idx = parseInt(dot.dataset.bannerDot || '0', 10);
    dot.className = `w-2 h-2 rounded-full transition cursor-pointer ${idx === bannerCarouselIndex ? 'bg-white scale-110' : 'bg-white/45 hover:bg-white/75'}`;
  });
}

function stepBannerSlide(delta) {
  const banners = Array.isArray(appState.data.config?.banners) ? appState.data.config.banners.filter(b => b && b.imageUrl) : [];
  if (banners.length <= 1) return;
  bannerCarouselIndex = (bannerCarouselIndex + delta + banners.length) % banners.length;
  updateBannerCarouselDom();
}

function goToBannerSlide(idx) {
  const banners = Array.isArray(appState.data.config?.banners) ? appState.data.config.banners.filter(b => b && b.imageUrl) : [];
  if (!banners.length) return;
  bannerCarouselIndex = Math.max(0, Math.min(banners.length - 1, idx));
  updateBannerCarouselDom();
}

function initBannerCarousel() {
  if (bannerCarouselTimer) {
    clearInterval(bannerCarouselTimer);
    bannerCarouselTimer = null;
  }
  const carousel = document.getElementById('home-banner-carousel');
  const banners = Array.isArray(appState.data.config?.banners) ? appState.data.config.banners.filter(b => b && b.imageUrl) : [];
  if (!carousel || banners.length <= 1) return;
  bannerCarouselTimer = setInterval(() => {
    if (document.visibilityState === 'visible' && !carousel.matches(':hover')) {
      stepBannerSlide(1);
    }
  }, 3000);
}

function buildClassesVerticalScrollHtml() {
  const classes = Array.isArray(appState.data.classes) ? appState.data.classes : [];
  if (!classes.length) return '';

  const renderBtnList = (suffix) => classes.map((cls, idx) => `
    <button type="button" onclick="navigateTo('mediums', '${escapeAttr(cls.id)}')" class="w-full px-4 sm:px-5 py-3.5 sm:py-4 rounded-2xl bg-white dark:bg-slate-800/95 hover:bg-emerald-600 hover:text-white border border-slate-200/90 dark:border-slate-700/80 shadow-sm flex items-center justify-between gap-3 sm:gap-4 transition group cursor-pointer class-card-3d__cta" aria-label="Open ${escapeAttr(cls.name)} (${suffix})">
      <div class="flex items-center gap-3 sm:gap-3.5 text-left min-w-0">
        <span class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-red-50 dark:bg-slate-700 group-hover:bg-white/20 text-red-600 dark:text-red-300 group-hover:text-white flex items-center justify-center font-extrabold text-sm shrink-0">
          ${idx + 1}
        </span>
        <div class="min-w-0">
          <div class="text-sm sm:text-base font-subheading font-semibold text-slate-900 dark:text-white group-hover:text-white truncate">${escapeHtml(cls.name)}</div>
          <div class="text-xs text-slate-500 dark:text-slate-400 group-hover:text-white/80 truncate">${escapeHtml(cls.description || `${cls.mediums?.length || 0} Mediums Available`)}</div>
        </div>
      </div>
      <span class="px-2.5 sm:px-3 py-1.5 rounded-xl bg-emerald-500/10 group-hover:bg-white/20 text-emerald-700 dark:text-emerald-300 group-hover:text-white text-[11px] sm:text-xs font-bold flex items-center gap-1.5 shrink-0">
        Open <i class="fa-solid fa-arrow-right text-[10px]"></i>
      </span>
    </button>
  `).join('');

  return `
    <div class="bg-white/85 dark:bg-slate-800/85 backdrop-blur-md rounded-3xl p-5 sm:p-8 border border-slate-200/90 dark:border-slate-700/80 shadow-lg space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 text-red-600 dark:text-red-300 text-[11px] font-bold mb-1.5">
            <i class="fa-solid fa-bolt"></i> Quick Class Access
          </span>
          <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">Jump Directly to Any Class</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">Hover or tap to pause &amp; select a class directly</p>
        </div>
        <button type="button" onclick="scrollToSection('portal-overview')" class="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-emerald-600 hover:text-white text-xs font-bold transition self-start sm:self-auto cursor-pointer">
          View All Cards
        </button>
      </div>
      <div class="class-vertical-marquee-viewport relative h-56 sm:h-64 overflow-hidden rounded-2xl border border-slate-200/70 dark:border-slate-700/70 bg-slate-50/70 dark:bg-slate-900/50 p-3">
        <div class="class-vertical-marquee-track space-y-3">
          <div class="space-y-3">${renderBtnList('a')}</div>
          <div class="space-y-3" aria-hidden="true">${renderBtnList('b')}</div>
        </div>
      </div>
    </div>
  `;
}

function buildWelcomeBlockHtml({ showAboutButton = false, showAdminEdit = false } = {}) {
  const cfg = appState.data.config || {};
  const w = cfg.welcome || INITIAL_DATA.config.welcome;
  const photo = sanitizeUrl(w.photoUrl || '', { forImage: true });
  const layout = getLayoutConfig();
  const partsOrder = layout.welcomePartsOrder;
  const contentOrder = layout.welcomeContentPartsOrder;

  const mediaCol = `
    <div class="lg:col-span-5">
      ${photo ? `
        <div class="rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-lg bg-slate-100 dark:bg-slate-900">
          <img src="${escapeAttr(sanitizeUrl(resolveDriveImageUrl(photo), { forImage: true }))}" ${buildDriveImgFallbackAttr(photo)} loading="lazy" decoding="async" alt="${escapeAttr(w.title || 'Welcome')}" class="w-full h-auto object-cover block" />
        </div>
      ` : `
        <div class="aspect-[4/3] rounded-2xl bg-gradient-to-br from-emerald-600 to-red-600 text-white flex flex-col items-center justify-center p-6 text-center shadow-lg">
          <i class="fa-solid fa-graduation-cap text-5xl mb-3"></i>
          <span class="font-extrabold text-lg">${escapeHtml(cfg.brandName || 'New GURUKULAM')}</span>
        </div>
      `}
    </div>
  `;

  const contentPartMap = {
    badge: `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold">
          <i class="fa-solid fa-hand-sparkles"></i> ${escapeHtml(w.badge || 'Welcome')}
        </span>
        ${appState.isAdmin ? `
          <div class="flex flex-wrap items-center gap-1.5">
            <button type="button" onclick="swapPartOrder('welcomePartsOrder', 0, 1)" class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 text-[11px] font-semibold cursor-pointer" title="Swap Image & Text Side">
              <i class="fa-solid fa-arrows-left-right"></i> Swap Sides
            </button>
            ${showAdminEdit ? `
              <button type="button" onclick="openModal('editWelcome')" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow flex items-center gap-1.5 cursor-pointer btn-3d">
                <i class="fa-solid fa-pen"></i> Edit Welcome
              </button>
            ` : ''}
          </div>
        ` : ''}
      </div>
    `,
    title: `<h2 class="text-2xl sm:text-3xl font-heading font-semibold text-slate-900 dark:text-white tracking-tight">${escapeHtml(w.title || 'Welcome to New GURUKULAM')}</h2>`,
    text: `<p class="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">${escapeHtml(w.text || '')}</p>`,
    button: showAboutButton ? `
      <div class="pt-2">
        <button type="button" onclick="scrollToSection('about-section')" class="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-red-600 hover:from-emerald-700 hover:to-red-700 text-white font-bold text-xs sm:text-sm shadow-md flex items-center gap-2 cursor-pointer btn-3d">
          <span>Explore About Us</span> <i class="fa-solid fa-arrow-right text-xs"></i>
        </button>
      </div>
    ` : ''
  };

  const contentCol = `
    <div class="lg:col-span-7 space-y-4">
      ${contentOrder.map(pKey => contentPartMap[pKey] || '').join('')}
    </div>
  `;

  const colsMap = { media: mediaCol, content: contentCol };

  return `
    <div class="bg-white dark:bg-slate-800/95 rounded-3xl p-5 sm:p-8 lg:p-10 border border-slate-200/90 dark:border-slate-700/80 class-card-3d">
      <div class="class-card-3d__glare"></div>
      <div class="class-card-3d__body grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
        ${partsOrder.map(k => colsMap[k] || '').join('')}
      </div>
    </div>
  `;
}

function buildTopStudentsHtml() {
  const students = Array.isArray(appState.data.config?.topStudents) ? appState.data.config.topStudents.filter(Boolean) : [];
  if (!students.length && !appState.isAdmin) return '';

  const renderCards = (dupSuffix) => students.map((s, idx) => {
    const safeImg = sanitizeUrl(resolveDriveImageUrl(s.imageUrl), { forImage: true });
    return `
    <div class="w-44 sm:w-56 shrink-0 bg-white dark:bg-slate-800/95 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 overflow-hidden shadow-md">
      <div class="w-full aspect-square bg-slate-100 dark:bg-slate-900 overflow-hidden">
        ${safeImg
          ? `<img src="${escapeAttr(safeImg)}" ${buildDriveImgFallbackAttr(s.imageUrl)} loading="lazy" decoding="async" alt="${escapeAttr(s.name || `Student ${idx + 1} (${dupSuffix})`)}" class="w-full h-full object-cover" />`
          : `<div class="w-full h-full flex items-center justify-center text-4xl text-emerald-500"><i class="fa-solid fa-user-graduate"></i></div>`
        }
      </div>
      <div class="p-3.5 text-center space-y-1">
        <h3 class="text-sm font-extrabold text-slate-900 dark:text-white truncate">${escapeHtml(s.name || 'Top Achiever')}</h3>
        <p class="text-[11px] font-semibold text-red-600 dark:text-red-400 truncate">${escapeHtml(s.achievement || '')}</p>
      </div>
    </div>
  `;
  }).join('');

  return `
    <div class="space-y-5">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
        <div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-300 text-[11px] font-bold mb-1.5">
            <i class="fa-solid fa-trophy"></i> Pride of New GURUKULAM
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Our Top Students</h2>
        </div>
        ${appState.isAdmin ? `
          <button type="button" onclick="openModal('editTopStudents')" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow flex items-center gap-1.5 cursor-pointer btn-3d">
            <i class="fa-solid fa-pen"></i> Manage Top Students
          </button>
        ` : ''}
      </div>
      ${students.length > 0 ? `
        <div class="students-marquee-viewport w-full overflow-hidden py-2">
          <div class="students-marquee-track gap-4 px-4">
            <div class="flex gap-4">${renderCards('a')}</div>
            <div class="flex gap-4" aria-hidden="true">${renderCards('b')}</div>
          </div>
        </div>
      ` : ''}
    </div>
  `;
}

function buildWhyChooseUsHtml(showAdminBtn = false) {
  const items = Array.isArray(appState.data.config?.whyChooseUs) ? appState.data.config.whyChooseUs.filter(Boolean) : INITIAL_DATA.config.whyChooseUs;
  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
        <div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-300 text-[11px] font-bold mb-1.5">
            <i class="fa-solid fa-star"></i> Why Us?
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Why Choose New GURUKULAM?</h2>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">Built around clarity, practice, and measurable student confidence.</p>
        </div>
        ${showAdminBtn && appState.isAdmin ? `
          <button type="button" onclick="openModal('editWhyAndSpecialities')" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow flex items-center gap-1.5 cursor-pointer btn-3d">
            <i class="fa-solid fa-pen"></i> Edit Why Us &amp; Specialities
          </button>
        ` : ''}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 class-card-grid">
        ${items.map((item, idx) => `
          <div class="bg-white dark:bg-slate-800/95 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-700/80 class-card-3d">
            <div class="class-card-3d__glare"></div>
            <div class="class-card-3d__body space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-red-500 to-emerald-600 text-white flex items-center justify-center text-lg shadow badge-3d">
                  <i class="fa-solid ${escapeAttr(sanitizeIconClass(item.icon, 'fa-check-double'))}"></i>
                </div>
                ${appState.isAdmin ? `
                  <div class="flex items-center gap-1">
                    <button type="button" onclick="moveConfigArrayItem('whyChooseUs', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 text-[10px] cursor-pointer" title="Move Left"><i class="fa-solid fa-arrow-left"></i></button>
                    <button type="button" onclick="moveConfigArrayItem('whyChooseUs', ${idx}, 1)" ${idx === items.length - 1 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 text-[10px] cursor-pointer" title="Move Right"><i class="fa-solid fa-arrow-right"></i></button>
                  </div>
                ` : ''}
              </div>
              <h3 class="text-base font-extrabold text-slate-900 dark:text-white">${escapeHtml(item.title)}</h3>
              <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(item.description)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function buildOurSpecialitiesHtml() {
  const items = Array.isArray(appState.data.config?.ourSpecialities) ? appState.data.config.ourSpecialities.filter(Boolean) : INITIAL_DATA.config.ourSpecialities;
  return `
    <div class="space-y-6">
      <div>
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold mb-1.5">
          <i class="fa-solid fa-gem"></i> Our Specialities
        </span>
        <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Our Specialities &amp; Facilities</h2>
        <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">Modern learning tools engineered for deeper understanding and exam readiness.</p>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 class-card-grid">
        ${items.map((item, idx) => `
          <div class="bg-white dark:bg-slate-800/95 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-700/80 class-card-3d">
            <div class="class-card-3d__glare"></div>
            <div class="class-card-3d__body space-y-3">
              <div class="flex items-start justify-between gap-2">
                <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-500 to-green-700 text-white flex items-center justify-center text-lg shadow badge-3d">
                  <i class="fa-solid ${escapeAttr(sanitizeIconClass(item.icon, 'fa-sparkles'))}"></i>
                </div>
                ${appState.isAdmin ? `
                  <div class="flex items-center gap-1">
                    <button type="button" onclick="moveConfigArrayItem('ourSpecialities', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 text-[10px] cursor-pointer" title="Move Left"><i class="fa-solid fa-arrow-left"></i></button>
                    <button type="button" onclick="moveConfigArrayItem('ourSpecialities', ${idx}, 1)" ${idx === items.length - 1 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 text-[10px] cursor-pointer" title="Move Right"><i class="fa-solid fa-arrow-right"></i></button>
                  </div>
                ` : ''}
              </div>
              <h3 class="text-base font-extrabold text-slate-900 dark:text-white">${escapeHtml(item.title)}</h3>
              <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(item.description)}</p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function buildSuccessStoriesHtml() {
  const stories = (Array.isArray(appState.data.config?.successStories) ? appState.data.config.successStories.filter(Boolean) : INITIAL_DATA.config.successStories).slice(0, 3);
  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
        <div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold mb-1.5">
            <i class="fa-solid fa-award"></i> Student Voices
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Success Stories</h2>
        </div>
        ${appState.isAdmin ? `
          <button type="button" onclick="openModal('editSuccessStories')" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow flex items-center gap-1.5 cursor-pointer btn-3d">
            <i class="fa-solid fa-pen"></i> Edit 3 Success Stories
          </button>
        ` : ''}
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 class-card-grid">
        ${stories.map((st, idx) => {
          const safeStoryImg = sanitizeUrl(resolveDriveImageUrl(st.imageUrl), { forImage: true });
          return `
          <div class="bg-white dark:bg-slate-800/95 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-700/80 class-card-3d flex flex-col justify-between">
            <div class="class-card-3d__glare"></div>
            <div class="class-card-3d__body space-y-4">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-3.5 min-w-0">
                  <div class="w-14 h-14 rounded-2xl overflow-hidden shrink-0 border-2 border-emerald-500/40 bg-slate-100 dark:bg-slate-900">
                    ${safeStoryImg
                      ? `<img src="${escapeAttr(safeStoryImg)}" ${buildDriveImgFallbackAttr(st.imageUrl)} loading="lazy" decoding="async" alt="${escapeAttr(st.name)}" class="w-full h-full object-cover" />`
                      : `<div class="w-full h-full flex items-center justify-center text-emerald-600 text-xl"><i class="fa-solid fa-user-graduate"></i></div>`
                    }
                  </div>
                  <div class="min-w-0">
                    <h3 class="text-base font-extrabold text-slate-900 dark:text-white truncate">${escapeHtml(st.name || 'Student')}</h3>
                    <p class="text-xs font-semibold text-red-600 dark:text-red-400 truncate">${escapeHtml(st.details || '')}</p>
                  </div>
                </div>
                ${appState.isAdmin ? `
                  <div class="flex items-center gap-1 shrink-0">
                    <button type="button" onclick="moveConfigArrayItem('successStories', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 text-[10px] cursor-pointer" title="Move Left"><i class="fa-solid fa-arrow-left"></i></button>
                    <button type="button" onclick="moveConfigArrayItem('successStories', ${idx}, 1)" ${idx === stories.length - 1 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 text-[10px] cursor-pointer" title="Move Right"><i class="fa-solid fa-arrow-right"></i></button>
                  </div>
                ` : ''}
              </div>
              <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed italic">
                &ldquo;${escapeHtml(st.story || '')}&rdquo;
              </p>
            </div>
          </div>
        `;
        }).join('')}
      </div>
    </div>
  `;
}

function buildSocialVideoEmbedHtml(item) {
  const rawUrl = sanitizeUrl(item?.url || '', { forImage: false, allowIdb: false, allowBlob: false });
  if (!rawUrl) {
    return `
      <div class="aspect-video w-full rounded-2xl bg-slate-100 dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center text-slate-400 text-xs p-4 text-center">
        <i class="fa-solid fa-clapperboard text-2xl mb-2"></i>
        <span>Paste a YouTube, Instagram, Facebook, X, or MP4 link in Admin</span>
      </div>
    `;
  }
  const ytId = extractYouTubeId(rawUrl);
  if (ytId) {
    return `
      <div class="aspect-video w-full rounded-2xl overflow-hidden bg-black">
        <iframe src="https://www.youtube.com/embed/${escapeAttr(ytId)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="w-full h-full border-0"></iframe>
      </div>
    `;
  }
  if (isGoogleDriveUrl(rawUrl)) {
    return `
      <div class="aspect-video w-full rounded-2xl overflow-hidden bg-black">
        <iframe src="${escapeAttr(sanitizeUrl(resolveDriveEmbedUrl(rawUrl), { forImage: false, allowIdb: false, allowBlob: false }))}" allow="autoplay; fullscreen" allowfullscreen class="w-full h-full border-0"></iframe>
      </div>
    `;
  }
  if (/\.(mp4|webm|mov)(\?|$)/i.test(rawUrl)) {
    return `
      <div class="aspect-video w-full rounded-2xl overflow-hidden bg-black">
        <video controls preload="metadata" src="${escapeAttr(rawUrl)}" class="w-full h-full object-contain"></video>
      </div>
    `;
  }
  if (/instagram\.com\/(?:p|reel|tv)\/([a-zA-Z0-9_-]+)/i.test(rawUrl)) {
    const m = rawUrl.match(/instagram\.com\/(?:p|reel|tv)\/([a-zA-Z0-9_-]+)/i);
    return `
      <div class="aspect-video w-full rounded-2xl overflow-hidden bg-slate-900">
        <iframe src="https://www.instagram.com/p/${escapeAttr(m[1])}/embed" allowfullscreen class="w-full h-full border-0"></iframe>
      </div>
    `;
  }
  if (/facebook\.com|fb\.watch/i.test(rawUrl)) {
    return `
      <div class="aspect-video w-full rounded-2xl overflow-hidden bg-slate-900">
        <iframe src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(rawUrl)}&show_text=false" allowfullscreen class="w-full h-full border-0"></iframe>
      </div>
    `;
  }
  return `
    <a href="${escapeAttr(rawUrl)}" target="_blank" rel="noopener noreferrer" class="aspect-video w-full rounded-2xl bg-gradient-to-br from-slate-800 to-slate-950 text-white flex flex-col items-center justify-center gap-2 p-4 hover:opacity-95 transition">
      <i class="fa-solid fa-play-circle text-4xl text-red-400"></i>
      <span class="text-xs font-bold">Watch Video on ${escapeHtml(item.platform || 'Social Media')}</span>
    </a>
  `;
}

function buildSocialVideosHtml() {
  const videos = Array.isArray(appState.data.config?.socialVideos) ? appState.data.config.socialVideos.filter(Boolean) : [];
  if (!videos.length && !appState.isAdmin) return '';
  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
        <div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-300 text-[11px] font-bold mb-1.5">
            <i class="fa-solid fa-video"></i> Social Media Feed
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Social Media Videos</h2>
        </div>
        ${appState.isAdmin ? `
          <button type="button" onclick="openModal('editSocialVideos')" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow flex items-center gap-1.5 cursor-pointer btn-3d">
            <i class="fa-solid fa-pen"></i> Manage Social Videos
          </button>
        ` : ''}
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 class-card-grid">
        ${videos.map((v, idx) => {
          const safeVideoHref = sanitizeUrl(v.url || '', { forImage: false, allowIdb: false, allowBlob: false });
          return `
          <div class="bg-white dark:bg-slate-800/95 rounded-3xl p-4 border border-slate-200/90 dark:border-slate-700/80 class-card-3d space-y-3">
            <div class="class-card-3d__glare"></div>
            <div class="class-card-3d__body space-y-3">
              ${buildSocialVideoEmbedHtml(v)}
              <div class="flex items-center justify-between gap-2 px-1">
                <h3 class="text-sm font-extrabold text-slate-900 dark:text-white truncate">${escapeHtml(v.title || 'Featured Video')}</h3>
                <div class="flex items-center gap-1.5 shrink-0">
                  ${appState.isAdmin ? `
                    <button type="button" onclick="moveConfigArrayItem('socialVideos', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 text-[10px] cursor-pointer"><i class="fa-solid fa-arrow-left"></i></button>
                    <button type="button" onclick="moveConfigArrayItem('socialVideos', ${idx}, 1)" ${idx === videos.length - 1 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 text-[10px] cursor-pointer"><i class="fa-solid fa-arrow-right"></i></button>
                  ` : ''}
                  ${safeVideoHref ? `<a href="${escapeAttr(safeVideoHref)}" target="_blank" rel="noopener noreferrer" class="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline shrink-0">${escapeHtml(v.platform || 'Open')} <i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}
                </div>
              </div>
            </div>
          </div>
        `;
        }).join('')}
      </div>
    </div>
  `;
}

async function importGooglePlaces5StarReviews() {
  const placeId = (document.getElementById('f-gr-place-id')?.value || '').trim();
  const apiKey = (document.getElementById('f-gr-api-key')?.value || '').trim();
  const statusEl = document.getElementById('f-gr-import-status');
  if (!placeId || !apiKey) {
    alert('Enter both Google Place ID and Google Places API Key to import live reviews.');
    return;
  }
  if (statusEl) {
    statusEl.className = 'text-[11px] text-emerald-400 font-semibold';
    statusEl.textContent = 'Fetching 5-star reviews from Google Places API...';
    statusEl.classList.remove('hidden');
  }
  try {
    const resp = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?fields=reviews,googleMapsUri&key=${encodeURIComponent(apiKey)}`);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    if (data.googleMapsUri && document.getElementById('f-gr-place-url')) {
      document.getElementById('f-gr-place-url').value = data.googleMapsUri;
    }
    const fiveStar = (Array.isArray(data.reviews) ? data.reviews : [])
      .filter(r => Number(r.rating) === 5)
      .map((r, i) => ({
        id: 'gr-api-' + Date.now() + '-' + i,
        author: r.authorAttribution?.displayName || 'Google User',
        time: r.relativePublishTimeDescription || 'Google Maps',
        text: r.text?.text || r.originalText?.text || '',
        rating: 5
      }))
      .filter(r => r.text);

    const list = document.getElementById('modal-reviews-list');
    if (list && fiveStar.length > 0) {
      list.innerHTML = fiveStar.map((r, idx) => renderReviewRowHtml(idx, r)).join('');
    }
    if (statusEl) {
      statusEl.className = 'text-[11px] text-emerald-500 font-semibold';
      statusEl.textContent = `Imported ${fiveStar.length} 5-star review(s) from Google Maps! Click Save / Submit to publish.`;
    }
  } catch (err) {
    if (statusEl) {
      statusEl.className = 'text-[11px] text-red-500 font-semibold';
      statusEl.textContent = `Could not import reviews (${err.message}). Verify Place ID, Places API (New) enabled, and HTTP referrer permissions.`;
    }
  }
}

function buildGoogleReviewsHtml() {
  const gr = appState.data.config?.googleReviews || INITIAL_DATA.config.googleReviews;
  const fiveStarOnly = (Array.isArray(gr.items) ? gr.items : []).filter(r => r && Number(r.rating) === 5);

  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
        <div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold mb-1.5">
            <i class="fa-brands fa-google"></i> Google Maps 5-Star Reviews
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">What Students &amp; Parents Say</h2>
        </div>
        <div class="flex flex-wrap items-center gap-2">
          ${sanitizeUrl(gr.placeUrl || '', { forImage: false, allowIdb: false, allowBlob: false }) ? `
            <a href="${escapeAttr(sanitizeUrl(gr.placeUrl, { forImage: false, allowIdb: false, allowBlob: false }))}" target="_blank" rel="noopener noreferrer" class="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-emerald-500 flex items-center gap-1.5 transition">
              <i class="fa-solid fa-location-dot text-red-500"></i> View on Google Maps
            </a>
          ` : ''}
          ${appState.isAdmin ? `
            <button type="button" onclick="openModal('editGoogleReviews')" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow flex items-center gap-1.5 cursor-pointer btn-3d">
              <i class="fa-solid fa-pen"></i> Manage 5-Star Reviews
            </button>
          ` : ''}
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 class-card-grid">
        ${fiveStarOnly.map((rev, idx) => `
          <div class="bg-white dark:bg-slate-800/95 rounded-3xl p-6 border border-slate-200/90 dark:border-slate-700/80 class-card-3d flex flex-col justify-between">
            <div class="class-card-3d__glare"></div>
            <div class="class-card-3d__body space-y-3">
              <div class="flex items-center justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  <div class="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-red-600 text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                    ${escapeHtml((rev.author || 'G').trim().charAt(0).toUpperCase())}
                  </div>
                  <div class="min-w-0">
                    <div class="text-sm font-extrabold text-slate-900 dark:text-white truncate">${escapeHtml(rev.author || 'Google User')}</div>
                    <div class="text-[11px] text-slate-400">${escapeHtml(rev.time || 'Verified Review')}</div>
                  </div>
                </div>
                <div class="flex items-center gap-1 shrink-0">
                  ${appState.isAdmin ? `
                    <button type="button" onclick="moveConfigArrayItem('googleReviews.items', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 text-[10px] cursor-pointer"><i class="fa-solid fa-arrow-left"></i></button>
                    <button type="button" onclick="moveConfigArrayItem('googleReviews.items', ${idx}, 1)" ${idx === fiveStarOnly.length - 1 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 disabled:opacity-30 text-[10px] cursor-pointer"><i class="fa-solid fa-arrow-right"></i></button>
                  ` : ''}
                  <i class="fa-brands fa-google text-slate-400 text-base shrink-0"></i>
                </div>
              </div>
              <div class="flex items-center gap-1 text-amber-400 text-xs">
                <i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i><i class="fa-solid fa-star"></i>
                <span class="ml-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">5.0</span>
              </div>
              <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">&ldquo;${escapeHtml(rev.text || '')}&rdquo;</p>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function getCampusLocationMeta() {
  const coords = appState.data.config?.locationCoords || INITIAL_DATA.config.locationCoords;
  const lat = String(coords?.lat || '10.701390').trim();
  const lng = String(coords?.lng || '76.740577').trim();
  const dmsLat = String(coords?.dmsLat || "N 10° 42' 5.003''").trim();
  const dmsLng = String(coords?.dmsLng || "E 76° 44' 26.078''").trim();
  return {
    lat,
    lng,
    dmsLat,
    dmsLng,
    mapsUrl: `https://www.google.com/maps?q=${encodeURIComponent(lat + ',' + lng)}`,
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(lat + ',' + lng)}`,
    embedUrl: `https://maps.google.com/maps?q=${encodeURIComponent(lat + ',' + lng)}&z=15&output=embed`
  };
}

function buildCampusLocationCardHtml() {
  const ui = appState.data.config?.uiTexts || {};
  const loc = getCampusLocationMeta();
  const addressText = (ui.aboutLocation || `${loc.dmsLat}, ${loc.dmsLng} (${loc.lat}, ${loc.lng})`).trim();

  return `
    <div id="campus-location-card" class="bg-white dark:bg-slate-800/95 rounded-3xl p-5 sm:p-8 border border-slate-200/90 dark:border-slate-700/80 shadow-xl">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div class="lg:col-span-5 space-y-4">
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-300 text-[11px] font-bold">
            <i class="fa-solid fa-location-dot"></i> Campus Location • Chittur
          </span>
          <h3 class="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Find Us on Google Maps</h3>
          <p class="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(addressText)}</p>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5 text-xs">
            <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2">
              <span class="font-bold text-slate-500 dark:text-slate-400">Latitude</span>
              <span class="font-mono font-bold text-slate-900 dark:text-white">${escapeHtml(loc.lat)} / ${escapeHtml(loc.dmsLat)}</span>
            </div>
            <div class="p-3 rounded-2xl bg-slate-50 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between gap-2">
              <span class="font-bold text-slate-500 dark:text-slate-400">Longitude</span>
              <span class="font-mono font-bold text-slate-900 dark:text-white">${escapeHtml(loc.lng)} / ${escapeHtml(loc.dmsLng)}</span>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2.5 pt-1">
            <a href="${escapeAttr(loc.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-red-600 hover:from-emerald-700 hover:to-red-700 text-white text-xs font-extrabold shadow-md flex items-center gap-2 transition btn-3d">
              <i class="fa-solid fa-map-location-dot"></i> Open in Google Maps
            </a>
            <a href="${escapeAttr(loc.directionsUrl)}" target="_blank" rel="noopener noreferrer" class="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 text-slate-800 dark:text-white text-xs font-bold flex items-center gap-2 transition btn-3d">
              <i class="fa-solid fa-diamond-turn-right text-emerald-500"></i> Get Directions
            </a>
          </div>
        </div>
        <div class="lg:col-span-7">
          <div class="w-full h-64 sm:h-72 lg:h-80 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-inner bg-slate-100 dark:bg-slate-900">
            <iframe
              title="New GURUKULAM Chittur Campus Location Map"
              src="${escapeAttr(loc.embedUrl)}"
              loading="lazy"
              referrerpolicy="no-referrer-when-downgrade"
              class="w-full h-full border-0">
            </iframe>
          </div>
        </div>
      </div>
    </div>
  `;
}

function buildAboutSectionHtml() {
  const cfg = appState.data.config || {};
  const ui = cfg.uiTexts || {};
  const badge = ui.aboutBadge || 'About Us';
  const title = ui.aboutTitle || 'About New GURUKULAM';
  const description = ui.aboutDescription || '';
  const aboutOrder = getLayoutConfig().aboutPartsOrder;

  const wrapAboutPart = (partKey, idx, html) => {
    if (!appState.isAdmin) return html;
    return `
      <div class="space-y-2">
        <div class="flex justify-end items-center gap-1">
          <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">About Part: ${escapeHtml(partKey)}</span>
          <button type="button" onclick="movePartInOrder('aboutPartsOrder', '${partKey}', -1)" ${idx === 0 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-amber-400/80 text-slate-950 disabled:opacity-30 text-[10px] cursor-pointer" title="Move Part Up"><i class="fa-solid fa-arrow-up"></i></button>
          <button type="button" onclick="movePartInOrder('aboutPartsOrder', '${partKey}', 1)" ${idx === aboutOrder.length - 1 ? 'disabled' : ''} class="w-6 h-6 rounded-lg bg-amber-400/80 text-slate-950 disabled:opacity-30 text-[10px] cursor-pointer" title="Move Part Down"><i class="fa-solid fa-arrow-down"></i></button>
        </div>
        ${html}
      </div>
    `;
  };

  const partsMap = {
    header: `
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div class="max-w-3xl">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold mb-2">
            <i class="fa-solid fa-circle-info"></i> ${escapeHtml(badge)}
          </div>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">${escapeHtml(title)}</h2>
          ${description ? `<p class="text-slate-600 dark:text-slate-300 text-sm sm:text-base mt-2 leading-relaxed">${escapeHtml(description)}</p>` : ''}
        </div>
        ${appState.isAdmin ? `
          <button type="button" onclick="openModal('editAboutSection')" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow-md transition flex items-center gap-2 shrink-0 cursor-pointer btn-3d">
            <i class="fa-solid fa-pen-to-square"></i> Edit About Section
          </button>
        ` : ''}
      </div>
    `,
    welcome: buildWelcomeBlockHtml({ showAboutButton: false, showAdminEdit: true }),
    stats: buildStatsBoxesHtml('about-stats'),
    whyUs: buildWhyChooseUsHtml(true),
    specialities: buildOurSpecialitiesHtml(),
    location: buildCampusLocationCardHtml()
  };

  return `
    <div class="space-y-10 sm:space-y-12">
      ${aboutOrder.map((partKey, idx) => wrapAboutPart(partKey, idx, partsMap[partKey] || '')).join('')}
    </div>
  `;
}

// --- 3D PRODUCT SHOWCASE SECTION (BELOW CLASSES SECTION) ---
let product3dIndex = 0;
let product3dAnimDir = '';

function getWhatsAppProductUrl() {
  const rawPhone = appState.data.config?.uiTexts?.aboutPhone || '+91 8129567800';
  let digits = String(rawPhone).replace(/\D/g, '');
  if (digits.length === 10) digits = '91' + digits;
  if (!digits) digits = '918129567800';
  const text = 'I want to know more about this, New GURUKULAM!';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

function buildProduct3dSectionHtml() {
  const products = Array.isArray(appState.data.config?.products3d) && appState.data.config.products3d.length > 0
    ? appState.data.config.products3d.filter(Boolean)
    : INITIAL_DATA.config.products3d;
  if (product3dIndex >= products.length) product3dIndex = 0;
  if (product3dIndex < 0) product3dIndex = products.length - 1;
  const prod = products[product3dIndex] || INITIAL_DATA.config.products3d[0];
  const safeImg = sanitizeUrl(resolveDriveImageUrl(prod.imageUrl || ''), { forImage: true });
  const partsOrder = getLayoutConfig().product3dPartsOrder;
  const animCls = product3dAnimDir === 'next' ? 'product3d-enter-next' : (product3dAnimDir === 'prev' ? 'product3d-enter-prev' : '');
  product3dAnimDir = '';

  const partMap = {
    titleSide: `
      <div class="lg:col-span-3 space-y-3 text-center lg:text-left order-2 lg:order-none z-10">
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-emerald-200 text-[11px] font-subheading font-medium backdrop-blur-md">
          <i class="fa-solid fa-cube text-red-400"></i> ${escapeHtml(prod.badge || 'Featured Product')}
        </span>
        <h2 class="text-2xl sm:text-3xl lg:text-4xl font-heading font-semibold text-white leading-tight">
          ${escapeHtml(prod.title || 'New GURUKULAM Kit')}
        </h2>
        <div class="inline-flex items-center gap-2 px-3 py-1 rounded-xl bg-black/25 border border-white/15 text-[11px] text-white/85 font-subheading">
          <span>${product3dIndex + 1} / ${products.length}</span>
          <span class="opacity-40">&bull;</span>
          <span>3D Showcase</span>
        </div>
      </div>
    `,
    centerProduct: `
      <div class="lg:col-span-6 flex flex-col items-center justify-center relative order-1 lg:order-none z-10 py-2 sm:py-4">
        <div id="product3d-center-scene" class="product3d-center-scene w-full flex flex-col items-center justify-center">
          <div id="product3d-center-wrap" class="product3d-center-wrap ${animCls} flex flex-col items-center justify-center">
            <div class="product3d-float-bob flex items-center justify-center">
              ${safeImg
                ? `<img src="${escapeAttr(safeImg)}" ${buildDriveImgFallbackAttr(prod.imageUrl || '')} loading="lazy" decoding="async" alt="${escapeAttr(prod.title || 'Product')}" class="product3d-hero-img mx-auto" draggable="false" />`
                : `<div class="w-56 h-64 sm:w-64 sm:h-72 rounded-3xl bg-white/10 border border-white/25 backdrop-blur-md flex flex-col items-center justify-center text-white p-6 text-center shadow-2xl">
                    <i class="fa-solid fa-box-open text-5xl text-emerald-300 mb-3"></i>
                    <span class="text-sm font-subheading">Upload Product Image</span>
                  </div>`
              }
            </div>
            <div class="product3d-pedestal-shadow"></div>
          </div>
        </div>
      </div>
    `,
    descSide: `
      <div class="lg:col-span-3 flex flex-col items-center lg:items-start justify-center order-3 lg:order-none z-10">
        <div class="w-full rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-4 sm:p-5 text-center lg:text-left shadow-xl">
          <p class="product3d-side-text text-sm sm:text-base text-white/90 leading-relaxed whitespace-pre-line">${escapeHtml(prod.sideText || '')}</p>
        </div>
      </div>
    `
  };

  return `
    <div class="space-y-6">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-3">
        <div>
          <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold mb-1.5">
            <i class="fa-solid fa-cubes"></i> Study Kits &amp; Materials
          </span>
          <h2 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">Featured 3D Product</h2>
        </div>
        ${appState.isAdmin ? `
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="swapPartOrder('product3dPartsOrder', 0, 2)" class="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs shadow flex items-center gap-1.5 cursor-pointer btn-3d">
              <i class="fa-solid fa-arrows-left-right"></i> Swap Left/Right Text
            </button>
            <button type="button" onclick="openModal('editProducts3d')" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow flex items-center gap-1.5 cursor-pointer btn-3d">
              <i class="fa-solid fa-pen"></i> Manage 3D Products (${products.length})
            </button>
          </div>
        ` : ''}
      </div>

      <div id="product3d-stage" class="product3d-stage p-5 sm:p-8 lg:p-12">
        ${buildBlankParticlesHtml(12)}

        ${products.length > 1 ? `
          <button type="button" onclick="stepProduct3d(-1)" aria-label="Previous Product" class="absolute left-2.5 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-emerald-600 text-white border border-white/25 backdrop-blur-md flex items-center justify-center text-sm sm:text-base shadow-xl transition transform hover:scale-110 cursor-pointer">
            <i class="fa-solid fa-chevron-left"></i>
          </button>
          <button type="button" onclick="stepProduct3d(1)" aria-label="Next Product" class="absolute right-2.5 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-black/40 hover:bg-red-600 text-white border border-white/25 backdrop-blur-md flex items-center justify-center text-sm sm:text-base shadow-xl transition transform hover:scale-110 cursor-pointer">
            <i class="fa-solid fa-chevron-right"></i>
          </button>
        ` : ''}

        <div class="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 items-center min-h-[340px] sm:min-h-[420px] px-4 sm:px-10">
          ${partsOrder.map(k => partMap[k] || '').join('')}
        </div>

        ${products.length > 1 ? `
          <div class="relative z-20 flex items-center justify-center gap-2 pt-4">
            ${products.map((p, idx) => `
              <button type="button" onclick="goToProduct3d(${idx})" aria-label="Show ${escapeAttr(p.title || `Product ${idx + 1}`)}" class="h-2.5 rounded-full transition-all duration-300 cursor-pointer ${idx === product3dIndex ? 'w-7 bg-emerald-400 shadow' : 'w-2.5 bg-white/40 hover:bg-white/75'}"></button>
            `).join('')}
          </div>
        ` : ''}
      </div>

      <!-- Get Now WhatsApp CTA Button Right Below Product Section -->
      <div class="flex flex-col items-center justify-center pt-1">
        <a href="${escapeAttr(getWhatsAppProductUrl())}" target="_blank" rel="noopener noreferrer" class="px-8 sm:px-10 py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-green-600 to-red-600 hover:from-emerald-700 hover:to-red-700 text-white font-subheading font-semibold text-sm sm:text-base shadow-xl shadow-emerald-600/25 flex items-center gap-3 transition transform hover:-translate-y-0.5 btn-3d">
          <i class="fa-brands fa-whatsapp text-xl"></i>
          <span>Get Now</span>
          <i class="fa-solid fa-arrow-right text-xs"></i>
        </a>
      </div>
    </div>
  `;
}

function stepProduct3d(delta) {
  const products = Array.isArray(appState.data.config?.products3d) && appState.data.config.products3d.length > 0
    ? appState.data.config.products3d.filter(Boolean)
    : INITIAL_DATA.config.products3d;
  if (products.length <= 1) return;
  product3dAnimDir = delta >= 0 ? 'next' : 'prev';
  product3dIndex = (product3dIndex + delta + products.length) % products.length;
  updateProduct3dSectionDom();
}

function goToProduct3d(idx) {
  const products = Array.isArray(appState.data.config?.products3d) && appState.data.config.products3d.length > 0
    ? appState.data.config.products3d.filter(Boolean)
    : INITIAL_DATA.config.products3d;
  if (!products.length || idx === product3dIndex) return;
  product3dAnimDir = idx > product3dIndex ? 'next' : 'prev';
  product3dIndex = Math.max(0, Math.min(products.length - 1, idx));
  updateProduct3dSectionDom();
}

function updateProduct3dSectionDom() {
  const host = document.getElementById('home-product-3d-inner');
  if (!host) return;
  host.innerHTML = buildProduct3dSectionHtml();
  initProduct3dInteractions();
}

function initProduct3dInteractions() {
  const stage = document.getElementById('product3d-stage');
  const wrap = document.getElementById('product3d-center-wrap');
  if (!stage || !wrap || stage.dataset.p3dBound === 'true') return;
  stage.dataset.p3dBound = 'true';

  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 12;
    const ry = (x - 0.5) * 16;
    wrap.style.setProperty('--p3d-rx', `${rx.toFixed(2)}deg`);
    wrap.style.setProperty('--p3d-ry', `${ry.toFixed(2)}deg`);
    wrap.style.setProperty('--p3d-sc', '1.03');
  }, { passive: true });

  stage.addEventListener('pointerleave', () => {
    wrap.style.setProperty('--p3d-rx', '0deg');
    wrap.style.setProperty('--p3d-ry', '0deg');
    wrap.style.setProperty('--p3d-sc', '1');
  });

  let touchStartX = null;
  stage.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) touchStartX = e.touches[0].clientX;
  }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    if (touchStartX === null || !e.changedTouches || !e.changedTouches[0]) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    touchStartX = null;
    if (Math.abs(dx) > 45) {
      stepProduct3d(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
}

function normalizeGoogleFormFieldKey(rawKey) {
  const k = String(rawKey || '').trim();
  if (!k) return '';
  if (/^\d+$/.test(k)) return `entry.${k}`;
  return k;
}

function parseGoogleFormPrefillLink() {
  const rawLink = (document.getElementById('f-gf-prefill-link')?.value || '').trim();
  const statusEl = document.getElementById('f-gf-prefill-status');
  if (!rawLink) return;

  try {
    const parsedUrl = new URL(rawLink);
    const entries = [];
    parsedUrl.searchParams.forEach((val, key) => {
      if (key === 'emailAddress' || /^entry\.\d+$/i.test(key)) {
        entries.push({ key, val: String(val || '').trim() });
      }
    });

    if (entries.length === 0) {
      if (statusEl) {
        statusEl.className = 'text-[11px] text-rose-500 font-semibold';
        statusEl.textContent = 'No entry.xxxx parameters found in that URL. Use Google Forms → ⋮ → Get pre-filled link with sample values.';
        statusEl.classList.remove('hidden');
      }
      return;
    }

    const baseViewUrl = `${parsedUrl.origin}${parsedUrl.pathname}`;
    const urlInput = document.getElementById('f-gf-url');
    if (urlInput && baseViewUrl.includes('docs.google.com/forms')) {
      urlInput.value = baseViewUrl;
    }

    const fieldMatchers = [
      { id: 'f-gf-name', re: /\b(name|student|full)\b/i },
      { id: 'f-gf-email', re: /(@|mail|email)/i },
      { id: 'f-gf-phone', re: /(phone|mobile|tel|\+?\d{7,})/i },
      { id: 'f-gf-district', re: /(district|place|city|loc)/i },
      { id: 'f-gf-course', re: /(course|class|grade|batch)/i }
    ];

    const assigned = new Set();
    const mapped = {};

    entries.forEach(item => {
      if (item.key === 'emailAddress') {
        mapped['f-gf-email'] = 'emailAddress';
        assigned.add(item.key);
      }
    });

    fieldMatchers.forEach(({ id, re }) => {
      if (mapped[id]) return;
      const hit = entries.find(item => !assigned.has(item.key) && re.test(item.val));
      if (hit) {
        mapped[id] = hit.key;
        assigned.add(hit.key);
      }
    });

    const orderedIds = ['f-gf-name', 'f-gf-email', 'f-gf-phone', 'f-gf-district', 'f-gf-course'];
    orderedIds.forEach(id => {
      if (mapped[id]) return;
      const next = entries.find(item => !assigned.has(item.key));
      if (next) {
        mapped[id] = next.key;
        assigned.add(next.key);
      }
    });

    orderedIds.forEach(id => {
      const el = document.getElementById(id);
      if (el && mapped[id]) el.value = mapped[id];
    });

    if (statusEl) {
      statusEl.className = 'text-[11px] text-emerald-500 font-semibold';
      statusEl.textContent = `Detected ${entries.length} Google Form field(s) and mapped them below. Click Save / Submit to apply.`;
      statusEl.classList.remove('hidden');
    }
  } catch (err) {
    if (statusEl) {
      statusEl.className = 'text-[11px] text-rose-500 font-semibold';
      statusEl.textContent = 'Invalid URL. Paste the complete link copied from Google Forms → Get pre-filled link.';
      statusEl.classList.remove('hidden');
    }
  }
}

async function handleInquiryFormSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const name = document.getElementById('inq-name')?.value.trim() || '';
  const email = document.getElementById('inq-email')?.value.trim() || '';
  const phone = document.getElementById('inq-phone')?.value.trim() || '';
  const district = document.getElementById('inq-district')?.value.trim() || '';
  const course = document.getElementById('inq-course')?.value.trim() || '';
  const statusEl = document.getElementById('inq-status');
  const submitBtn = form.querySelector('button[type="submit"]');

  const gf = appState.data.config?.googleForm || INITIAL_DATA.config.googleForm;
  const rawUrl = (gf.url || INITIAL_DATA.config.googleForm.url).trim();
  const formViewUrl = rawUrl.replace(/\/formResponse(\?.*)?$/i, '/viewform');
  const formPostUrl = rawUrl.replace(/\/(viewform|formResponse)(\?.*)?$/i, '/formResponse');

  const keyName = normalizeGoogleFormFieldKey(gf.entryName);
  const keyEmail = normalizeGoogleFormFieldKey(gf.entryEmail);
  const keyPhone = normalizeGoogleFormFieldKey(gf.entryPhone);
  const keyDistrict = normalizeGoogleFormFieldKey(gf.entryDistrict);
  const keyCourse = normalizeGoogleFormFieldKey(gf.entryCourse);

  const pairs = [
    [keyName, name],
    [keyEmail, email],
    [keyPhone, phone],
    [keyDistrict, district],
    [keyCourse, course]
  ];

  const allMapped = pairs.every(([k]) => Boolean(k));
  const someMapped = pairs.some(([k]) => Boolean(k));

  if (allMapped) {
    const params = new URLSearchParams();
    pairs.forEach(([k, v]) => params.append(k, v));

    if (submitBtn) submitBtn.disabled = true;
    if (statusEl) {
      statusEl.className = 'p-3 rounded-xl bg-indigo-500/15 border border-indigo-500/30 text-xs text-indigo-700 dark:text-indigo-200 font-semibold';
      statusEl.textContent = 'Submitting your details to Google Forms...';
      statusEl.classList.remove('hidden');
    }

    try {
      await fetch(formPostUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
        body: params.toString()
      });

      if (statusEl) {
        statusEl.className = 'p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-600 dark:text-emerald-300 font-semibold';
        statusEl.textContent = 'Thank you! Your details have been submitted to Google Forms successfully.';
        statusEl.classList.remove('hidden');
      }
      form.reset();
    } catch (err) {
      const prefillUrl = new URL(formViewUrl);
      prefillUrl.searchParams.set('usp', 'pp_url');
      pairs.forEach(([k, v]) => prefillUrl.searchParams.set(k, v));
      window.open(prefillUrl.toString(), '_blank', 'noopener,noreferrer');
      if (statusEl) {
        statusEl.className = 'p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-300 font-semibold';
        statusEl.innerHTML = `Direct network submit was blocked; opened pre-filled Google Form. <a href="${escapeAttr(prefillUrl.toString())}" target="_blank" rel="noopener noreferrer" class="underline font-bold ml-1">Open Form</a>`;
        statusEl.classList.remove('hidden');
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
    return;
  }

  let targetOpenUrl = formViewUrl;
  if (someMapped) {
    try {
      const prefillUrl = new URL(formViewUrl);
      prefillUrl.searchParams.set('usp', 'pp_url');
      pairs.forEach(([k, v]) => {
        if (k && v) prefillUrl.searchParams.set(k, v);
      });
      targetOpenUrl = prefillUrl.toString();
    } catch (err) {}
  }

  if (statusEl) {
    statusEl.className = 'p-3 rounded-xl bg-amber-500/15 border border-amber-500/30 text-xs text-amber-700 dark:text-amber-200 font-semibold';
    statusEl.innerHTML = appState.isAdmin
      ? `Google Form field IDs (<code>entry.xxx</code>) are not mapped yet. Click <strong>Edit Form, Contact &amp; Social Links</strong> and paste your pre-filled Google Form link for silent direct submission. <a href="${escapeAttr(targetOpenUrl)}" target="_blank" rel="noopener noreferrer" class="underline font-bold ml-1">Open Form</a>`
      : `Opening Google Form to complete your submission... <a href="${escapeAttr(targetOpenUrl)}" target="_blank" rel="noopener noreferrer" class="underline font-bold ml-1">Open Form</a>`;
    statusEl.classList.remove('hidden');
  }
  window.open(targetOpenUrl, '_blank', 'noopener,noreferrer');
}

function renderGlobalBottomSections() {
  const container = document.getElementById('global-bottom-sections');
  if (!container) return;

  const cfg = appState.data.config || {};
  const ui = cfg.uiTexts || {};
  const brand = cfg.brandName || 'New GURUKULAM';
  const sub = cfg.headerSubtitle || 'Learning Portal';
  const phone = (ui.aboutPhone || '+91 8129567800').trim();
  const email = (ui.aboutEmail || 'newgurukulam@gmail.com').trim();
  const locMeta = getCampusLocationMeta();
  const location = (ui.aboutLocation || `${locMeta.dmsLat}, ${locMeta.dmsLng} (${locMeta.lat}, ${locMeta.lng})`).trim();
  const social = cfg.socialLinks || {};
  const coursesList = (appState.data.classes || []).map(c => c.name);
  const layout = getLayoutConfig();

  const socialButtons = [
    { key: 'facebook', label: 'Facebook', icon: 'fa-brands fa-facebook-f', cls: 'bg-[#1877F2] hover:opacity-90', url: social.facebook },
    { key: 'instagram', label: 'Instagram', icon: 'fa-brands fa-instagram', cls: 'bg-gradient-to-tr from-red-600 via-amber-500 to-emerald-600 hover:opacity-90', url: social.instagram },
    { key: 'youtube', label: 'YouTube', icon: 'fa-brands fa-youtube', cls: 'bg-[#FF0000] hover:opacity-90', url: social.youtube },
    { key: 'x', label: 'X', icon: 'fa-brands fa-x-twitter', cls: 'bg-slate-900 dark:bg-slate-700 hover:opacity-90', url: social.x }
  ];

  const inquirySectionHtml = `
    <!-- Details Inquiry Section (Above Global Footer on Every Tab) -->
    <section id="inquiry-details-section" class="w-full py-12 sm:py-16 border-t border-slate-200/80 dark:border-slate-800 bg-emerald-50/60 dark:bg-slate-900/70">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="bg-white dark:bg-slate-800/95 rounded-3xl p-5 sm:p-8 lg:p-10 border border-slate-200/90 dark:border-slate-700/80 shadow-xl">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/25 text-red-600 dark:text-red-300 text-[11px] font-bold mb-1.5">
                <i class="fa-solid fa-paper-plane"></i> Admissions &amp; Course Enquiry
              </span>
              <h2 class="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">Share Your Details</h2>
              <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Fill in your details below and we will guide you to the right course.</p>
            </div>
            ${appState.isAdmin ? `
              <button type="button" onclick="openModal('editFooterAndSocial')" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow flex items-center gap-1.5 self-start cursor-pointer btn-3d">
                <i class="fa-solid fa-pen"></i> Edit Form, Contact &amp; Social Links
              </button>
            ` : ''}
          </div>

          <form onsubmit="handleInquiryFormSubmit(event)" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
            <div>
              <label for="inq-name" class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Name</label>
              <input id="inq-name" type="text" required placeholder="Your Full Name" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label for="inq-email" class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Email</label>
              <input id="inq-email" type="email" required placeholder="you@gmail.com" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label for="inq-phone" class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Phone Number</label>
              <input id="inq-phone" type="tel" required placeholder="+91 98765 43210" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label for="inq-district" class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">District</label>
              <input id="inq-district" type="text" required placeholder="Your District" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500" />
            </div>
            <div>
              <label for="inq-course" class="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1">Course</label>
              <input id="inq-course" list="inq-course-options" type="text" required placeholder="Select or type course" class="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-emerald-500" />
              <datalist id="inq-course-options">
                ${coursesList.map(name => `<option value="${escapeAttr(name)}"></option>`).join('')}
              </datalist>
            </div>
            <div class="sm:col-span-2 lg:col-span-5 flex flex-wrap items-center justify-between gap-3 pt-1">
              <div id="inq-status" class="hidden"></div>
              <button type="submit" class="ml-auto px-7 py-3 rounded-2xl bg-gradient-to-r from-emerald-600 to-red-600 hover:from-emerald-700 hover:to-red-700 text-white font-extrabold text-xs sm:text-sm shadow-lg flex items-center gap-2 cursor-pointer btn-3d">
                <i class="fa-solid fa-paper-plane"></i> Submit Details
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  `;

  const footerCols = {
    brand: `
      <div class="space-y-4">
        <div>
          <h3 class="text-lg brand-title-heading tracking-wide"><span class="text-red-400">${escapeHtml(brand)}</span> <span class="bg-gradient-to-r from-emerald-400 to-green-300 bg-clip-text text-transparent">– ${escapeHtml(sub)}</span></h3>
          <p class="text-xs text-slate-400 mt-1 leading-relaxed">${escapeHtml(ui.homeSubtext || 'Structured lessons, interactive tools, and guided practice for every learner.')}</p>
        </div>
        <div>
          <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">Quick Links</h4>
          <div class="grid grid-cols-2 gap-2 text-xs">
            <button type="button" onclick="scrollToSection('home-section')" class="text-left hover:text-white transition cursor-pointer"><i class="fa-solid fa-angle-right text-emerald-500 mr-1"></i> Home</button>
            <button type="button" onclick="scrollToSection('portal-overview')" class="text-left hover:text-white transition cursor-pointer"><i class="fa-solid fa-angle-right text-red-500 mr-1"></i> Classes &amp; Hubs</button>
            <button type="button" onclick="scrollToSection('home-product-3d-section')" class="text-left hover:text-white transition cursor-pointer"><i class="fa-solid fa-angle-right text-emerald-500 mr-1"></i> 3D Products</button>
            <button type="button" onclick="scrollToSection('extras-section')" class="text-left hover:text-white transition cursor-pointer"><i class="fa-solid fa-angle-right text-red-500 mr-1"></i> Extras / Pomodoro</button>
            <button type="button" onclick="scrollToSection('about-section')" class="text-left hover:text-white transition cursor-pointer"><i class="fa-solid fa-angle-right text-emerald-500 mr-1"></i> About Us</button>
            <button type="button" onclick="document.getElementById('inquiry-details-section')?.scrollIntoView({ behavior: 'smooth' })" class="text-left hover:text-white transition cursor-pointer"><i class="fa-solid fa-angle-right text-red-500 mr-1"></i> Enquiry Form</button>
          </div>
        </div>
      </div>
    `,
    contact: `
      <div class="space-y-3">
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400">Contact Us</h4>
        <div class="space-y-2.5 text-xs sm:text-sm">
          <div class="flex items-start gap-2.5">
            <i class="fa-solid fa-location-dot text-red-400 mt-0.5 w-4 text-center shrink-0"></i>
            <a href="${escapeAttr(locMeta.mapsUrl)}" target="_blank" rel="noopener noreferrer" class="hover:text-white transition leading-relaxed">
              <span>${escapeHtml(location)}</span>
              <span class="block text-[11px] font-mono text-slate-400 mt-0.5">Lat: ${escapeHtml(locMeta.lat)} &bull; Lng: ${escapeHtml(locMeta.lng)}</span>
            </a>
          </div>
          <div class="flex items-center gap-2.5">
            <i class="fa-solid fa-phone text-emerald-400 w-4 text-center"></i>
            <a href="tel:${escapeAttr(phone)}" class="hover:text-white font-semibold transition">${escapeHtml(phone)}</a>
          </div>
          <div class="flex items-center gap-2.5">
            <i class="fa-solid fa-envelope text-red-400 w-4 text-center"></i>
            <a href="mailto:${escapeAttr(email)}" class="hover:text-white font-semibold transition">${escapeHtml(email)}</a>
          </div>
        </div>
        <div class="pt-1 flex flex-wrap items-center gap-2">
          <a href="tel:${escapeAttr(phone)}" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow transition">
            <i class="fa-solid fa-phone"></i> Call Now
          </a>
          <a href="${escapeAttr(locMeta.directionsUrl)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow transition">
            <i class="fa-solid fa-map-location-dot"></i> Open Map
          </a>
        </div>
      </div>
    `,
    social: `
      <div class="space-y-3">
        <h4 class="text-xs font-bold uppercase tracking-wider text-slate-400">Follow Us</h4>
        <p class="text-xs text-slate-400">Connect with our official social media channels for updates, classes, and study tips.</p>
        <div class="flex flex-wrap items-center gap-2.5 pt-1">
          ${socialButtons.map(sb => {
            const href = sanitizeUrl(sb.url || '', { forImage: false, allowIdb: false, allowBlob: false });
            return href
              ? `<a href="${escapeAttr(href)}" target="_blank" rel="noopener noreferrer" aria-label="${sb.label}" title="${sb.label}" class="w-10 h-10 rounded-xl ${sb.cls} text-white flex items-center justify-center text-base shadow-md transition transform hover:-translate-y-0.5"><i class="${sb.icon}"></i></a>`
              : `<button type="button" onclick="${appState.isAdmin ? "openModal('editFooterAndSocial')" : "alert('Social link not configured by admin yet.')"}" aria-label="${sb.label}" title="${sb.label} (Not configured)" class="w-10 h-10 rounded-xl ${sb.cls} opacity-50 text-white flex items-center justify-center text-base shadow-md transition cursor-pointer"><i class="${sb.icon}"></i></button>`;
          }).join('')}
        </div>
      </div>
    `
  };

  const footerSectionHtml = `
    <!-- Global Bottom Footer (Visible on Every Page / Tab) -->
    <footer id="global-site-footer" class="w-full bg-slate-900 dark:bg-slate-950 text-slate-300 border-t border-slate-800 pt-12 pb-24 sm:pb-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-800">
          ${layout.footerColOrder.map(colKey => footerCols[colKey] || '').join('')}
        </div>
        <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>&copy; ${new Date().getFullYear()} <strong class="text-slate-300">${escapeHtml(brand)} – ${escapeHtml(sub)}</strong>. All rights reserved.</span>
          <span>Made by Rohin R.</span>
        </div>
      </div>
    </footer>
  `;

  const bottomMap = { inquiry: inquirySectionHtml, footer: footerSectionHtml };
  container.innerHTML = layout.globalBottomOrder.map(k => bottomMap[k] || '').join('');
}

function buildThinTickerBarHtml({ id, badge = 'Updates', text = '', isHeroBottom = false } = {}) {
  const cleaned = String(text || '')
    .split(/\r?\n|\|/)
    .map(s => s.trim())
    .filter(Boolean)
    .join('   •   ');
  const displayText = cleaned || 'Welcome to New GURUKULAM – Tuition Centre in Chittur';

  const barCls = isHeroBottom
    ? 'w-full h-8 liquid-glass-hero-ticker flex items-center'
    : 'w-full h-8 rounded-full bg-white/90 dark:bg-slate-800/95 text-slate-800 dark:text-slate-100 border border-slate-200/90 dark:border-slate-700/80 shadow-sm flex items-center overflow-hidden';

  const badgeCls = isHeroBottom
    ? 'px-3 h-full liquid-glass-ticker-badge text-white text-[11px] font-medium flex items-center gap-1.5 shrink-0 z-10'
    : 'px-3.5 h-full bg-gradient-to-r from-emerald-600 to-red-600 text-white text-[11px] font-medium flex items-center gap-1.5 shrink-0 z-10';

  const renderSpan = (hidden = false) => `
    <span class="whitespace-nowrap text-xs font-normal tracking-normal px-6 flex items-center gap-4" ${hidden ? 'aria-hidden="true"' : ''}>
      <span>${escapeAttr(displayText)}</span>
      <span class="opacity-40">&bull;</span>
    </span>
  `;

  return `
    <div id="${escapeAttr(id || 'thin-ticker-bar')}" class="${barCls}">
      <div class="${badgeCls}">
        <span class="w-1.5 h-1.5 rounded-full bg-white animate-pulse"></span>
        <span>${escapeAttr(badge)}</span>
      </div>
      <div class="thin-ticker-viewport flex-grow h-full flex items-center min-w-0">
        <div class="thin-ticker-track">
          ${renderSpan(false)}
          ${renderSpan(true)}
          ${renderSpan(true)}
          ${renderSpan(true)}
        </div>
      </div>
      ${appState.isAdmin ? `
        <button type="button" onclick="openModal('editTickers')" class="px-2.5 h-full bg-amber-400 hover:bg-amber-500 text-slate-950 text-[11px] font-medium flex items-center gap-1 shrink-0 cursor-pointer z-10" title="Edit Moving Bar Text">
          <i class="fa-solid fa-pen text-[10px]"></i> Edit
        </button>
      ` : ''}
    </div>
  `;
}

function renderHomeView(container) {
  setMainLayout(true);
  const cfg = appState.data.config || {};
  const ui = cfg.uiTexts || {};
  const holoImg = cfg.homeHoloImage || '';
  const activeVideo = getActiveHomeVideoUrl();
  const heroTickerText = cfg.heroTickerText ?? INITIAL_DATA.config.heroTickerText;
  const updatesTickerText = cfg.updatesTickerText ?? INITIAL_DATA.config.updatesTickerText;
  const layout = getLayoutConfig();
  const sectionOrder = layout.homeSectionOrder;

  const heroTextParts = {
    badge: `
      <div class="inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-emerald-600/15 dark:bg-emerald-500/20 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[11px] sm:text-xs font-subheading font-medium tracking-wide">
        <i class="fa-solid fa-sparkles text-red-500"></i>
        <span>${escapeHtml(ui.homeBadge || 'Smart Interactive Learning')}</span>
      </div>
    `,
    headline: `
      <h1 class="home-hero-title font-heading font-semibold tracking-tight text-slate-900 dark:text-white">
        ${escapeHtml(ui.homeHeadline || 'Learn Smarter. Grow Beyond Limits.')}
      </h1>
    `,
    subtext: `
      <p class="home-hero-subtitle text-slate-700 dark:text-slate-200 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
        ${escapeHtml(ui.homeSubtext || 'Structured lessons, interactive tools, and guided practice for every learner.')}
      </p>
    `,
    buttons: `
      <div class="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 sm:gap-4 pt-1 sm:pt-2">
        <button onclick="scrollToSection('portal-overview')" class="w-full sm:w-auto px-5 py-3 sm:px-7 sm:py-3.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-green-600 to-red-600 hover:from-emerald-700 hover:to-red-700 text-white font-subheading font-semibold text-sm sm:text-base shadow-xl shadow-emerald-600/20 transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2.5 cursor-pointer btn-3d">
          <i class="fa-solid fa-play"></i>
          <span>${escapeHtml(ui.startNowBtn || 'Start Now')}</span>
          <i class="fa-solid fa-arrow-right text-xs"></i>
        </button>

        <button onclick="quickStartClass10()" class="w-full sm:w-auto px-5 py-3 sm:px-7 sm:py-3.5 rounded-2xl bg-white/90 dark:bg-slate-800/90 hover:bg-white dark:hover:bg-slate-800 text-slate-900 dark:text-white border-2 border-red-500/75 font-subheading font-semibold text-sm sm:text-base shadow-lg transition transform hover:-translate-y-0.5 flex items-center justify-center gap-2.5 cursor-pointer btn-3d">
          <i class="fa-solid fa-bolt text-red-500"></i>
          <span>${escapeHtml(ui.quickStartClass10Btn || 'Quick Start - Class 10')}</span>
        </button>
      </div>
    `
  };

  const heroColumns = {
    textCol: `
      <div class="lg:col-span-6 space-y-4 sm:space-y-5 lg:space-y-6 text-center lg:text-left p-4 sm:p-7 lg:p-9 rounded-3xl home-text-scrim">
        ${layout.heroTextPartsOrder.map(pk => heroTextParts[pk] || '').join('')}
      </div>
    `,
    holoCol: `
      <div class="lg:col-span-6 flex flex-col items-center justify-center gap-3 sm:gap-4 w-full">
        <div class="holo-card-wrapper ${holoImg ? 'holo-card-wrapper--has-image' : ''}" id="holo-card-demo" tabindex="0" aria-label="Interactive Holographic Card">
          <div class="holo-card__shadow"></div>
          <div class="holo-card__rotor">
            <div class="holo-card__face">
              ${sanitizeUrl(resolveDriveImageUrl(holoImg), { forImage: true })
                ? `<img src="${escapeAttr(sanitizeUrl(resolveDriveImageUrl(holoImg), { forImage: true }))}" ${buildDriveImgFallbackAttr(holoImg)} alt="HoloCard Media" class="holo-card__poster" />`
                : `<div class="relative z-[1] w-full h-full bg-gradient-to-br from-emerald-950 via-slate-900 to-red-950 flex flex-col items-center justify-center p-6 text-center text-white">
                    <i class="fa-solid fa-cube text-4xl text-emerald-400 mb-3"></i>
                    <span class="text-sm font-bold tracking-wide">${escapeHtml(cfg.brandName || 'New GURUKULAM')}</span>
                    <span class="text-[11px] text-slate-300 mt-1">Upload HoloCard Image in Admin</span>
                  </div>`
              }
              <canvas id="holo-webgl-canvas"></canvas>
            </div>
          </div>
        </div>

        ${appState.isAdmin ? `
          <div class="flex flex-wrap items-center justify-center gap-2 bg-slate-900/85 text-white px-3.5 py-2 rounded-2xl border border-amber-400/50 shadow-lg backdrop-blur-md">
            <button onclick="document.getElementById('home-holo-file-input').click()" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer btn-3d">
              <i class="fa-solid fa-upload"></i> Upload HoloCard Image
            </button>
            <button onclick="setHomeHoloImageByUrl()" class="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs flex items-center gap-1 cursor-pointer">
              <i class="fa-solid fa-link"></i> URL
            </button>
            ${holoImg ? `
              <button onclick="removeHomeHoloImage()" class="px-2.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs flex items-center gap-1 cursor-pointer">
                <i class="fa-solid fa-trash"></i> Remove
              </button>
            ` : ''}
          </div>
        ` : ''}
      </div>
    `
  };

  const buildSectionHtml = (key, idx, total) => {
    switch (key) {
      case 'hero': {
        const heroSwapBtn = `<button type="button" onclick="swapPartOrder('heroColumnOrder', 0, 1)" class="px-2 py-0.5 rounded-lg bg-slate-900 text-white text-[10px] font-semibold cursor-pointer" title="Swap Hero Columns"><i class="fa-solid fa-arrows-left-right"></i> Swap Hero</button>`;
        return `
          <section id="home-section" class="home-hero-section home-page-band home-page-band--hero relative w-full overflow-hidden flex flex-col justify-center px-3 pb-14 sm:px-8 sm:pb-16 lg:px-14 lg:pb-16">
            ${buildBlankParticlesHtml(1)}
            <div id="home-bg-video-wrapper" class="${activeVideo ? '' : 'hidden'} absolute inset-0 z-0 pointer-events-none overflow-hidden bg-transparent">
              <video id="home-bg-video-a" muted playsinline preload="auto" class="home-bg-video-el w-full h-full object-cover" style="opacity: 1; z-index: 1;"></video>
              <video id="home-bg-video-b" muted playsinline preload="auto" class="home-bg-video-el w-full h-full object-cover" style="opacity: 0; z-index: 2;"></video>
              <div id="home-bg-youtube-layer" class="hidden absolute inset-0 overflow-hidden pointer-events-none"></div>
            </div>
            ${appState.isAdmin ? buildAdminSectionBarHtml('hero', idx, total, heroSwapBtn) : ''}
            <div class="relative z-10 w-full max-w-[88rem] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 items-center">
              ${layout.heroColumnOrder.map(ck => heroColumns[ck] || '').join('')}
            </div>
            <div class="absolute bottom-0 left-0 right-0 z-20 w-full">
              ${buildThinTickerBarHtml({ id: 'hero-bottom-ticker', badge: 'Notice', text: heroTickerText, isHeroBottom: true })}
            </div>
          </section>
        `;
      }
      case 'stats':
        return `
          <section id="home-stats-section" class="home-page-band home-page-band--stats w-full py-10 sm:py-14 relative overflow-hidden">
            ${buildBlankParticlesHtml(2)}
            ${buildAdminSectionBarHtml('stats', idx, total)}
            <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildStatsBoxesHtml('hero-stats')}
            </div>
          </section>
        `;
      case 'banners':
        return `
          <section id="home-banner-section" class="home-page-band home-page-band--banners w-full py-8 sm:py-10 relative overflow-hidden">
            ${buildAdminSectionBarHtml('banners', idx, total)}
            <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildBannerCarouselHtml()}
            </div>
          </section>
        `;
      case 'updatesTicker':
        return `
          <section id="home-updates-ticker-section" class="home-page-band home-page-band--updates w-full py-5 sm:py-7 relative overflow-hidden">
            ${buildAdminSectionBarHtml('updatesTicker', idx, total)}
            <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildThinTickerBarHtml({ id: 'updates-fit-ticker', badge: 'Latest Updates', text: updatesTickerText, isHeroBottom: false })}
            </div>
          </section>
        `;
      case 'quickClasses':
        return `
          <section id="home-classes-scroll-section" class="home-page-band home-page-band--quick w-full py-10 sm:py-14 relative overflow-hidden">
            ${buildBlankParticlesHtml(5)}
            ${buildAdminSectionBarHtml('quickClasses', idx, total)}
            <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildClassesVerticalScrollHtml()}
            </div>
          </section>
        `;
      case 'welcome':
        return `
          <section id="home-welcome-section" class="home-page-band home-page-band--welcome w-full py-10 sm:py-14 relative overflow-hidden">
            ${buildBlankParticlesHtml(6)}
            ${buildAdminSectionBarHtml('welcome', idx, total)}
            <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildWelcomeBlockHtml({ showAboutButton: true, showAdminEdit: false })}
            </div>
          </section>
        `;
      case 'topStudents':
        return `
          <section id="home-top-students-section" class="home-page-band home-page-band--students w-full py-10 sm:py-14 relative overflow-hidden">
            ${buildAdminSectionBarHtml('topStudents', idx, total)}
            <div class="relative z-10">
              ${buildTopStudentsHtml()}
            </div>
          </section>
        `;
      case 'whyUs':
        return `
          <section id="home-why-us-section" class="home-page-band home-page-band--why w-full py-10 sm:py-14 relative overflow-hidden">
            ${buildBlankParticlesHtml(8)}
            ${buildAdminSectionBarHtml('whyUs', idx, total)}
            <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildWhyChooseUsHtml(false)}
            </div>
          </section>
        `;
      case 'successStories':
        return `
          <section id="home-success-stories-section" class="home-page-band home-page-band--stories w-full py-10 sm:py-14 relative overflow-hidden">
            ${buildAdminSectionBarHtml('successStories', idx, total)}
            <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildSuccessStoriesHtml()}
            </div>
          </section>
        `;
      case 'socialVideos':
        return `
          <section id="home-social-videos-section" class="home-page-band home-page-band--videos w-full py-10 sm:py-14 relative overflow-hidden">
            ${buildAdminSectionBarHtml('socialVideos', idx, total)}
            <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildSocialVideosHtml()}
            </div>
          </section>
        `;
      case 'classes':
        return `
          <section id="portal-overview" class="full-screen-section home-page-band home-page-band--classes w-full flex flex-col justify-start py-12 relative overflow-hidden">
            ${buildBlankParticlesHtml(11)}
            ${buildAdminSectionBarHtml('classes', idx, total)}
            <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildClassesSectionHtml()}
            </div>
          </section>
        `;
      case 'product3d':
        return `
          <section id="home-product-3d-section" class="home-page-band home-page-band--product3d w-full py-12 sm:py-16 relative overflow-hidden">
            ${buildBlankParticlesHtml(13)}
            ${buildAdminSectionBarHtml('product3d', idx, total)}
            <div id="home-product-3d-inner" class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildProduct3dSectionHtml()}
            </div>
          </section>
        `;
      case 'extras':
        return `
          <section id="extras-section" class="full-screen-section home-page-band home-page-band--extras w-full flex flex-col justify-start py-12 sm:py-16 relative overflow-hidden">
            ${buildBlankParticlesHtml(14)}
            ${buildAdminSectionBarHtml('extras', idx, total)}
            <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildExtrasSectionHtml()}
            </div>
          </section>
        `;
      case 'googleReviews':
        return `
          <section id="google-reviews-section" class="home-page-band home-page-band--reviews w-full py-12 sm:py-16 border-t border-slate-200/70 dark:border-slate-800/80 relative overflow-hidden">
            ${buildAdminSectionBarHtml('googleReviews', idx, total)}
            <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildGoogleReviewsHtml()}
            </div>
          </section>
        `;
      case 'about':
        return `
          <section id="about-section" class="home-page-band home-page-band--about w-full pt-12 sm:pt-16 pb-16 border-t border-slate-200/70 dark:border-slate-800/80 relative overflow-hidden">
            ${buildBlankParticlesHtml(16)}
            ${buildAdminSectionBarHtml('about', idx, total)}
            <div class="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              ${buildAboutSectionHtml()}
            </div>
          </section>
        `;
      default:
        return '';
    }
  };

  container.innerHTML = `
    <div id="home-flow-wrapper">
      <div class="continuous-flow-overlay" aria-hidden="true">
        <svg id="continuous-flow-svg" class="continuous-flow-svg" preserveAspectRatio="none"></svg>
      </div>
      ${sectionOrder.map((key, idx) => buildSectionHtml(key, idx, sectionOrder.length)).join('')}
    </div>
  `;

  syncHomeBackgroundVideo();
  initHoloCard();
  initClassCards3D();
  updatePomodoroDOM();
}

function initClassCards3D() {
  document.querySelectorAll('.class-card-3d').forEach(card => {
    if (card.dataset.tiltBound === 'true') return;
    card.dataset.tiltBound = 'true';

    let rafPending = false;
    let lastX = 0;
    let lastY = 0;

    card.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        const rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = (lastX - rect.left) / rect.width;
        const y = (lastY - rect.top) / rect.height;
        const rx = (0.5 - y) * 3.6;
        const ry = (x - 0.5) * 3.6;
        card.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
        card.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
        card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      });
    }, { passive: true });

    card.addEventListener('pointerleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });
}

function buildClassesSectionHtml() {
  const ui = appState.data.config.uiTexts;
  const classes = appState.data.classes;
  const cardsHtml = classes.map((cls, idx) => {
    const safeClsImg = sanitizeUrl(resolveDriveImageUrl(cls.imageUrl), { forImage: true });
    return `
    <div class="bg-white dark:bg-slate-800/95 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 flex flex-col justify-between group class-card-3d">
      <div class="class-card-3d__glare"></div>
      ${safeClsImg ? `
        <div class="w-full h-40 bg-slate-900 rounded-t-2xl overflow-hidden relative class-card-3d__media">
          <img src="${escapeAttr(safeClsImg)}" ${buildDriveImgFallbackAttr(cls.imageUrl)} loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" alt="${escapeAttr(cls.name)}">
        </div>
      ` : ''}
      <div class="p-6 flex-grow flex flex-col justify-between class-card-3d__body">
        <div>
          <div class="flex justify-between items-start mb-4">
            ${!safeClsImg ? `
              <div class="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-2xl badge-3d group-hover:scale-105 transition">
                <i class="fa-solid fa-graduation-cap"></i>
              </div>
            ` : '<div></div>'}
            ${appState.isAdmin ? `
              <div class="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                <button type="button" onclick="moveCurriculumItem('class', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="p-1.5 text-slate-500 hover:text-emerald-600 disabled:opacity-30 cursor-pointer" title="Move Left"><i class="fa-solid fa-arrow-left"></i></button>
                <button type="button" onclick="moveCurriculumItem('class', ${idx}, 1)" ${idx === classes.length - 1 ? 'disabled' : ''} class="p-1.5 text-slate-500 hover:text-emerald-600 disabled:opacity-30 cursor-pointer" title="Move Right"><i class="fa-solid fa-arrow-right"></i></button>
                <button onclick="openModal('editClass', '${escapeAttr(cls.id)}')" class="p-1.5 text-slate-500 hover:text-emerald-600 cursor-pointer" title="Edit Class Text & Image"><i class="fa-solid fa-pen"></i></button>
                <button onclick="deleteClass('${escapeAttr(cls.id)}')" class="p-1.5 text-slate-500 hover:text-red-500 cursor-pointer" title="Delete Class"><i class="fa-solid fa-trash"></i></button>
              </div>
            ` : ''}
          </div>
          <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-1">${escapeHtml(cls.name)}</h2>
          <p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(cls.description || 'Instructional Modules & Resources')}</p>
        </div>
        <div class="pt-4 mt-6 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
          <span class="text-xs font-semibold text-slate-400">${cls.mediums?.length || 0} Mediums</span>
          <button onclick="navigateTo('mediums', '${escapeAttr(cls.id)}')" class="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-semibold text-xs hover:bg-emerald-600 hover:text-white flex items-center gap-1.5 cursor-pointer class-card-3d__cta">
            ${escapeHtml(ui.selectMediumBtn)} <i class="fa-solid fa-arrow-right text-[10px]"></i>
          </button>
        </div>
      </div>
    </div>
  `;
  }).join('');

  return `
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <div>
        <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">${escapeHtml(ui.classesTitle)}</h1>
        <p class="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-0.5">${escapeHtml(ui.classesSubtitle)}</p>
      </div>
      ${appState.isAdmin ? `
        <button onclick="openModal('addClass')" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow-md transition flex items-center gap-2 btn-3d cursor-pointer">
          <i class="fa-solid fa-plus font-bold"></i> Add Class
        </button>
      ` : ''}
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 class-card-grid">
      ${cardsHtml}
    </div>
  `;
}

// 1. CLASS VIEW
function renderClassesView(container) {
  container.innerHTML = buildClassesSectionHtml();
  initClassCards3D();
}

function buildPathNavHtml(curClass = null, curMedium = null, curSubject = null, curChapter = null) {
  const items = [
    { label: 'Home', action: "scrollToSection('home-section')", active: false },
    { label: 'Classes', action: "scrollToSection('portal-overview')", active: !curClass }
  ];

  if (curClass) {
    items.push({
      label: curClass.name,
      action: `navigateTo('mediums', '${escapeAttr(curClass.id)}')`,
      active: !curMedium
    });
  }
  if (curClass && curMedium) {
    items.push({
      label: curMedium.name,
      action: `navigateTo('subjects', '${escapeAttr(curClass.id)}', '${escapeAttr(curMedium.id)}')`,
      active: !curSubject
    });
  }
  if (curClass && curMedium && curSubject) {
    items.push({
      label: curSubject.name,
      action: `navigateTo('chapters', '${escapeAttr(curClass.id)}', '${escapeAttr(curMedium.id)}', '${escapeAttr(curSubject.id)}')`,
      active: !curChapter
    });
  }
  if (curClass && curMedium && curSubject && curChapter) {
    items.push({
      label: curChapter.name,
      action: '',
      active: true
    });
  }

  return `
    <nav aria-label="Breadcrumb path" class="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
      ${items.map((item, idx) => `
        ${idx > 0 ? '<i class="fa-solid fa-chevron-right text-[10px] opacity-60"></i>' : ''}
        ${item.active || !item.action
          ? `<span class="text-slate-900 dark:text-white font-bold">${escapeHtml(item.label)}</span>`
          : `<button type="button" onclick="${item.action}" class="hover:text-emerald-600 dark:hover:text-emerald-400 hover:underline font-semibold cursor-pointer transition">${escapeHtml(item.label)}</button>`
        }
      `).join('')}
    </nav>
  `;
}

// 2. MEDIUM VIEW
function renderMediumsView(container) {
  const curClass = appState.data.classes.find(c => c.id === appState.selectedClassId);
  if (!curClass) return navigateTo('classes');
  const ui = appState.data.config.uiTexts;

  let html = `
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <div>
        ${buildPathNavHtml(curClass)}
        <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">${escapeHtml(curClass.name)} - Select Medium</h1>
        <p class="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">Choose instruction language for ${escapeHtml(curClass.name)}.</p>
      </div>
      ${appState.isAdmin ? `
        <button onclick="openModal('addMedium')" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow-md transition flex items-center gap-2 btn-3d cursor-pointer">
          <i class="fa-solid fa-plus font-bold"></i> Add Medium
        </button>
      ` : ''}
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl class-card-grid">
  `;

  if (!curClass.mediums || curClass.mediums.length === 0) {
    html += `<div class="col-span-full text-center py-12 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-400 text-sm">No medium configured for ${escapeHtml(curClass.name)}.</div>`;
  } else {
    curClass.mediums.forEach((med, idx) => {
      const safeMedImg = sanitizeUrl(resolveDriveImageUrl(med.imageUrl), { forImage: true });
      html += `
        <div class="bg-white dark:bg-slate-800/95 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 flex flex-col justify-between group class-card-3d">
          <div class="class-card-3d__glare"></div>
          ${safeMedImg ? `
            <div class="w-full h-36 bg-slate-900 rounded-t-2xl overflow-hidden relative class-card-3d__media">
              <img src="${escapeAttr(safeMedImg)}" ${buildDriveImgFallbackAttr(med.imageUrl)} loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" alt="${escapeAttr(med.name)}">
            </div>
          ` : ''}
          <div class="p-6 flex-grow flex flex-col justify-between class-card-3d__body">
            <div>
              <div class="flex justify-between items-start mb-4">
                ${!safeMedImg ? `
                  <div class="w-12 h-12 rounded-2xl bg-red-50 dark:bg-slate-700 text-red-600 dark:text-red-400 flex items-center justify-center text-2xl badge-3d group-hover:scale-105 transition">
                    <i class="fa-solid ${escapeAttr(sanitizeIconClass(med.icon, 'fa-language'))}"></i>
                  </div>
                ` : '<div></div>'}
                ${appState.isAdmin ? `
                  <div class="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                    <button type="button" onclick="moveCurriculumItem('medium', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="p-1.5 text-slate-500 hover:text-emerald-600 disabled:opacity-30 cursor-pointer" title="Move Left"><i class="fa-solid fa-arrow-left"></i></button>
                    <button type="button" onclick="moveCurriculumItem('medium', ${idx}, 1)" ${idx === curClass.mediums.length - 1 ? 'disabled' : ''} class="p-1.5 text-slate-500 hover:text-emerald-600 disabled:opacity-30 cursor-pointer" title="Move Right"><i class="fa-solid fa-arrow-right"></i></button>
                    <button onclick="openModal('editMedium', '${escapeAttr(med.id)}')" class="p-1.5 text-slate-500 hover:text-emerald-600 cursor-pointer" title="Edit Medium Text & Image"><i class="fa-solid fa-pen"></i></button>
                    <button onclick="deleteMedium('${escapeAttr(med.id)}')" class="p-1.5 text-slate-500 hover:text-red-500 cursor-pointer" title="Delete Medium"><i class="fa-solid fa-trash"></i></button>
                  </div>
                ` : ''}
              </div>
              <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-1">${escapeHtml(med.name)}</h2>
              <span class="inline-block px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-mono font-semibold">${escapeHtml(med.code || 'LANG')}</span>
            </div>
            <div class="pt-4 mt-6 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
              <span class="text-xs font-semibold text-slate-400">${med.subjects?.length || 0} Subjects</span>
              <button onclick="navigateTo('subjects', '${escapeAttr(curClass.id)}', '${escapeAttr(med.id)}')" class="px-4 py-2 rounded-xl bg-red-50 dark:bg-red-900/40 text-red-600 dark:text-red-300 font-semibold text-xs hover:bg-red-600 hover:text-white flex items-center gap-1.5 cursor-pointer class-card-3d__cta">
                ${escapeHtml(ui.selectSubjectBtn)} <i class="fa-solid fa-arrow-right text-[10px]"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    });
  }

  html += `</div>`;
  container.innerHTML = html;
}

// 3. SUBJECTS VIEW
function renderSubjectsView(container) {
  const curClass = appState.data.classes.find(c => c.id === appState.selectedClassId);
  const curMedium = curClass?.mediums?.find(m => m.id === appState.selectedMediumId);
  if (!curClass || !curMedium) return navigateTo('classes');
  const ui = appState.data.config.uiTexts;

  let html = `
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <div>
        ${buildPathNavHtml(curClass, curMedium)}
        <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">${escapeHtml(curMedium.name)} Subjects</h1>
        <p class="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">Course subjects for ${escapeHtml(curClass.name)}.</p>
      </div>
      ${appState.isAdmin ? `
        <button onclick="openModal('addSubject')" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow-md transition flex items-center gap-2 btn-3d cursor-pointer">
          <i class="fa-solid fa-plus font-bold"></i> Add Subject
        </button>
      ` : ''}
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 class-card-grid">
  `;

  if (!curMedium.subjects || curMedium.subjects.length === 0) {
    html += `<div class="col-span-full text-center py-12 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-400 text-sm">No subjects added yet.</div>`;
  } else {
    curMedium.subjects.forEach((sbj, idx) => {
      const safeSbjImg = sanitizeUrl(resolveDriveImageUrl(sbj.imageUrl), { forImage: true });
      html += `
        <div class="bg-white dark:bg-slate-800/95 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 flex flex-col justify-between group class-card-3d">
          <div class="class-card-3d__glare"></div>
          ${safeSbjImg ? `
            <div class="w-full h-36 bg-slate-900 rounded-t-2xl overflow-hidden relative class-card-3d__media">
              <img src="${escapeAttr(safeSbjImg)}" ${buildDriveImgFallbackAttr(sbj.imageUrl)} loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition duration-300" alt="${escapeAttr(sbj.name)}">
            </div>
          ` : ''}
          <div class="p-6 flex-grow flex flex-col justify-between class-card-3d__body">
            <div>
              <div class="flex justify-between items-start mb-4">
                ${!safeSbjImg ? `
                  <div class="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-slate-700 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-2xl badge-3d group-hover:scale-105 transition">
                    <i class="fa-solid ${escapeAttr(sanitizeIconClass(sbj.icon, 'fa-book'))}"></i>
                  </div>
                ` : '<div></div>'}
                ${appState.isAdmin ? `
                  <div class="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                    <button type="button" onclick="moveCurriculumItem('subject', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="p-1.5 text-slate-500 hover:text-emerald-600 disabled:opacity-30 cursor-pointer" title="Move Left"><i class="fa-solid fa-arrow-left"></i></button>
                    <button type="button" onclick="moveCurriculumItem('subject', ${idx}, 1)" ${idx === curMedium.subjects.length - 1 ? 'disabled' : ''} class="p-1.5 text-slate-500 hover:text-emerald-600 disabled:opacity-30 cursor-pointer" title="Move Right"><i class="fa-solid fa-arrow-right"></i></button>
                    <button onclick="openModal('editSubject', '${escapeAttr(sbj.id)}')" class="p-1.5 text-slate-500 hover:text-emerald-600 cursor-pointer" title="Edit Subject Text & Image"><i class="fa-solid fa-pen"></i></button>
                    <button onclick="deleteSubject('${escapeAttr(sbj.id)}')" class="p-1.5 text-slate-500 hover:text-red-500 cursor-pointer" title="Delete Subject"><i class="fa-solid fa-trash"></i></button>
                  </div>
                ` : ''}
              </div>
              <h2 class="text-xl font-bold text-slate-900 dark:text-white mb-1">${escapeHtml(sbj.name)}</h2>
              <p class="text-xs text-slate-500 dark:text-slate-400 mb-2">${escapeHtml(sbj.description || 'Subject Course Module')}</p>
              <span class="inline-block px-2.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-mono font-semibold">${escapeHtml(sbj.code || 'SUBJ')}</span>
            </div>
            <div class="pt-4 mt-6 border-t border-slate-100 dark:border-slate-700/60 flex items-center justify-between">
              <span class="text-xs font-semibold text-slate-400">${sbj.chapters?.length || 0} Chapters</span>
              <button onclick="navigateTo('chapters', '${escapeAttr(curClass.id)}', '${escapeAttr(curMedium.id)}', '${escapeAttr(sbj.id)}')" class="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-semibold text-xs hover:bg-emerald-600 hover:text-white flex items-center gap-1.5 cursor-pointer class-card-3d__cta">
                ${escapeHtml(ui.viewChaptersBtn)} <i class="fa-solid fa-arrow-right text-[10px]"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    });
  }

  html += `</div>`;
  container.innerHTML = html;
}

// 4. CHAPTERS VIEW
function renderChaptersView(container) {
  const curClass = appState.data.classes.find(c => c.id === appState.selectedClassId);
  const curMedium = curClass?.mediums?.find(m => m.id === appState.selectedMediumId);
  const curSubject = curMedium?.subjects?.find(s => s.id === appState.selectedSubjectId);
  if (!curClass || !curMedium || !curSubject) return navigateTo('classes');
  const ui = appState.data.config.uiTexts;

  let html = `
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <div>
        ${buildPathNavHtml(curClass, curMedium, curSubject)}
        <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">${escapeHtml(curSubject.name)} Chapters</h1>
        <p class="text-slate-500 dark:text-slate-400 text-xs sm:text-sm">Select a chapter to launch all 10 dedicated learning modules.</p>
      </div>
      ${appState.isAdmin ? `
        <button onclick="openModal('addChapter')" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-semibold text-xs shadow-md transition flex items-center gap-2 btn-3d cursor-pointer">
          <i class="fa-solid fa-plus font-bold"></i> Add Chapter
        </button>
      ` : ''}
    </div>
    <div class="space-y-4 class-card-grid">
  `;

  if (!curSubject.chapters || curSubject.chapters.length === 0) {
    html += `<div class="text-center py-12 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-400 text-sm">No chapters found for ${escapeHtml(curSubject.name)}.</div>`;
  } else {
    curSubject.chapters.forEach((ch, idx) => {
      html += `
        <div class="bg-white dark:bg-slate-800/95 rounded-2xl p-5 border border-slate-200/90 dark:border-slate-700/80 class-card-3d">
          <div class="class-card-3d__glare"></div>
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 class-card-3d__body">
            <div class="flex items-start gap-4">
              <div class="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-slate-700 font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0 badge-3d">
                ${idx + 1}
              </div>
              <div>
                <h2 class="text-lg font-bold text-slate-900 dark:text-white">${escapeHtml(ch.name)}</h2>
                <p class="text-slate-500 dark:text-slate-400 text-xs mt-0.5">${escapeHtml(ch.description || 'Interactive learning chapter module.')}</p>
              </div>
            </div>
            <div class="flex items-center gap-3 self-end md:self-center">
              ${appState.isAdmin ? `
                <div class="flex items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
                  <button type="button" onclick="moveCurriculumItem('chapter', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="p-1.5 text-slate-500 hover:text-emerald-600 disabled:opacity-30 cursor-pointer" title="Move Up"><i class="fa-solid fa-arrow-up"></i></button>
                  <button type="button" onclick="moveCurriculumItem('chapter', ${idx}, 1)" ${idx === curSubject.chapters.length - 1 ? 'disabled' : ''} class="p-1.5 text-slate-500 hover:text-emerald-600 disabled:opacity-30 cursor-pointer" title="Move Down"><i class="fa-solid fa-arrow-down"></i></button>
                  <button onclick="openModal('editChapter', '${escapeAttr(ch.id)}')" class="p-1.5 text-slate-500 hover:text-emerald-600 cursor-pointer" title="Edit Chapter"><i class="fa-solid fa-pen"></i></button>
                  <button onclick="deleteChapter('${escapeAttr(ch.id)}')" class="p-1.5 text-slate-500 hover:text-red-500 cursor-pointer" title="Delete Chapter"><i class="fa-solid fa-trash"></i></button>
                </div>
              ` : ''}
              <button onclick="navigateTo('chapter-detail', '${escapeAttr(curClass.id)}', '${escapeAttr(curMedium.id)}', '${escapeAttr(curSubject.id)}', '${escapeAttr(ch.id)}')" class="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-red-600 hover:from-emerald-700 hover:to-red-700 text-white font-semibold text-xs flex items-center gap-2 cursor-pointer class-card-3d__cta">
                ${escapeHtml(ui.openChapterHubBtn)} <i class="fa-solid fa-arrow-right text-[10px]"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    });
  }

  html += `</div>`;
  container.innerHTML = html;
}

// 5. CHAPTER RESOURCE HUB (10 DEDICATED SECTIONS)
function renderChapterDetailView(container) {
  const curClass = appState.data.classes.find(c => c.id === appState.selectedClassId);
  const curMedium = curClass?.mediums?.find(m => m.id === appState.selectedMediumId);
  const curSubject = curMedium?.subjects?.find(s => s.id === appState.selectedSubjectId);
  const curChapter = curSubject?.chapters?.find(ch => ch.id === appState.selectedChapterId);

  if (!curClass || !curMedium || !curSubject || !curChapter) return navigateTo('classes');
  if (!curChapter.resources) curChapter.resources = {};

  const MODULES = [
    { id: 'audio', label: 'Audio Overview', icon: 'fa-headphones', format: '.MP3, .WAV, .MP4 / Drive' },
    { id: 'video', label: 'Video Overview', icon: 'fa-video', format: '.MP4, .MOV / Drive' },
    { id: 'notes', label: 'Reports / Notes', icon: 'fa-file-lines', format: '.PDF / Drive' },
    { id: 'flashcards', label: 'Flashcards', icon: 'fa-clone', format: '.CSV / Drive' },
    { id: 'slides', label: 'Slides', icon: 'fa-file-powerpoint', format: '.PDF, .PPT, .PPTX / Drive' },
    { id: 'mindmap', label: 'Mind Maps', icon: 'fa-diagram-project', format: 'Interactive SVG' },
    { id: 'quiz', label: 'Quiz', icon: 'fa-circle-question', format: '.CSV / Drive' },
    { id: 'infographic', label: 'Infographic', icon: 'fa-cubes', format: '.JPG, .PNG, .PDF, 3D (.GLB/.OBJ/.STL)' },
    { id: 'datatable', label: 'Data Table', icon: 'fa-table', format: '.CSV / Drive' },
    { id: 'chatbot', label: 'AI Tutor', icon: 'fa-robot', format: 'Syllabus AI' }
  ];

  const currentTabObj = MODULES.find(m => m.id === appState.selectedTab);
  const ui = appState.data.config.uiTexts;

  let html = `
    <div class="mb-6">
      ${buildPathNavHtml(curClass, curMedium, curSubject, curChapter)}
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div class="flex items-center gap-2">
            <span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-brand-100 dark:bg-brand-900/60 text-brand-700 dark:text-brand-300 font-mono">${escapeHtml(curMedium.name)}</span>
            <span class="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300">${escapeHtml(curSubject.name)}</span>
          </div>
          <h1 class="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">${escapeHtml(curChapter.name)}</h1>
        </div>
        ${appState.isAdmin && appState.selectedTab !== 'chatbot' ? `
          <button onclick="openModal('uploadResource', '${escapeAttr(appState.selectedTab)}')" class="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-md transition flex items-center gap-2 btn-3d">
            <i class="fa-solid fa-cloud-arrow-up"></i> Add File / Item to ${escapeHtml(currentTabObj.label)}
          </button>
        ` : ''}
      </div>
    </div>

    <div class="flex items-center gap-2 overflow-x-auto pb-3 mb-6 border-b border-slate-200 dark:border-slate-800 scrollbar-thin">
      ${(() => {
        const layout = getLayoutConfig();
        const orderedModules = [...MODULES].sort((a, b) => {
          const ia = layout.chapterTabOrder.indexOf(a.id);
          const ib = layout.chapterTabOrder.indexOf(b.id);
          return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
        });
        return orderedModules.map((tab, tIdx) => `
          <div class="flex items-center gap-0.5 shrink-0">
            <button onclick="switchTab('${escapeAttr(tab.id)}')" class="flex items-center gap-2 px-3.5 py-2 rounded-xl font-medium text-xs whitespace-nowrap transition class-card-3d__cta cursor-pointer ${appState.selectedTab === tab.id ? 'bg-brand-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}">
              <i class="fa-solid ${tab.icon}"></i> ${escapeHtml(tab.label)}
            </button>
            ${appState.isAdmin ? `
              <div class="flex flex-col gap-0.5">
                <button type="button" onclick="movePartInOrder('chapterTabOrder', '${escapeAttr(tab.id)}', -1)" ${tIdx === 0 ? 'disabled' : ''} class="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[9px] text-slate-700 dark:text-slate-200 disabled:opacity-30 cursor-pointer" title="Move Tab Left">&larr;</button>
                <button type="button" onclick="movePartInOrder('chapterTabOrder', '${escapeAttr(tab.id)}', 1)" ${tIdx === orderedModules.length - 1 ? 'disabled' : ''} class="px-1 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[9px] text-slate-700 dark:text-slate-200 disabled:opacity-30 cursor-pointer" title="Move Tab Right">&rarr;</button>
              </div>
            ` : ''}
          </div>
        `).join('');
      })()}
    </div>

    <div class="bg-white dark:bg-slate-800 rounded-2xl p-6 border border-slate-200 dark:border-slate-700/60 shadow-sm min-h-[420px] class-card-grid">
      ${renderActiveModule(curChapter, appState.selectedTab)}
    </div>
  `;

  disposeAll3DModelViewers();
  container.innerHTML = html;
  initClassCards3D();
  hydrateIDBElements();
  initAll3DModelViewers();
  bindFlashcardTilt();
  initMindMapViewports();
  const chatBox = document.getElementById('chat-box');
  if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;
}

function switchTab(tabId) {
  appState.selectedTab = tabId;
  renderChapterDetailView(document.getElementById('app-content'));
}

function getResourceList(resources, tab) {
  if (!resources || !resources[tab]) return [];
  if (Array.isArray(resources[tab])) return resources[tab];
  return [resources[tab]];
}

function detectInfographicKind(item) {
  const fmt = String(item?.modelFormat || '').toLowerCase().trim();
  if (['glb', 'gltf', 'obj', 'stl'].includes(fmt)) {
    return { kind: '3d', format: fmt };
  }
  if (fmt === 'pdf') return { kind: 'pdf', format: 'pdf' };
  if (fmt === 'image') return { kind: 'image', format: 'image' };

  const mime = String(item?.type || '').toLowerCase();
  const url = String(item?.url || '').toLowerCase().split('?')[0].split('#')[0];
  if (mime.includes('gltf-binary') || url.endsWith('.glb')) return { kind: '3d', format: 'glb' };
  if (mime.includes('gltf+json') || url.endsWith('.gltf')) return { kind: '3d', format: 'gltf' };
  if (url.endsWith('.obj') || mime.includes('model/obj')) return { kind: '3d', format: 'obj' };
  if (url.endsWith('.stl') || mime.includes('model/stl') || mime.includes('sla')) return { kind: '3d', format: 'stl' };
  if (mime === 'application/pdf' || url.endsWith('.pdf') || extractGoogleDriveInfo(item?.url).kind === 'doc') {
    return { kind: 'pdf', format: 'pdf' };
  }
  return { kind: 'image', format: 'image' };
}

function renderActiveModule(chapter, tab) {
  const resources = chapter.resources || {};
  switch (tab) {
    case 'audio': {
      const list = getResourceList(resources, 'audio');
      if (list.length === 0) return emptyResourceState('Audio Overview (.MP3, .WAV, .MP4 or Drive)', 'fa-headphones');
      return `
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">Audio Tracks (${list.length})</h3>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 class-card-grid">
            ${list.map((res, i) => {
              const isDrive = isGoogleDriveUrl(res.url);
              const isIdb = String(res.url || '').startsWith('idb://');
              const dlUrl = sanitizeUrl(resolveDriveDownloadUrl(res.url));
              const audioUrl = sanitizeUrl(res.url);
              const driveEmbed = sanitizeUrl(resolveDriveEmbedUrl(res.url));
              return `
              <div class="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700/80 relative group class-card-3d">
                <div class="class-card-3d__glare"></div>
                <div class="space-y-3 class-card-3d__body">
                  <div class="flex justify-between items-start">
                    <div class="flex items-center gap-3">
                      <div class="w-10 h-10 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center font-bold text-lg badge-3d">
                        <i class="fa-solid fa-music"></i>
                      </div>
                      <div>
                        <h4 class="font-bold text-sm text-slate-900 dark:text-white">${i + 1}. ${escapeHtml(res.title || 'Audio Recording')}</h4>
                        <span class="text-[10px] text-slate-400 font-mono">${isDrive ? 'Google Drive Audio' : escapeHtml(res.type || 'audio/mp3')}</span>
                      </div>
                    </div>
                    <div class="flex items-center gap-1.5">
                      ${res.url ? `<a href="${escapeAttr(dlUrl)}" target="_blank" rel="noopener noreferrer" download class="p-1 text-brand-500 hover:text-brand-600 text-xs" title="Download Audio"><i class="fa-solid fa-download"></i></a>` : ''}
                      ${appState.isAdmin ? `
                        <button type="button" onclick="moveChapterResourceItem('audio', ${i}, -1)" ${i === 0 ? 'disabled' : ''} class="p-1 text-slate-400 hover:text-emerald-500 disabled:opacity-30 text-xs" title="Move Earlier"><i class="fa-solid fa-arrow-up"></i></button>
                        <button type="button" onclick="moveChapterResourceItem('audio', ${i}, 1)" ${i === list.length - 1 ? 'disabled' : ''} class="p-1 text-slate-400 hover:text-emerald-500 disabled:opacity-30 text-xs" title="Move Later"><i class="fa-solid fa-arrow-down"></i></button>
                        <button onclick="openModal('editResourceItem', {tab: 'audio', id: '${escapeAttr(res.id)}'})" class="p-1 text-slate-400 hover:text-brand-500 text-xs" title="Edit Item"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="deleteResourceItem('audio', '${escapeAttr(res.id)}')" class="p-1 text-slate-400 hover:text-red-500 transition text-xs" title="Delete Audio Track"><i class="fa-solid fa-trash"></i></button>
                      ` : ''}
                    </div>
                  </div>
                  ${isDrive ? `
                    <div class="w-full h-24 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-950">
                      <iframe src="${escapeAttr(driveEmbed)}" allow="autoplay" class="w-full h-full border-0"></iframe>
                    </div>
                  ` : `
                    <audio controls class="w-full rounded-lg">
                      <source ${isIdb ? `data-idb-src="${escapeAttr(res.url)}"` : `src="${escapeAttr(audioUrl)}"`} type="${escapeAttr(res.type || 'audio/mp3')}">
                      Your browser does not support audio playback.
                    </audio>
                  `}
                  ${res.content ? `<p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(res.content)}</p>` : ''}
                </div>
              </div>
            `;
            }).join('')}
          </div>
        </div>
      `;
    }
    case 'video': {
      const list = getResourceList(resources, 'video');
      if (list.length === 0) return emptyResourceState('Video Overview (.MP4, .MOV or Drive)', 'fa-video');
      return `
        <div class="space-y-4">
          <div class="flex justify-between items-center">
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">Video Lectures (${list.length})</h3>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 class-card-grid">
            ${list.map((res, i) => {
              const isDrive = isGoogleDriveUrl(res.url);
              const isIdb = String(res.url || '').startsWith('idb://');
              const dlUrl = sanitizeUrl(resolveDriveDownloadUrl(res.url));
              const videoUrl = sanitizeUrl(res.url);
              const driveEmbed = sanitizeUrl(resolveDriveEmbedUrl(res.url));
              return `
              <div class="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700/80 relative class-card-3d">
                <div class="class-card-3d__glare"></div>
                <div class="space-y-3 class-card-3d__body">
                  <div class="flex justify-between items-center">
                    <h4 class="font-bold text-sm text-slate-900 dark:text-white truncate pr-2">${i + 1}. ${escapeHtml(res.title || 'Video Lecture')}</h4>
                    <div class="flex items-center gap-2">
                      ${isDrive ? `
                        <button onclick="openLightboxFile('${escapeAttr(res.url)}', 'drive-preview', '', '${escapeAttr(res.title || 'Video Lecture')}')" class="text-xs text-emerald-500 hover:underline cursor-pointer" title="Fullscreen">
                          <i class="fa-solid fa-expand"></i>
                        </button>
                      ` : ''}
                      <a href="${escapeAttr(dlUrl)}" target="_blank" rel="noopener noreferrer" download class="text-xs text-brand-500 hover:underline" title="Download Video">
                        <i class="fa-solid fa-download"></i>
                      </a>
                      ${appState.isAdmin ? `
                        <button type="button" onclick="moveChapterResourceItem('video', ${i}, -1)" ${i === 0 ? 'disabled' : ''} class="p-1 text-slate-400 hover:text-emerald-500 disabled:opacity-30 text-xs" title="Move Earlier"><i class="fa-solid fa-arrow-up"></i></button>
                        <button type="button" onclick="moveChapterResourceItem('video', ${i}, 1)" ${i === list.length - 1 ? 'disabled' : ''} class="p-1 text-slate-400 hover:text-emerald-500 disabled:opacity-30 text-xs" title="Move Later"><i class="fa-solid fa-arrow-down"></i></button>
                        <button onclick="openModal('editResourceItem', {tab: 'video', id: '${escapeAttr(res.id)}'})" class="p-1 text-slate-400 hover:text-brand-500 text-xs" title="Edit Item"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="deleteResourceItem('video', '${escapeAttr(res.id)}')" class="p-1 text-slate-400 hover:text-red-500 text-xs" title="Delete Video"><i class="fa-solid fa-trash"></i></button>
                      ` : ''}
                    </div>
                  </div>
                  <div class="aspect-video w-full rounded-xl overflow-hidden bg-black shadow relative">
                    ${isDrive ? `
                      <iframe src="${escapeAttr(driveEmbed)}" allow="autoplay; fullscreen" allowfullscreen class="w-full h-full border-0"></iframe>
                    ` : `
                      <video controls preload="metadata" class="w-full h-full object-contain">
                        <source ${isIdb ? `data-idb-src="${escapeAttr(res.url)}"` : `src="${escapeAttr(videoUrl)}"`} type="${escapeAttr(res.type || 'video/mp4')}">
                        Your browser does not support video playback.
                      </video>
                    `}
                  </div>
                  ${res.content ? `<p class="text-xs text-slate-500 dark:text-slate-400">${escapeHtml(res.content)}</p>` : ''}
                </div>
              </div>
            `;
            }).join('')}
          </div>
        </div>
      `;
    }
    case 'notes': {
      const list = getResourceList(resources, 'notes');
      if (list.length === 0) return emptyResourceState('Reports / Notes (.PDF or Drive)', 'fa-file-lines');
      return `
        <div class="space-y-6 class-card-grid">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">Reports & Lecture Notes (${list.length})</h3>
          ${list.map((res, i) => {
            const isIdb = String(res.url || '').startsWith('idb://');
            const embedUrl = sanitizeUrl(isGoogleDriveUrl(res.url) ? resolveDriveEmbedUrl(res.url) : res.url);
            const dlUrl = sanitizeUrl(resolveDriveDownloadUrl(res.url));
            return `
            <div class="p-5 bg-slate-50 dark:bg-slate-900/60 rounded-2xl border border-slate-200 dark:border-slate-700 class-card-3d">
              <div class="class-card-3d__glare"></div>
              <div class="space-y-4 class-card-3d__body">
                <div class="flex justify-between items-center flex-wrap gap-2">
                  <div class="flex items-center gap-2">
                    <span class="w-6 h-6 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold text-xs badge-3d">${i + 1}</span>
                    <h4 class="text-base font-bold text-slate-900 dark:text-white">${escapeHtml(res.title || 'Lecture Report')}</h4>
                  </div>
                  <div class="flex items-center gap-2">
                    ${res.url ? `
                      <a href="${escapeAttr(dlUrl)}" target="_blank" rel="noopener noreferrer" download class="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-xs font-semibold hover:bg-slate-300 class-card-3d__cta"><i class="fa-solid fa-download"></i> Download</a>
                      <button onclick="openLightboxFile('${escapeAttr(res.url)}', 'pdf')" class="px-3 py-1.5 rounded-xl bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 class-card-3d__cta cursor-pointer"><i class="fa-solid fa-expand"></i> Fullscreen</button>
                    ` : ''}
                    ${appState.isAdmin ? `
                      <button type="button" onclick="moveChapterResourceItem('notes', ${i}, -1)" ${i === 0 ? 'disabled' : ''} class="px-2 py-1.5 text-slate-500 hover:text-emerald-500 disabled:opacity-30 text-xs" title="Move Up"><i class="fa-solid fa-arrow-up"></i></button>
                      <button type="button" onclick="moveChapterResourceItem('notes', ${i}, 1)" ${i === list.length - 1 ? 'disabled' : ''} class="px-2 py-1.5 text-slate-500 hover:text-emerald-500 disabled:opacity-30 text-xs" title="Move Down"><i class="fa-solid fa-arrow-down"></i></button>
                      <button onclick="openModal('editResourceItem', {tab: 'notes', id: '${escapeAttr(res.id)}'})" class="px-2 py-1.5 text-slate-500 hover:text-brand-500 text-xs"><i class="fa-solid fa-pen"></i></button>
                      <button onclick="deleteResourceItem('notes', '${escapeAttr(res.id)}')" class="px-2 py-1.5 text-red-500 hover:text-red-700 text-xs"><i class="fa-solid fa-trash"></i></button>
                    ` : ''}
                  </div>
                </div>
                ${res.url ? `
                  <div class="w-full h-[400px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-950">
                    <iframe ${isIdb ? `data-idb-src="${escapeAttr(res.url)}"` : `src="${escapeAttr(embedUrl)}"`} class="w-full h-full" frameborder="0"></iframe>
                  </div>
                ` : ''}
                ${res.content ? `
                  <div class="p-4 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 whitespace-pre-line text-xs sm:text-sm leading-relaxed font-mono">
                    ${escapeHtml(res.content)}
                  </div>
                ` : ''}
              </div>
            </div>
          `;
          }).join('')}
        </div>
      `;
    }
    case 'flashcards': {
      const cards = getResourceList(resources, 'flashcards');
      if (cards.length === 0) return emptyResourceState('Flashcards (.CSV or Drive Link)', 'fa-clone');
      return renderFlashcardModule(cards);
    }
    case 'slides': {
      const list = getResourceList(resources, 'slides');
      if (list.length === 0) return emptyResourceState('Slides (.PDF, .PPT, .PPTX or Drive)', 'fa-file-powerpoint');
      return `
        <div class="space-y-6">
          <h3 class="text-lg font-bold text-slate-900 dark:text-white">Slide Decks (${list.length})</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 class-card-grid">
            ${list.map((slides, i) => {
              const isIdb = String(slides.url || '').startsWith('idb://');
              const embedUrl = sanitizeUrl(isGoogleDriveUrl(slides.url) ? resolveDriveEmbedUrl(slides.url) : slides.url);
              const dlUrl = sanitizeUrl(resolveDriveDownloadUrl(slides.url));
              return `
              <div class="p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 class-card-3d">
                <div class="class-card-3d__glare"></div>
                <div class="space-y-3 class-card-3d__body">
                  <div class="flex justify-between items-center gap-2">
                    <h4 class="font-bold text-sm text-slate-900 dark:text-white truncate">${i + 1}. ${escapeHtml(slides.title || 'Presentation Deck')}</h4>
                    <div class="flex items-center gap-2 shrink-0">
                      <button onclick="openLightboxFile('${escapeAttr(slides.url)}', 'pdf')" class="text-xs text-emerald-500 hover:underline cursor-pointer" title="Fullscreen"><i class="fa-solid fa-expand"></i></button>
                      <a href="${escapeAttr(dlUrl)}" target="_blank" rel="noopener noreferrer" download class="text-xs text-brand-500 hover:underline"><i class="fa-solid fa-download"></i> Download</a>
                      ${appState.isAdmin ? `
                        <button type="button" onclick="moveChapterResourceItem('slides', ${i}, -1)" ${i === 0 ? 'disabled' : ''} class="text-xs text-slate-500 hover:text-emerald-500 disabled:opacity-30" title="Move Earlier"><i class="fa-solid fa-arrow-up"></i></button>
                        <button type="button" onclick="moveChapterResourceItem('slides', ${i}, 1)" ${i === list.length - 1 ? 'disabled' : ''} class="text-xs text-slate-500 hover:text-emerald-500 disabled:opacity-30" title="Move Later"><i class="fa-solid fa-arrow-down"></i></button>
                        <button onclick="openModal('editResourceItem', {tab: 'slides', id: '${escapeAttr(slides.id)}'})" class="text-xs text-slate-500 hover:text-brand-500"><i class="fa-solid fa-pen"></i></button>
                        <button onclick="deleteResourceItem('slides', '${escapeAttr(slides.id)}')" class="text-xs text-red-500 hover:text-red-700"><i class="fa-solid fa-trash"></i></button>
                      ` : ''}
                    </div>
                  </div>
                  <div class="w-full h-[320px] rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-900">
                    <iframe ${isIdb ? `data-idb-src="${escapeAttr(slides.url)}"` : `src="${escapeAttr(embedUrl)}"`} allowfullscreen class="w-full h-full" frameborder="0"></iframe>
                  </div>
                </div>
              </div>
            `;
            }).join('')}
          </div>
        </div>
      `;
    }
    case 'mindmap': {
      const map = resources.mindmap;
      if (!map || !map.name) return emptyResourceState('Interactive Mind Maps', 'fa-diagram-project');
      return renderMindMapModule(map);
    }
    case 'quiz': {
      const quiz = getResourceList(resources, 'quiz');
      if (quiz.length === 0) return emptyResourceState('Quiz (.CSV or Drive Link)', 'fa-circle-question');
      return renderQuizEngine(quiz);
    }
    case 'infographic': {
      const list = getResourceList(resources, 'infographic');
      if (list.length === 0) return emptyResourceState('Infographics & 3D Objects (.JPG, .PNG, .PDF, .GLB, .GLTF, .OBJ, .STL)', 'fa-cubes');
      return `
        <div class="space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-lg font-bold text-slate-900 dark:text-white">Infographic Charts & Interactive 3D Objects (${list.length})</h3>
            <span class="text-[11px] text-slate-400">Drag 3D models to rotate, scroll to zoom, or open Fullscreen 3D Studio</span>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 class-card-grid">
            ${list.map((info, i) => {
              const detected = detectInfographicKind(info);
              const is3d = detected.kind === '3d';
              const isPdf = detected.kind === 'pdf';
              const isIdb = String(info.url || '').startsWith('idb://');
              const stageId = `model3d-card-${info.id || i}`;
              const embedUrl = sanitizeUrl(isGoogleDriveUrl(info.url) ? resolveDriveEmbedUrl(info.url) : info.url);
              const imgUrl = isIdb ? '' : sanitizeUrl(resolveDriveImageUrl(info.url), { forImage: true });

              return `
                <div class="p-3.5 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 relative group class-card-3d">
                  <div class="class-card-3d__glare"></div>
                  <div class="space-y-2.5 class-card-3d__body">
                    <div class="flex justify-between items-center gap-2">
                      <div class="flex items-center gap-1.5 min-w-0">
                        ${is3d ? `<span class="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[10px] font-extrabold uppercase tracking-wider shrink-0">3D ${escapeHtml(detected.format)}</span>` : ''}
                        <span class="text-xs font-bold text-slate-900 dark:text-white truncate">${i + 1}. ${escapeHtml(info.title || (is3d ? '3D Object' : 'Infographic'))}</span>
                      </div>
                      ${appState.isAdmin ? `
                        <div class="flex items-center gap-1 shrink-0">
                          <button type="button" onclick="moveChapterResourceItem('infographic', ${i}, -1)" ${i === 0 ? 'disabled' : ''} class="text-xs text-slate-500 hover:text-emerald-500 disabled:opacity-30" title="Move Earlier"><i class="fa-solid fa-arrow-up"></i></button>
                          <button type="button" onclick="moveChapterResourceItem('infographic', ${i}, 1)" ${i === list.length - 1 ? 'disabled' : ''} class="text-xs text-slate-500 hover:text-emerald-500 disabled:opacity-30" title="Move Later"><i class="fa-solid fa-arrow-down"></i></button>
                          <button onclick="openModal('editResourceItem', {tab: 'infographic', id: '${escapeAttr(info.id)}'})" class="text-xs text-slate-500 hover:text-brand-500"><i class="fa-solid fa-pen"></i></button>
                          <button onclick="deleteResourceItem('infographic', '${escapeAttr(info.id)}')" class="text-xs text-red-500"><i class="fa-solid fa-trash"></i></button>
                        </div>
                      ` : ''}
                    </div>
                    ${is3d ? `
                      <div id="${escapeAttr(stageId)}" class="model3d-stage w-full h-56 rounded-xl border border-slate-700/80" data-model-viewer="true" data-model-url="${escapeAttr(info.url)}" data-model-format="${escapeAttr(detected.format)}">
                        <div class="model3d-status absolute inset-0 flex flex-col items-center justify-center text-slate-300 text-xs gap-2 pointer-events-none">
                          <i class="fa-solid fa-cube fa-spin text-2xl text-emerald-400"></i>
                          <span>Loading 3D Object...</span>
                        </div>
                      </div>
                      <div class="flex flex-wrap items-center justify-between gap-1 text-[11px]">
                        <div class="flex items-center gap-1">
                          <button type="button" onclick="toggle3DAutoRotate('${escapeAttr(stageId)}', this)" class="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-700 dark:text-slate-200 font-semibold cursor-pointer" title="Toggle Auto-Rotate">
                            <i class="fa-solid fa-rotate"></i>
                          </button>
                          <button type="button" onclick="toggle3DWireframe('${escapeAttr(stageId)}', this)" class="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-700 dark:text-slate-200 font-semibold cursor-pointer" title="Toggle Wireframe">
                            <i class="fa-solid fa-border-all"></i>
                          </button>
                          <button type="button" onclick="toggle3DGrid('${escapeAttr(stageId)}', this)" class="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-700 dark:text-slate-200 font-semibold cursor-pointer" title="Toggle Grid">
                            <i class="fa-solid fa-table-cells"></i>
                          </button>
                          <button type="button" onclick="reset3DCamera('${escapeAttr(stageId)}')" class="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-700 dark:text-slate-200 font-semibold cursor-pointer" title="Reset View">
                            <i class="fa-solid fa-crosshairs"></i>
                          </button>
                        </div>
                        <button type="button" onclick="openLightboxFile('${escapeAttr(info.url)}', '3d', '${escapeAttr(detected.format)}', '${escapeAttr(info.title || '3D Object')}')" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer">
                          <i class="fa-solid fa-expand"></i> 3D Studio
                        </button>
                      </div>
                    ` : isPdf ? `
                      <div class="w-full h-48 rounded-xl overflow-hidden bg-slate-900">
                        <iframe ${isIdb ? `data-idb-src="${escapeAttr(info.url)}"` : `src="${escapeAttr(embedUrl)}"`} class="w-full h-full"></iframe>
                      </div>
                      <button onclick="openLightboxFile('${escapeAttr(info.url)}', 'pdf')" class="w-full py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-300 class-card-3d__cta cursor-pointer">
                        Preview PDF
                      </button>
                    ` : `
                      <div class="rounded-xl overflow-hidden cursor-pointer h-48 bg-slate-950 flex items-center justify-center" onclick="openLightboxFile('${escapeAttr(info.url)}', 'img')">
                        <img ${isIdb ? `data-idb-src="${escapeAttr(info.url)}"` : `src="${escapeAttr(imgUrl)}" ${buildDriveImgFallbackAttr(info.url)}`} class="max-h-full max-w-full object-contain" alt="Infographic" />
                      </div>
                      <button onclick="openLightboxFile('${escapeAttr(info.url)}', 'img')" class="w-full py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 text-[11px] font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-300 class-card-3d__cta cursor-pointer">
                        Preview
                      </button>
                    `}
                    ${info.content ? `<p class="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">${escapeHtml(info.content)}</p>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      `;
    }
    case 'datatable': {
      const list = getResourceList(resources, 'datatable');
      if (list.length === 0) return emptyResourceState('Data Table (.CSV / Admin Grid)', 'fa-table');
      return renderDataTableModule(list[0]);
    }
    case 'chatbot': {
      return renderContextAwareAIChatbot(chapter);
    }
  }
}

function emptyResourceState(title, icon) {
  return `
    <div class="text-center py-16">
      <div class="w-16 h-16 bg-slate-100 dark:bg-slate-700 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-3 text-2xl">
        <i class="fa-solid ${icon}"></i>
      </div>
      <h4 class="text-base font-bold text-slate-800 dark:text-slate-200">No ${escapeHtml(title)} Uploaded</h4>
      <p class="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
        ${appState.isAdmin ? 'Click "Add File / Item" above to upload or assign local files.' : 'This module has not been uploaded yet for this chapter.'}
      </p>
    </div>
  `;
}

let flashcardStudyState = {
  chapterId: null,
  deckIds: null,
  currentIndex: 0,
  results: {},
  finished: false,
  flipped: false,
  transitionDir: null
};

function resetFlashcardStudyState(chapterId = null) {
  flashcardStudyState = {
    chapterId,
    deckIds: null,
    currentIndex: 0,
    results: {},
    finished: false,
    flipped: false,
    transitionDir: null
  };
}

function getCurrentChapterFlashcards() {
  const curClass = appState.data.classes.find(c => c.id === appState.selectedClassId);
  const curMedium = curClass?.mediums?.find(m => m.id === appState.selectedMediumId);
  const curSubject = curMedium?.subjects?.find(s => s.id === appState.selectedSubjectId);
  const curChapter = curSubject?.chapters?.find(ch => ch.id === appState.selectedChapterId);
  return getResourceList(curChapter?.resources, 'flashcards');
}

function getActiveFlashcardDeck(allCards) {
  if (flashcardStudyState.chapterId !== appState.selectedChapterId) {
    resetFlashcardStudyState(appState.selectedChapterId);
  }
  if (Array.isArray(flashcardStudyState.deckIds) && flashcardStudyState.deckIds.length > 0) {
    const map = new Map(allCards.map(c => [c.id, c]));
    const filtered = flashcardStudyState.deckIds.map(id => map.get(id)).filter(Boolean);
    if (filtered.length > 0) return filtered;
    flashcardStudyState.deckIds = null;
  }
  return allCards;
}

function toggleFlashcardFlip() {
  flashcardStudyState.flipped = !flashcardStudyState.flipped;
  const inner = document.getElementById('flashcard-inner');
  if (inner) {
    inner.classList.toggle('is-flipped', flashcardStudyState.flipped);
  }
  const scene = document.getElementById('flashcard-scene');
  if (scene) {
    scene.setAttribute('aria-pressed', flashcardStudyState.flipped ? 'true' : 'false');
  }
}

function answerFlashcard(status) {
  const allCards = getCurrentChapterFlashcards();
  const deck = getActiveFlashcardDeck(allCards);
  if (!deck.length) return;

  if (flashcardStudyState.currentIndex >= deck.length) {
    flashcardStudyState.currentIndex = deck.length - 1;
  }
  const card = deck[flashcardStudyState.currentIndex];
  if (!card) return;

  flashcardStudyState.results[card.id] = status === 'known' ? 'known' : 'missed';
  flashcardStudyState.flipped = false;

  if (flashcardStudyState.currentIndex + 1 < deck.length) {
    flashcardStudyState.currentIndex += 1;
    flashcardStudyState.transitionDir = 'next';
  } else {
    flashcardStudyState.finished = true;
    flashcardStudyState.transitionDir = null;
  }
  renderChapterDetailView(document.getElementById('app-content'));
}

function stepFlashcardPrev() {
  if (flashcardStudyState.currentIndex <= 0) return;
  flashcardStudyState.currentIndex -= 1;
  flashcardStudyState.flipped = false;
  flashcardStudyState.transitionDir = 'prev';
  renderChapterDetailView(document.getElementById('app-content'));
}

function restudyMissedFlashcards() {
  const allCards = getCurrentChapterFlashcards();
  const currentDeck = getActiveFlashcardDeck(allCards);
  const missedIds = currentDeck
    .filter(c => flashcardStudyState.results[c.id] === 'missed')
    .map(c => c.id);

  if (missedIds.length === 0) return;
  missedIds.forEach(id => { delete flashcardStudyState.results[id]; });
  flashcardStudyState.deckIds = missedIds;
  flashcardStudyState.currentIndex = 0;
  flashcardStudyState.finished = false;
  flashcardStudyState.flipped = false;
  flashcardStudyState.transitionDir = 'next';
  renderChapterDetailView(document.getElementById('app-content'));
}

function restartAllFlashcards() {
  resetFlashcardStudyState(appState.selectedChapterId);
  flashcardStudyState.transitionDir = 'next';
  renderChapterDetailView(document.getElementById('app-content'));
}

function bindFlashcardTilt() {
  const wrap = document.getElementById('flashcard-tilt-wrap');
  if (!wrap || wrap.dataset.tiltBound === 'true') return;
  wrap.dataset.tiltBound = 'true';

  wrap.addEventListener('mousemove', (e) => {
    const rect = wrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - y) * 14;
    const ry = (x - 0.5) * 16;
    wrap.style.setProperty('--fc-rx', `${rx.toFixed(2)}deg`);
    wrap.style.setProperty('--fc-ry', `${ry.toFixed(2)}deg`);
    wrap.style.setProperty('--fc-mx', `${(x * 100).toFixed(1)}%`);
    wrap.style.setProperty('--fc-my', `${(y * 100).toFixed(1)}%`);
  });

  wrap.addEventListener('mouseleave', () => {
    wrap.style.setProperty('--fc-rx', '0deg');
    wrap.style.setProperty('--fc-ry', '0deg');
    wrap.style.setProperty('--fc-mx', '50%');
    wrap.style.setProperty('--fc-my', '35%');
  });
}

function renderFlashcardModule(cards) {
  const deck = getActiveFlashcardDeck(cards);
  if (!deck.length) return emptyResourceState('Flashcards (.CSV or Drive Link)', 'fa-clone');

  if (flashcardStudyState.finished) {
    const knownCards = deck.filter(c => flashcardStudyState.results[c.id] === 'known');
    const missedCards = deck.filter(c => flashcardStudyState.results[c.id] !== 'known');
    const total = deck.length;
    const pct = total ? Math.round((knownCards.length / total) * 100) : 0;

    return `
      <div id="flashcard-report-root" class="max-w-2xl mx-auto space-y-6 py-4">
        <div class="text-center space-y-3">
          <div class="w-16 h-16 rounded-2xl mx-auto flex items-center justify-center text-2xl shadow-lg ${
            missedCards.length === 0
              ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
              : 'bg-red-500/15 text-red-500 border border-red-500/30'
          }">
            <i class="fa-solid ${missedCards.length === 0 ? 'fa-trophy' : 'fa-chart-pie'}"></i>
          </div>
          <h3 class="text-2xl font-extrabold text-slate-900 dark:text-white">Flashcards Session Report</h3>
          <p class="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            ${missedCards.length === 0
              ? 'Awesome! You knew every card in this deck.'
              : `You knew ${knownCards.length} out of ${total} cards (${pct}%). Review or re-study the missed cards below.`}
          </p>
        </div>

        <div class="grid grid-cols-3 gap-3">
          <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 text-center">
            <div class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Studied</div>
            <div class="text-2xl font-black text-slate-900 dark:text-white mt-1">${total}</div>
          </div>
          <div class="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-center">
            <div class="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Know</div>
            <div class="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">${knownCards.length}</div>
          </div>
          <div class="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-center">
            <div class="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">Don't Know</div>
            <div class="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">${missedCards.length}</div>
          </div>
        </div>

        <div class="space-y-1.5">
          <div class="flex justify-between text-xs font-bold">
            <span class="text-emerald-600 dark:text-emerald-400">Mastery: ${pct}%</span>
            <span class="text-slate-400">${knownCards.length}/${total} Known</span>
          </div>
          <div class="w-full h-2.5 rounded-full bg-rose-500/25 overflow-hidden">
            <div class="h-full bg-emerald-500 transition-all duration-500" style="width: ${pct}%"></div>
          </div>
        </div>

        <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
          ${deck.map((c, i) => {
            const isKnown = flashcardStudyState.results[c.id] === 'known';
            return `
              <div class="p-3 rounded-xl border flex items-start justify-between gap-3 ${
                isKnown
                  ? 'bg-emerald-50/60 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40'
                  : 'bg-rose-50/70 dark:bg-rose-950/25 border-rose-200 dark:border-rose-800/50'
              }">
                <div class="min-w-0">
                  <p class="text-xs font-bold text-slate-900 dark:text-white">${i + 1}. ${escapeHtml(c.q)}</p>
                  <p class="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">${escapeHtml(c.a)}</p>
                </div>
                <span class="shrink-0 px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                  isKnown
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                }">
                  ${isKnown ? 'Know' : "Don't Know"}
                </span>
              </div>
            `;
          }).join('')}
        </div>

        <div class="flex flex-wrap items-center justify-center gap-3 pt-2">
          ${missedCards.length > 0 ? `
            <button type="button" onclick="restudyMissedFlashcards()" class="px-6 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-700 hover:to-amber-700 text-white text-xs sm:text-sm font-extrabold shadow-lg flex items-center gap-2 cursor-pointer btn-3d">
              <i class="fa-solid fa-rotate-right"></i> Re-study Missed Cards (${missedCards.length})
            </button>
          ` : ''}
          <button type="button" onclick="restartAllFlashcards()" class="px-6 py-3 rounded-2xl bg-brand-600 hover:bg-brand-700 text-white text-xs sm:text-sm font-extrabold shadow-lg flex items-center gap-2 cursor-pointer btn-3d">
            <i class="fa-solid fa-clone"></i> Study All Cards (${cards.length})
          </button>
        </div>
      </div>
    `;
  }

  if (flashcardStudyState.currentIndex >= deck.length) {
    flashcardStudyState.currentIndex = 0;
  }
  const idx = flashcardStudyState.currentIndex;
  const card = deck[idx] || deck[0];
  const enterAnimClass = flashcardStudyState.transitionDir === 'next'
    ? 'flashcard-enter-next'
    : flashcardStudyState.transitionDir === 'prev'
      ? 'flashcard-enter-prev'
      : '';
  flashcardStudyState.transitionDir = null;

  const pct = Math.round(((idx + 1) / deck.length) * 100);
  const knownCount = deck.filter(c => flashcardStudyState.results[c.id] === 'known').length;
  const missedCount = deck.filter(c => flashcardStudyState.results[c.id] === 'missed').length;
  const isRestudy = Array.isArray(flashcardStudyState.deckIds) && flashcardStudyState.deckIds.length > 0;

  return `
    <div id="flashcard-module-root" class="max-w-lg mx-auto space-y-5 py-4">
      <div class="flex flex-wrap justify-between items-center gap-2 text-xs text-slate-400 font-semibold px-2">
        <div class="flex items-center gap-2">
          <span class="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-200 font-bold">Card ${idx + 1} / ${deck.length}</span>
          ${isRestudy ? `<span class="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-300 text-[10px] font-bold">Missed Cards Review</span>` : ''}
        </div>
        <div class="flex items-center gap-2 text-[11px]">
          <span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 font-bold">Know: ${knownCount}</span>
          <span class="px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-300 font-bold">Missed: ${missedCount}</span>
        </div>
        ${appState.isAdmin ? `
          <div class="flex gap-2">
            <button type="button" onclick="moveChapterResourceItem('flashcards', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="text-slate-500 hover:text-emerald-500 disabled:opacity-30 cursor-pointer" title="Move Card Left">&larr;</button>
            <button type="button" onclick="moveChapterResourceItem('flashcards', ${idx}, 1)" ${idx === deck.length - 1 ? 'disabled' : ''} class="text-slate-500 hover:text-emerald-500 disabled:opacity-30 cursor-pointer" title="Move Card Right">&rarr;</button>
            <button onclick="openModal('editFlashcard', '${escapeAttr(card.id)}')" class="text-slate-500 hover:text-brand-500 cursor-pointer"><i class="fa-solid fa-pen"></i> Edit</button>
            <button onclick="deleteResourceItem('flashcards', '${escapeAttr(card.id)}')" class="text-red-500 hover:text-red-700 cursor-pointer"><i class="fa-solid fa-trash"></i></button>
          </div>
        ` : ''}
      </div>

      <div class="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
        <div class="h-full bg-gradient-to-r from-red-500 via-brand-500 to-emerald-500 transition-all duration-300" style="width: ${pct}%"></div>
      </div>

      <div id="flashcard-scene" role="button" tabindex="0" aria-pressed="${flashcardStudyState.flipped ? 'true' : 'false'}" class="flashcard-scene h-80 cursor-pointer select-none outline-none ${enterAnimClass}" onclick="toggleFlashcardFlip()" onkeydown="if(event.key===' '||event.key==='Enter'){event.preventDefault();toggleFlashcardFlip();}">
        <div id="flashcard-tilt-wrap" class="flashcard-tilt-wrap w-full h-full">
          <div id="flashcard-inner" class="flashcard-inner ${flashcardStudyState.flipped ? 'is-flipped' : ''}">
            <div class="flashcard-face bg-gradient-to-br from-red-600 via-red-700 to-emerald-800 text-white p-8 flex flex-col justify-between items-center text-center border border-white/25">
              <div class="flashcard-glare"></div>
              <div class="w-full flex justify-between items-center text-red-100 flashcard-float-sm">
                <span class="text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20">Question</span>
                <span class="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center"><i class="fa-solid fa-rotate text-sm"></i></span>
              </div>
              <p class="text-xl sm:text-2xl font-extrabold leading-relaxed px-2 flashcard-float-lg">${escapeHtml(card.q)}</p>
              <span class="text-xs text-red-100 font-semibold bg-black/25 px-4 py-1.5 rounded-full backdrop-blur-sm border border-white/10 flashcard-float-sm">Tap to Reveal Answer</span>
            </div>

            <div class="flashcard-face flashcard-face--back bg-gradient-to-br from-emerald-600 via-green-700 to-emerald-900 text-white p-8 flex flex-col justify-between items-center text-center border border-white/25">
              <div class="flashcard-glare"></div>
              <div class="w-full flex justify-between items-center text-emerald-100 flashcard-float-sm">
                <span class="text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20">Answer</span>
                <span class="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center"><i class="fa-solid fa-check text-sm"></i></span>
              </div>
              <p class="text-xl sm:text-2xl font-extrabold leading-relaxed px-2 flashcard-float-lg">${escapeHtml(card.a)}</p>
              <span class="text-xs text-emerald-100 font-semibold bg-black/25 px-4 py-1.5 rounded-full backdrop-blur-sm border border-white/10 flashcard-float-sm">Tap to Flip Back</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Know / Don't Know Options Under Every Card -->
      <div class="grid grid-cols-2 gap-3 px-1">
        <button type="button" onclick="answerFlashcard('missed')" class="py-3.5 px-4 rounded-2xl bg-rose-500/15 hover:bg-rose-600 text-rose-600 dark:text-rose-300 hover:text-white border-2 border-rose-500/40 hover:border-rose-600 text-xs sm:text-sm font-extrabold shadow-md flex items-center justify-center gap-2 transition cursor-pointer btn-3d">
          <i class="fa-solid fa-xmark text-base"></i>
          <span>Don't Know</span>
        </button>
        <button type="button" onclick="answerFlashcard('known')" class="py-3.5 px-4 rounded-2xl bg-emerald-500/15 hover:bg-emerald-600 text-emerald-600 dark:text-emerald-300 hover:text-white border-2 border-emerald-500/40 hover:border-emerald-600 text-xs sm:text-sm font-extrabold shadow-md flex items-center justify-center gap-2 transition cursor-pointer btn-3d">
          <i class="fa-solid fa-check text-base"></i>
          <span>Know</span>
        </button>
      </div>

      <div class="flex justify-between items-center gap-3 px-1">
        <button type="button" onclick="stepFlashcardPrev()" ${idx === 0 ? 'disabled' : ''} class="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed btn-3d shadow flex items-center gap-2 cursor-pointer">
          <i class="fa-solid fa-arrow-left"></i> Previous
        </button>
        <button type="button" onclick="toggleFlashcardFlip()" class="px-5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold btn-3d shadow flex items-center gap-2 cursor-pointer">
          <i class="fa-solid fa-arrows-rotate"></i> Flip 3D
        </button>
        <span class="text-[11px] font-semibold text-slate-400">Choose Know / Don't Know for next slide</span>
      </div>
    </div>
  `;
}

// --- THREE.JS 3D OBJECT VIEWER ENGINE (INFOGRAPHIC SECTION & LIGHTBOX) ---
const active3DViewers = new Map();

function dispose3DViewerById(stageId) {
  const entry = active3DViewers.get(stageId);
  if (!entry) return;
  entry.disposed = true;
  if (entry.rafId) cancelAnimationFrame(entry.rafId);
  if (entry.resizeObserver) entry.resizeObserver.disconnect();
  if (entry.controls && typeof entry.controls.dispose === 'function') entry.controls.dispose();
  if (entry.renderer && typeof entry.renderer.dispose === 'function') {
    entry.renderer.dispose();
    if (entry.renderer.domElement && entry.renderer.domElement.parentNode) {
      entry.renderer.domElement.parentNode.removeChild(entry.renderer.domElement);
    }
  }
  active3DViewers.delete(stageId);
}

function disposeAll3DModelViewers() {
  Array.from(active3DViewers.keys()).forEach(id => dispose3DViewerById(id));
}

function initAll3DModelViewers() {
  const stages = document.querySelectorAll('[data-model-viewer="true"]');
  stages.forEach(stage => {
    if (!stage.id) stage.id = 'model3d-' + Math.random().toString(36).slice(2, 9);
    const url = stage.dataset.modelUrl || '';
    const format = stage.dataset.modelFormat || 'glb';
    mountThreeModelViewer(stage.id, url, format);
  });
}

function fitCameraTo3DObject(object, camera, controls) {
  const box = new THREE.Box3().setFromObject(object);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z, 0.001);
  const scale = 2.4 / maxDim;

  object.position.sub(center);
  const pivot = new THREE.Group();
  pivot.add(object);
  pivot.scale.setScalar(scale);

  camera.position.set(2.8, 2.0, 3.2);
  camera.near = 0.05;
  camera.far = 200;
  camera.updateProjectionMatrix();
  if (controls) {
    controls.target.set(0, 0, 0);
    controls.update();
  }
  return pivot;
}

let threeJsLoadPromise = null;
function ensureThreeJsLoaded() {
  if (typeof window.THREE !== 'undefined' && THREE.OrbitControls) return Promise.resolve(true);
  if (threeJsLoadPromise) return threeJsLoadPromise;
  const scripts = [
    'https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/controls/OrbitControls.js',
    'https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/GLTFLoader.js',
    'https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/DRACOLoader.js',
    'https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/OBJLoader.js',
    'https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/STLLoader.js'
  ];
  const loadOne = (src) => new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = () => resolve(true);
    s.onerror = () => reject(new Error('Failed to load ' + src));
    document.head.appendChild(s);
  });
  threeJsLoadPromise = (async () => {
    try {
      for (const src of scripts) await loadOne(src);
      return typeof window.THREE !== 'undefined';
    } catch (e) {
      threeJsLoadPromise = null;
      return false;
    }
  })();
  return threeJsLoadPromise;
}

async function mountThreeModelViewer(stageId, rawUrl, format) {
  const stage = document.getElementById(stageId);
  if (!stage) return;
  dispose3DViewerById(stageId);

  if (typeof window.THREE === 'undefined') {
    const ok = await ensureThreeJsLoaded();
    if (!ok || typeof window.THREE === 'undefined') {
      const statusEl = stage.querySelector('.model3d-status');
      if (statusEl) {
        statusEl.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-amber-400 text-xl"></i><span class="px-3 text-center">3D Engine unavailable offline. Check internet connection.</span>`;
      }
      return;
    }
  }

  let resolvedUrl = rawUrl;
  if (String(rawUrl).startsWith('idb://')) {
    resolvedUrl = await resolvePlayableUrl(rawUrl);
  } else if (isGoogleDriveUrl(rawUrl)) {
    resolvedUrl = resolveDriveMediaStreamUrl(rawUrl);
  }

  const width = Math.max(200, stage.clientWidth || 320);
  const height = Math.max(180, stage.clientHeight || 224);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, width / height, 0.05, 200);
  camera.position.set(2.8, 2.0, 3.2);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputEncoding = THREE.sRGBEncoding;
  stage.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.6;
  controls.minDistance = 0.7;
  controls.maxDistance = 16;

  // Studio Three-Point Lighting
  scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.15));
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0x86efac, 0.65);
  fillLight.position.set(-5, 2, -4);
  scene.add(fillLight);
  const rimLight = new THREE.DirectionalLight(0xfca5a5, 0.45);
  rimLight.position.set(0, -4, -3);
  scene.add(rimLight);

  const grid = new THREE.GridHelper(6, 16, 0x10b981, 0x334155);
  grid.position.y = -1.25;
  grid.visible = false;
  scene.add(grid);

  const entry = {
    stageId,
    scene,
    camera,
    renderer,
    controls,
    grid,
    modelRoot: null,
    wireframe: false,
    disposed: false,
    rafId: null,
    resizeObserver: null
  };
  active3DViewers.set(stageId, entry);

  const onLoaded = (loadedObj) => {
    if (entry.disposed) return;
    const pivot = fitCameraTo3DObject(loadedObj, camera, controls);
    entry.modelRoot = pivot;
    scene.add(pivot);
    const statusEl = stage.querySelector('.model3d-status');
    if (statusEl) statusEl.remove();
  };

  const onError = (err) => {
    if (entry.disposed) return;
    console.warn('3D model load failed:', err);
    const statusEl = stage.querySelector('.model3d-status');
    if (statusEl) {
      const isDrive = isGoogleDriveUrl(rawUrl);
      statusEl.style.pointerEvents = 'auto';
      statusEl.innerHTML = `
        <i class="fa-solid fa-cube text-rose-400 text-2xl"></i>
        <span class="px-4 text-center text-[11px] leading-snug">
          ${isDrive
            ? 'Google Drive blocked direct 3D streaming (CORS). Download or preview in Drive:'
            : 'Unable to load 3D file. Verify format (.GLB, .GLTF, .OBJ, .STL) and URL.'}
        </span>
        ${isDrive ? `
          <div class="flex gap-2 mt-1">
            <button type="button" onclick="openLightboxFile('${escapeAttr(rawUrl)}', 'drive-preview')" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold cursor-pointer">Drive Preview</button>
            <a href="${escapeAttr(sanitizeUrl(resolveDriveDownloadUrl(rawUrl)))}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-semibold">Download</a>
          </div>
        ` : ''}
      `;
    }
  };

  const fmt = String(format || 'glb').toLowerCase();
  try {
    if (fmt === 'glb' || fmt === 'gltf') {
      const loader = new THREE.GLTFLoader();
      if (typeof THREE.DRACOLoader !== 'undefined') {
        const draco = new THREE.DRACOLoader();
        draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
        loader.setDRACOLoader(draco);
      }
      loader.load(resolvedUrl, (gltf) => onLoaded(gltf.scene), undefined, onError);
    } else if (fmt === 'obj') {
      const loader = new THREE.OBJLoader();
      loader.load(resolvedUrl, (obj) => {
        obj.traverse(child => {
          if (child.isMesh && !child.material) {
            child.material = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.45, metalness: 0.2 });
          }
        });
        onLoaded(obj);
      }, undefined, onError);
    } else if (fmt === 'stl') {
      const loader = new THREE.STLLoader();
      loader.load(resolvedUrl, (geometry) => {
        geometry.computeVertexNormals();
        const mat = new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35, metalness: 0.25 });
        const mesh = new THREE.Mesh(geometry, mat);
        onLoaded(mesh);
      }, undefined, onError);
    } else {
      onError(new Error('Unsupported 3D format: ' + fmt));
    }
  } catch (err) {
    onError(err);
  }

  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver(() => {
      if (entry.disposed) return;
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(stage);
    entry.resizeObserver = ro;
  }

  function animate() {
    if (entry.disposed) return;
    entry.rafId = requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }
  animate();
}

function toggle3DAutoRotate(stageId, btn) {
  const entry = active3DViewers.get(stageId);
  if (!entry) return;
  entry.controls.autoRotate = !entry.controls.autoRotate;
  if (btn) btn.classList.toggle('bg-emerald-600', entry.controls.autoRotate);
  if (btn) btn.classList.toggle('text-white', entry.controls.autoRotate);
}

function toggle3DWireframe(stageId, btn) {
  const entry = active3DViewers.get(stageId);
  if (!entry || !entry.modelRoot) return;
  entry.wireframe = !entry.wireframe;
  entry.modelRoot.traverse(child => {
    if (child.isMesh && child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach(m => { m.wireframe = entry.wireframe; });
    }
  });
  if (btn) btn.classList.toggle('bg-emerald-600', entry.wireframe);
  if (btn) btn.classList.toggle('text-white', entry.wireframe);
}

function toggle3DGrid(stageId, btn) {
  const entry = active3DViewers.get(stageId);
  if (!entry || !entry.grid) return;
  entry.grid.visible = !entry.grid.visible;
  if (btn) btn.classList.toggle('bg-emerald-600', entry.grid.visible);
  if (btn) btn.classList.toggle('text-white', entry.grid.visible);
}

function reset3DCamera(stageId) {
  const entry = active3DViewers.get(stageId);
  if (!entry) return;
  entry.camera.position.set(2.8, 2.0, 3.2);
  entry.controls.target.set(0, 0, 0);
  entry.controls.update();
}

function zoom3DCamera(stageId, factor) {
  const entry = active3DViewers.get(stageId);
  if (!entry) return;
  const dir = entry.camera.position.clone().sub(entry.controls.target);
  dir.multiplyScalar(factor);
  const dist = dir.length();
  if (dist >= entry.controls.minDistance && dist <= entry.controls.maxDistance) {
    entry.camera.position.copy(entry.controls.target).add(dir);
    entry.controls.update();
  }
}

const mindmapState = {
  collapsedPaths: new Set(),
  selectedPath: '0',
  scale: 1,
  panX: 36,
  panY: 40,
  nodeMap: new Map()
};

function getMindMapBranchPalette(idx) {
  const palette = ['#059669', '#dc2626', '#10b981', '#b91c1c', '#15803d', '#ef4444'];
  return palette[idx % palette.length];
}

function toggleMindMapNodeCollapse(path) {
  if (mindmapState.collapsedPaths.has(path)) mindmapState.collapsedPaths.delete(path);
  else mindmapState.collapsedPaths.add(path);
  renderChapterDetailView(document.getElementById('app-content'));
}

function selectMindMapNode(path) {
  mindmapState.selectedPath = path;
  const info = mindmapState.nodeMap.get(path);
  const panel = document.getElementById('nlm-mindmap-detail');
  if (!panel || !info) return;
  document.querySelectorAll('.nlm-node-pill').forEach(el => {
    const active = el.dataset.mmPath === path;
    el.classList.toggle('ring-2', active);
    el.classList.toggle('ring-amber-400', active);
  });
  const safeColor = sanitizeHexColor(info.color, '#059669');
  panel.innerHTML = `
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="space-y-1">
        <div class="flex items-center gap-2">
          <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${safeColor}"></span>
          <span class="text-xs font-extrabold uppercase tracking-wider text-slate-400">${info.parentName ? `Branch: ${escapeHtml(info.parentName)}` : 'Central Topic'}</span>
        </div>
        <h4 class="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">${escapeHtml(info.name)}</h4>
        <p class="text-xs text-slate-600 dark:text-slate-300">${escapeHtml(info.note || `Explore ${info.name} concepts, definitions, and related subtopics in this chapter.`)}</p>
      </div>
      <button type="button" onclick="askTutorAboutMindMapNode('${escapeAttr(info.name)}')" class="px-3.5 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center gap-1.5 shrink-0 cursor-pointer btn-3d">
        <i class="fa-solid fa-robot"></i> Ask AI Tutor
      </button>
    </div>
  `;
}

function askTutorAboutMindMapNode(topicName) {
  appState.selectedTab = 'chatbot';
  renderChapterDetailView(document.getElementById('app-content'));
  requestAnimationFrame(() => {
    const input = document.getElementById('ai-chat-input');
    if (input) {
      input.value = `Explain ${topicName}`;
      input.focus();
    }
  });
}

function expandAllMindMapNodes() {
  mindmapState.collapsedPaths.clear();
  renderChapterDetailView(document.getElementById('app-content'));
}

function collapseAllMindMapNodes() {
  mindmapState.collapsedPaths.clear();
  mindmapState.nodeMap.forEach((val, path) => {
    if (path !== '0' && val.hasChildren) mindmapState.collapsedPaths.add(path);
  });
  renderChapterDetailView(document.getElementById('app-content'));
}

function zoomMindMap(delta) {
  mindmapState.scale = Math.max(0.45, Math.min(1.85, +(mindmapState.scale + delta).toFixed(2)));
  applyMindMapTransform();
}

function resetMindMapViewport() {
  mindmapState.scale = 1;
  mindmapState.panX = 36;
  mindmapState.panY = 40;
  applyMindMapTransform();
}

function applyMindMapTransform() {
  const stage = document.getElementById('nlm-mindmap-stage');
  if (stage) {
    stage.style.transform = `translate(${mindmapState.panX}px, ${mindmapState.panY}px) scale(${mindmapState.scale})`;
  }
  const zoomLabel = document.getElementById('nlm-zoom-label');
  if (zoomLabel) zoomLabel.textContent = `${Math.round(mindmapState.scale * 100)}%`;
}

function renderMindMapModule(node) {
  mindmapState.nodeMap.clear();
  const rootColor = sanitizeHexColor(node.color, '#059669');

  return `
    <div class="space-y-4">
      <div class="flex flex-wrap justify-between items-center gap-3 border-b border-slate-200 dark:border-slate-700 pb-3">
        <div>
          <h3 class="text-lg font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <i class="fa-solid fa-diagram-project text-emerald-500"></i> Interactive Mind Map
          </h3>
          <p class="text-[11px] text-slate-500 dark:text-slate-400">Click nodes to inspect details &bull; Click + / &minus; to expand/collapse &bull; Drag canvas to pan, scroll to zoom</p>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <button type="button" onclick="expandAllMindMapNodes()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-emerald-600 hover:text-white text-xs font-semibold cursor-pointer">Expand All</button>
          <button type="button" onclick="collapseAllMindMapNodes()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 hover:bg-emerald-600 hover:text-white text-xs font-semibold cursor-pointer">Collapse</button>
          <button type="button" onclick="zoomMindMap(-0.15)" class="px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-xs font-bold cursor-pointer" title="Zoom Out"><i class="fa-solid fa-minus"></i></button>
          <span id="nlm-zoom-label" class="px-2 text-[11px] font-bold text-slate-500 tabular-nums">${Math.round(mindmapState.scale * 100)}%</span>
          <button type="button" onclick="zoomMindMap(0.15)" class="px-2 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-xs font-bold cursor-pointer" title="Zoom In"><i class="fa-solid fa-plus"></i></button>
          <button type="button" onclick="resetMindMapViewport()" class="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-700 text-xs font-semibold cursor-pointer" title="Reset View">Fit</button>
          ${appState.isAdmin ? `
            <button onclick="openModal('editMindmap')" class="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold cursor-pointer btn-3d">
              <i class="fa-solid fa-diagram-next"></i> Builder
            </button>
            <button onclick="deleteResourceItem('mindmap')" class="px-2.5 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-red-500 text-xs font-bold cursor-pointer">
              <i class="fa-solid fa-trash"></i>
            </button>
          ` : ''}
        </div>
      </div>

      <div id="nlm-mindmap-viewport" class="nlm-mindmap-viewport border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/80">
        <div id="nlm-mindmap-stage" class="nlm-mindmap-stage">
          <svg id="nlm-mindmap-svg" class="absolute inset-0 pointer-events-none overflow-visible"></svg>
          <div id="nlm-mindmap-tree" class="relative z-10 p-4">
            ${renderMindMapTree(node, '0', rootColor, '', 0)}
          </div>
        </div>
      </div>

      <div id="nlm-mindmap-detail" class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/75 border border-slate-200 dark:border-slate-700">
        <span class="text-xs text-slate-500 dark:text-slate-400">Click any node in the mind map to view its summary or ask the AI Tutor.</span>
      </div>
    </div>
  `;
}

function renderMindMapTree(node, path = '0', inheritedColor = '#059669', parentName = '', branchIdx = 0) {
  const children = Array.isArray(node.children) ? node.children.filter(c => c && c.name) : [];
  const hasChildren = children.length > 0;
  const isCollapsed = mindmapState.collapsedPaths.has(path);
  const nodeColor = sanitizeHexColor(node.color, path === '0' ? '#059669' : sanitizeHexColor(inheritedColor, getMindMapBranchPalette(branchIdx)));
  const isSelected = mindmapState.selectedPath === path;

  mindmapState.nodeMap.set(path, {
    name: node.name || 'Topic',
    note: node.note || '',
    color: nodeColor,
    parentName,
    hasChildren
  });

  return `
    <div class="flex items-center gap-10">
      <div class="flex items-center gap-1.5 shrink-0">
        <button type="button" data-mm-path="${escapeAttr(path)}" data-mm-parent="${escapeAttr(path.includes('.') ? path.slice(0, path.lastIndexOf('.')) : '')}" data-mm-color="${escapeAttr(nodeColor)}" onclick="selectMindMapNode('${escapeAttr(path)}')" class="nlm-node-pill px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold shadow-md border text-left cursor-pointer ${isSelected ? 'ring-2 ring-amber-400' : ''} ${path === '0' ? 'text-white border-white/25' : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white border-slate-200 dark:border-slate-600'}" style="${path === '0' ? `background:${nodeColor};` : `border-left:4px solid ${nodeColor};`}">
          ${escapeHtml(node.name)}
        </button>
        ${hasChildren ? `
          <button type="button" onclick="toggleMindMapNodeCollapse('${escapeAttr(path)}')" aria-label="${isCollapsed ? 'Expand' : 'Collapse'} ${escapeAttr(node.name)}" class="w-6 h-6 rounded-full bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-emerald-600 hover:text-white text-[11px] font-extrabold flex items-center justify-center shadow cursor-pointer shrink-0">
            ${isCollapsed ? `+` : `&minus;`}
          </button>
        ` : ''}
      </div>
      ${hasChildren && !isCollapsed ? `
        <div class="flex flex-col gap-3.5">
          ${children.map((child, idx) => {
            const childPath = `${path}.${idx}`;
            const branchColor = path === '0' ? (child.color || getMindMapBranchPalette(idx)) : nodeColor;
            return renderMindMapTree(child, childPath, branchColor, node.name, idx);
          }).join('')}
        </div>
      ` : ''}
    </div>
  `;
}

function drawMindMapConnectors() {
  const stage = document.getElementById('nlm-mindmap-stage');
  const svg = document.getElementById('nlm-mindmap-svg');
  if (!stage || !svg) return;

  const prevScale = mindmapState.scale;
  const prevPanX = mindmapState.panX;
  const prevPanY = mindmapState.panY;
  stage.style.transform = 'translate(0px, 0px) scale(1)';

  const stageRect = stage.getBoundingClientRect();
  const nodes = stage.querySelectorAll('[data-mm-path]');
  const rectByPath = new Map();
  nodes.forEach(el => {
    const r = el.getBoundingClientRect();
    rectByPath.set(el.dataset.mmPath, {
      left: r.left - stageRect.left,
      right: r.right - stageRect.left,
      midY: r.top - stageRect.top + r.height / 2,
      color: sanitizeHexColor(el.dataset.mmColor, '#059669')
    });
  });

  const paths = [];
  nodes.forEach(el => {
    const p = el.dataset.mmPath;
    const parent = el.dataset.mmParent;
    if (!parent) return;
    const from = rectByPath.get(parent);
    const to = rectByPath.get(p);
    if (!from || !to) return;
    const x1 = from.right + 28;
    const y1 = from.midY;
    const x2 = to.left;
    const y2 = to.midY;
    const dx = Math.max(24, (x2 - x1) * 0.52);
    paths.push(`<path d="M ${from.right} ${y1} L ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}" fill="none" stroke="${sanitizeHexColor(to.color, '#059669')}" stroke-width="2.2" stroke-opacity="0.7" />`);
  });

  svg.setAttribute('width', String(stage.scrollWidth || 1200));
  svg.setAttribute('height', String(stage.scrollHeight || 600));
  svg.innerHTML = paths.join('');

  mindmapState.scale = prevScale;
  mindmapState.panX = prevPanX;
  mindmapState.panY = prevPanY;
  applyMindMapTransform();
}

function initMindMapViewports() {
  const viewport = document.getElementById('nlm-mindmap-viewport');
  if (!viewport) return;

  drawMindMapConnectors();
  if (mindmapState.nodeMap.has(mindmapState.selectedPath)) {
    selectMindMapNode(mindmapState.selectedPath);
  } else if (mindmapState.nodeMap.has('0')) {
    selectMindMapNode('0');
  }

  if (viewport.dataset.mmBound === 'true') return;
  viewport.dataset.mmBound = 'true';

  let dragging = false;
  let startX = 0;
  let startY = 0;
  let originX = 0;
  let originY = 0;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    dragging = true;
    startX = e.clientX;
    startY = e.clientY;
    originX = mindmapState.panX;
    originY = mindmapState.panY;
  });

  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    mindmapState.panX = originX + (e.clientX - startX);
    mindmapState.panY = originY + (e.clientY - startY);
    applyMindMapTransform();
  });

  window.addEventListener('pointerup', () => { dragging = false; });

  viewport.addEventListener('wheel', (e) => {
    e.preventDefault();
    zoomMindMap(e.deltaY < 0 ? 0.1 : -0.1);
  }, { passive: false });
}

let userAnswers = {};
let quizSubmitted = false;
function renderQuizEngine(quiz) {
  const ui = appState.data.config.uiTexts;
  if (quizSubmitted) {
    let score = 0;
    quiz.forEach((q, i) => { if (userAnswers[i] === q.answer) score++; });
    return `
      <div class="max-w-md mx-auto text-center py-8 space-y-6">
        <div class="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mx-auto text-3xl font-extrabold">
          ${score}/${quiz.length}
        </div>
        <div>
          <h3 class="text-2xl font-bold text-slate-900 dark:text-white">${escapeHtml(ui.quizCompletedTitle)}</h3>
          <p class="text-xs text-slate-400 mt-1">Score: ${Math.round((score/quiz.length)*100)}%</p>
        </div>
        <button onclick="quizSubmitted=false; userAnswers={}; renderChapterDetailView(document.getElementById('app-content'));" class="px-6 py-2.5 rounded-xl bg-brand-600 text-white font-semibold text-xs shadow-md btn-3d">${escapeHtml(ui.retryQuizBtn)}</button>
      </div>
    `;
  }

  return `
    <div class="max-w-xl mx-auto space-y-6">
      <h3 class="text-lg font-bold text-slate-900 dark:text-white">Interactive Assessment</h3>
      <div class="space-y-6 class-card-grid">
        ${quiz.map((q, idx) => `
          <div class="p-4 bg-slate-50 dark:bg-slate-900/60 rounded-xl border border-slate-200 dark:border-slate-700 relative class-card-3d">
            <div class="class-card-3d__glare"></div>
            <div class="space-y-3 class-card-3d__body">
              ${appState.isAdmin ? `
                <div class="flex justify-end gap-2">
                  <button type="button" onclick="moveChapterResourceItem('quiz', ${idx}, -1)" ${idx === 0 ? 'disabled' : ''} class="text-xs text-slate-500 hover:text-emerald-500 disabled:opacity-30" title="Move Up"><i class="fa-solid fa-arrow-up"></i></button>
                  <button type="button" onclick="moveChapterResourceItem('quiz', ${idx}, 1)" ${idx === quiz.length - 1 ? 'disabled' : ''} class="text-xs text-slate-500 hover:text-emerald-500 disabled:opacity-30" title="Move Down"><i class="fa-solid fa-arrow-down"></i></button>
                  <button onclick="openModal('editQuizItem', '${escapeAttr(q.id)}')" class="text-xs text-slate-500 hover:text-brand-500"><i class="fa-solid fa-pen"></i></button>
                  <button onclick="deleteResourceItem('quiz', '${escapeAttr(q.id)}')" class="text-xs text-red-500 hover:text-red-700"><i class="fa-solid fa-trash"></i></button>
                </div>
              ` : ''}
              <p class="font-semibold text-xs sm:text-sm text-slate-900 dark:text-white pr-4">${idx + 1}. ${escapeHtml(q.question)}</p>
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                ${q.options.map((opt, oIdx) => `
                  <button onclick="userAnswers[${idx}] = ${oIdx}; renderChapterDetailView(document.getElementById('app-content'));" class="p-2.5 rounded-lg border text-left text-xs font-medium transition class-card-3d__cta cursor-pointer ${userAnswers[idx] === oIdx ? 'bg-brand-600 text-white border-brand-600' : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-brand-500'}">
                    ${escapeHtml(opt)}
                  </button>
                `).join('')}
              </div>
            </div>
          </div>
        `).join('')}
      </div>
      <button onclick="quizSubmitted=true; renderChapterDetailView(document.getElementById('app-content'));" class="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md btn-3d" ${Object.keys(userAnswers).length < quiz.length ? 'disabled' : ''}>
        ${escapeHtml(ui.submitQuizBtn)}
      </button>
    </div>
  `;
}

let tableSearchQuery = "";
function renderDataTableModule(dt) {
  const ui = appState.data.config.uiTexts;
  if (!dt || !dt.columns) return emptyResourceState('Data Table (.CSV / Admin Grid)', 'fa-table');
  const filtered = dt.rows.filter(row => row.some(cell => String(cell).toLowerCase().includes(tableSearchQuery.toLowerCase())));
  return `
    <div class="space-y-4">
      <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h3 class="text-lg font-bold text-slate-900 dark:text-white">Reference Data Table</h3>
        <div class="flex items-center gap-2 w-full sm:w-auto">
          <input type="text" placeholder="${escapeAttr(ui.searchPlaceholder)}" value="${escapeAttr(tableSearchQuery)}" oninput="tableSearchQuery = this.value; renderChapterDetailView(document.getElementById('app-content'));" class="px-3.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-xs outline-none focus:ring-2 focus:ring-brand-500 w-full sm:w-64" />
          ${appState.isAdmin ? `<button onclick="deleteResourceItem('datatable', '${escapeAttr(dt.id)}')" class="px-3 py-1.5 rounded-xl bg-red-500 text-white text-xs font-bold hover:bg-red-600 btn-3d"><i class="fa-solid fa-trash"></i></button>` : ''}
        </div>
      </div>
      <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
        <table class="w-full text-left text-xs">
          <thead class="bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300 uppercase font-semibold">
            <tr>
              ${dt.columns.map(c => `<th class="p-3 border-b border-slate-200 dark:border-slate-700">${escapeHtml(c)}</th>`).join('')}
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
            ${filtered.map(row => `
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/40">
                ${row.map(cell => `<td class="p-3 text-slate-800 dark:text-slate-200">${escapeHtml(cell)}</td>`).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

let chatHistories = {};
function getChatHistory(chapter) {
  if (!chatHistories[chapter.id]) {
    chatHistories[chapter.id] = [
      {
        sender: 'ai',
        text: `Hi! I'm your AI Tutor for **${chapter.name}**. Ask me any question about the concepts, formulas, definitions, or problems in this chapter!`
      }
    ];
  }
  return chatHistories[chapter.id];
}

function formatChatText(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

function renderContextAwareAIChatbot(chapter) {
  const ui = appState.data.config.uiTexts;
  const messages = getChatHistory(chapter);
  return `
    <div class="max-w-2xl mx-auto flex flex-col h-[440px]">
      <div class="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-700 mb-3">
        <div class="flex items-center gap-2.5">
          <div class="w-9 h-9 rounded-xl bg-brand-500/15 text-brand-500 flex items-center justify-center text-lg">
            <i class="fa-solid fa-robot"></i>
          </div>
          <div>
            <h3 class="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">${escapeHtml(ui.aiChatTitle)}</h3>
            <p class="text-[10px] text-slate-400">${escapeHtml(ui.aiChatSubtitle)}</p>
          </div>
        </div>
        <button onclick="chatHistories['${escapeAttr(chapter.id)}'] = null; renderChapterDetailView(document.getElementById('app-content'));" class="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition" title="Clear Chat">
          <i class="fa-solid fa-rotate-right"></i> New Chat
        </button>
      </div>
      <div id="chat-box" class="flex-grow overflow-y-auto space-y-3 pr-2">
        ${messages.map(m => `
          <div class="flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}">
            <div class="max-w-[85%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-sm ${m.sender === 'user' ? 'bg-brand-600 text-white rounded-br-none' : 'bg-slate-100 dark:bg-slate-700/80 text-slate-800 dark:text-slate-100 rounded-bl-none'}">
              ${formatChatText(m.text)}
            </div>
          </div>
        `).join('')}
      </div>
      <form onsubmit="handleAIChat(event)" class="flex gap-2 pt-3 border-t border-slate-200 dark:border-slate-700 mt-3">
        <input type="text" id="ai-chat-input" placeholder="${escapeAttr(ui.aiChatPlaceholder)}" required autocomplete="off" class="flex-grow px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-xs sm:text-sm text-slate-900 dark:text-white outline-none focus:ring-2 focus:ring-brand-500" />
        <button type="submit" class="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold btn-3d"><i class="fa-solid fa-paper-plane"></i></button>
      </form>
    </div>
  `;
}

function handleAIChat(e) {
  e.preventDefault();
  const input = document.getElementById('ai-chat-input');
  const query = input.value.trim();
  if (!query) return;

  const curClass = appState.data.classes.find(c => c.id === appState.selectedClassId);
  const curMedium = curClass?.mediums?.find(m => m.id === appState.selectedMediumId);
  const curSubject = curMedium?.subjects?.find(s => s.id === appState.selectedSubjectId);
  const curChapter = curSubject?.chapters?.find(ch => ch.id === appState.selectedChapterId);
  if (!curChapter) return;

  const messages = getChatHistory(curChapter);
  messages.push({ sender: 'user', text: query });
  input.value = '';
  renderChapterDetailView(document.getElementById('app-content'));

  const responseText = synthesizeTutorResponse(query, curChapter, curSubject);
  setTimeout(() => {
    messages.push({ sender: 'ai', text: responseText });
    renderChapterDetailView(document.getElementById('app-content'));
  }, 350);
}

function tokenize(text) {
  const stopWords = new Set(['what', 'is', 'the', 'a', 'an', 'of', 'in', 'to', 'for', 'and', 'or', 'how', 'why', 'when', 'where', 'which', 'who', 'can', 'you', 'explain', 'tell', 'me', 'about', 'define', 'does', 'do', 'are', 'with', 'on', 'at', 'by', 'from', 'it', 'its', 'this', 'that', 'give', 'example']);
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 1 && !stopWords.has(w));
}

function computeMatchScore(queryTokens, targetText) {
  if (!targetText || queryTokens.length === 0) return 0;
  const targetLower = String(targetText).toLowerCase();
  const targetTokens = new Set(tokenize(targetText));
  let hits = 0;
  for (const qt of queryTokens) {
    if (targetTokens.has(qt)) hits += 2;
    else if (qt.length > 3 && targetLower.includes(qt)) hits += 1;
  }
  return hits / queryTokens.length;
}

function synthesizeTutorResponse(query, chapter, subject) {
  const qLower = query.toLowerCase().trim();
  const resources = chapter.resources || {};
  const curClass = appState.data.classes.find(c => c.id === appState.selectedClassId);
  const curMedium = curClass?.mediums?.find(m => m.id === appState.selectedMediumId);
  const isMalayalamMedium = curMedium && (curMedium.code === 'MAL' || curMedium.name.toLowerCase().includes('malayalam'));
  const isMalayalamInput = /[\u0D00-\u0D7F]/.test(query);
  const useMalayalam = isMalayalamMedium || isMalayalamInput;

  if (/^(hi|hello|hey|namaskaram|good morning|good afternoon|good evening)/.test(qLower)) {
    return useMalayalam
      ? `നമസ്കാരം! **${chapter.name}** പഠിക്കുവാൻ തയ്യാറാണോ? സംശയങ്ങൾ ചോദിക്കൂ!`
      : `Hello! Ready to study **${chapter.name}**? Ask me any concept or formula from this chapter.`;
  }

  const queryTokens = tokenize(query);
  let candidates = [];

  getResourceList(resources, 'flashcards').forEach(fc => {
    const score = Math.max(computeMatchScore(queryTokens, fc.q) * 1.2, computeMatchScore(queryTokens, fc.a));
    if (score > 0.35) candidates.push({ score, type: 'flashcard', q: fc.q, a: fc.a });
  });

  getResourceList(resources, 'quiz').forEach(qz => {
    const correctOpt = qz.options?.[qz.answer] || '';
    const score = computeMatchScore(queryTokens, `${qz.question} ${correctOpt}`);
    if (score > 0.4) candidates.push({ score, type: 'quiz', q: qz.question, a: correctOpt });
  });

  const textSources = [
    ...getResourceList(resources, 'notes').map(n => n.content || ''),
    ...getResourceList(resources, 'audio').map(a => a.content || ''),
    ...getResourceList(resources, 'video').map(v => v.content || ''),
    ...getResourceList(resources, 'slides').map(s => s.content || '')
  ];

  textSources.forEach(content => {
    if (!content) return;
    content.split(/\n+/).map(l => l.replace(/^#+\s*/, '').replace(/^\d+\.\s*/, '').trim()).filter(l => l.length > 6).forEach(line => {
      const score = computeMatchScore(queryTokens, line);
      if (score > 0.35) candidates.push({ score, type: 'note', text: line });
    });
  });

  candidates.sort((a, b) => b.score - a.score);
  if (candidates.length > 0) {
    const top = candidates[0];
    if (top.type === 'flashcard' || top.type === 'quiz') {
      return `In **${chapter.name}**, **${top.a.trim()}** answers *${top.q.trim().replace(/\?$/, '')}*.`;
    }
    if (top.type === 'note') {
      return `In **${chapter.name}**: **${top.text}**.`;
    }
  }

  return `This chapter (**${chapter.name}**) covers core concepts of ${subject?.name || 'this subject'}. Try asking about a specific formula, law, or topic from **${chapter.name}**!`;
}

function openModal(action, targetId = null) {
  modalAction = action;
  modalTargetId = targetId;
  const modal = document.getElementById('action-modal');
  const title = document.getElementById('modal-title');
  const fields = document.getElementById('modal-fields');

  fields.innerHTML = '';
  loadedFileBlob = null;
  loadedFileType = null;
  loadedModelFormat = null;
  modal.classList.remove('hidden');

  const curClass = appState.data.classes.find(c => c.id === appState.selectedClassId);
  const curMedium = curClass?.mediums?.find(m => m.id === appState.selectedMediumId);
  const curSubject = curMedium?.subjects?.find(s => s.id === appState.selectedSubjectId);
  const curChapter = curSubject?.chapters?.find(ch => ch.id === appState.selectedChapterId);
  const ui = appState.data.config.uiTexts;

  switch (action) {
    case 'syncSettings': {
      const { url: cloudUrl, key: cloudKey } = getCloudSyncConfig();
      const statusText = syncState.serverAvailable
        ? 'Connected to built-in Server API (/api/portal-data) — all admin edits sync live to every user!'
        : (cloudUrl
          ? (syncState.lastSyncError
            ? `Cloud Sync configured, but last sync had an error: ${syncState.lastSyncError}`
            : 'Connected to Cloud Sync database — admin edits sync automatically to other devices using this same Cloud URL!')
          : 'Local Browser Mode (NOT visible on other devices). GitHub Pages is static-only, so changes stay in this browser unless you connect a free Cloud Database (like Firebase RTDB) or publish portal-data.json to your GitHub repo.');
      title.textContent = "Multi-User Sync & Publish Settings";
      fields.innerHTML = `
        <div class="p-3 rounded-xl ${syncState.lastSyncError ? 'bg-rose-500/10 border-rose-500/30' : (cloudUrl || syncState.serverAvailable ? 'bg-emerald-500/10 border-emerald-500/25' : 'bg-amber-500/10 border-amber-500/30')} border text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
          <strong>Status:</strong> ${escapeHtml(statusText)}
        </div>
        <div id="sync-modal-feedback" class="hidden"></div>
        <div class="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
          <label class="block text-xs font-bold text-emerald-500">Cloud Sync JSON Endpoint (Firebase RTDB .json / JSONBin / REST API)</label>
          <input type="text" id="f-cloud-sync-url" value="${escapeAttr(cloudUrl)}" placeholder="https://your-project-default-rtdb.firebaseio.com/portal.json" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
          <label class="block text-xs font-bold text-slate-500 pt-1">Optional Auth / API Key (if required by endpoint)</label>
          <input type="password" id="f-cloud-sync-key" value="${escapeAttr(cloudKey)}" placeholder="Optional X-Master-Key or Bearer token" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
          <p class="text-[11px] text-slate-500 dark:text-slate-400 leading-snug pt-1">
            <strong>Tip for GitHub Pages:</strong> Paste your Firebase RTDB URL here, click <em>Push to Cloud</em>, then download <code>portal-data.json</code> and upload it to your GitHub repo once so every new visitor connects automatically!
          </p>
        </div>
        <div class="flex flex-wrap gap-2 pt-1">
          <button type="button" onclick="pushCurrentDataToCloud()" class="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-cloud-arrow-up"></i> Push Local Data to Cloud
          </button>
          <button type="button" onclick="fetchSharedData({ force: true })" class="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-arrows-rotate"></i> Pull Latest Now
          </button>
          <button type="button" onclick="exportPortalDataJson()" class="px-3 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-file-export"></i> Download portal-data.json
          </button>
          <button type="button" onclick="copyShareableSyncLink()" class="px-3 py-2 rounded-xl bg-slate-700 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer">
            <i class="fa-solid fa-share-nodes"></i> Copy Shareable Link
          </button>
        </div>
      `;
      break;
    }
    case 'editHomeVideos':
      title.textContent = "Home Section Background Videos (Dark & Light Theme)";
      fields.innerHTML = `
        <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed space-y-1">
          <p><strong>Best options for all devices (GitHub Pages):</strong></p>
          <p>&bull; Direct <code>.mp4</code> / <code>.webm</code> URL (e.g. commit video to your repo as <code>./videos/dark.mp4</code>, or use Firebase Storage / Cloudinary)</p>
          <p>&bull; Any <strong>YouTube video link</strong> (plays muted &amp; looped automatically)</p>
          <p class="text-amber-600 dark:text-amber-400"><strong>Note on Google Drive:</strong> Google Drive often blocks direct <code>&lt;video&gt;</code> background streaming in browsers (showing blank/black). If a Drive link doesn't play, use a repo <code>./videos/...mp4</code> file, Firebase Storage URL, or YouTube link.</p>
        </div>
        ${homeVideoLoopState.lastError ? `
          <div class="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300 font-medium">
            <i class="fa-solid fa-triangle-exclamation mr-1"></i> ${escapeHtml(homeVideoLoopState.lastError)}
          </div>
        ` : ''}
        <div class="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
          <label class="block text-xs font-bold text-emerald-500">Dark Theme Video URL / Path / YouTube Link</label>
          <input type="text" id="f-home-video-dark" value="${escapeAttr(appState.data.config.homeVideoDark || '')}" placeholder="https://.../dark-bg.mp4, YouTube link, or ./videos/dark.mp4" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
          <div class="flex items-center justify-between gap-2 pt-1">
            <button type="button" onclick="document.getElementById('home-video-dark-file').click()" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer">
              <i class="fa-solid fa-upload"></i> Upload Dark Video
            </button>
            <button type="button" onclick="document.getElementById('f-home-video-dark').value='';" class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer">
              <i class="fa-solid fa-trash"></i> Remove Dark Video
            </button>
          </div>
        </div>

        <div class="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
          <label class="block text-xs font-bold text-amber-600">Light Theme Video URL / Path / YouTube Link</label>
          <input type="text" id="f-home-video-light" value="${escapeAttr(appState.data.config.homeVideoLight || '')}" placeholder="https://.../light-bg.mp4, YouTube link, or ./videos/light.mp4" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
          <div class="flex items-center justify-between gap-2 pt-1">
            <button type="button" onclick="document.getElementById('home-video-light-file').click()" class="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold cursor-pointer">
              <i class="fa-solid fa-upload"></i> Upload Light Video
            </button>
            <button type="button" onclick="document.getElementById('f-home-video-light').value='';" class="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer">
              <i class="fa-solid fa-trash"></i> Remove Light Video
            </button>
          </div>
        </div>
      `;
      break;
    case 'editAboutSection':
      title.textContent = "Edit About Section";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Section Badge</label><input type="text" id="f-ui-aboutBadge" value="${escapeAttr(ui.aboutBadge || 'About Us')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">About Title</label><input type="text" id="f-ui-aboutTitle" value="${escapeAttr(ui.aboutTitle || '')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">About Description</label><textarea id="f-ui-aboutDescription" rows="3" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs">${escapeHtml(ui.aboutDescription || '')}</textarea></div>
      `;
      break;
    case 'editStats': {
      const st = appState.data.config?.stats || INITIAL_DATA.config.stats;
      title.textContent = "Edit Animated Statistics Boxes";
      fields.innerHTML = `
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label class="block text-xs font-semibold mb-1">Students Label</label><input type="text" id="f-st-students-label" value="${escapeAttr(st.studentsLabel || 'No. of Students')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">No. of Students</label><input type="number" min="0" id="f-st-students" value="${parseInt(st.students ?? 1250, 10)}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Courses Label</label><input type="text" id="f-st-courses-label" value="${escapeAttr(st.coursesLabel || 'Courses')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">No. of Courses</label><input type="number" min="0" id="f-st-courses" value="${parseInt(st.courses ?? 24, 10)}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Study Materials Label</label><input type="text" id="f-st-materials-label" value="${escapeAttr(st.materialsLabel || 'Study Materials')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">No. of Study Materials</label><input type="number" min="0" id="f-st-materials" value="${parseInt(st.materials ?? 680, 10)}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        </div>
      `;
      break;
    }
    case 'editBanners': {
      const banners = Array.isArray(appState.data.config?.banners) ? appState.data.config.banners : [];
      title.textContent = "Manage Wide Banners (3s Auto-Scroll)";
      fields.innerHTML = `
        <p class="text-[11px] text-slate-500 dark:text-slate-400">Paste wide image URLs or upload images. They keep their original aspect ratio and fit full width.</p>
        <div id="modal-banners-list" class="space-y-3">
          ${banners.map((b, idx) => renderBannerRowHtml(idx, b)).join('')}
        </div>
        <button type="button" onclick="addDynamicBannerRow()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
          <i class="fa-solid fa-plus"></i> Add Banner
        </button>
      `;
      break;
    }
    case 'editWelcome': {
      const w = appState.data.config?.welcome || INITIAL_DATA.config.welcome;
      title.textContent = "Edit Welcome Part (Photo & Text)";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Badge</label><input type="text" id="f-w-badge" value="${escapeAttr(w.badge || 'Welcome')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Welcome Headline</label><input type="text" id="f-w-title" value="${escapeAttr(w.title || '')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Welcome Text</label><textarea id="f-w-text" rows="4" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs">${escapeHtml(w.text || '')}</textarea></div>
        <div>
          <label class="block text-xs font-semibold mb-1">Welcome Photo URL or Upload</label>
          <input type="text" id="f-w-photo" value="${escapeAttr(w.photoUrl || '')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs mb-1" />
          <input type="file" accept="image/*" onchange="parseModalImageToInput(event, 'f-w-photo', 900)" class="w-full text-xs text-slate-400" />
        </div>
      `;
      break;
    }
    case 'editTopStudents': {
      const students = Array.isArray(appState.data.config?.topStudents) ? appState.data.config.topStudents : [];
      title.textContent = "Manage Top Students (1:1 Ratio Photos)";
      fields.innerHTML = `
        <div id="modal-students-list" class="space-y-3">
          ${students.map((s, idx) => renderStudentRowHtml(idx, s)).join('')}
        </div>
        <button type="button" onclick="addDynamicStudentRow()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
          <i class="fa-solid fa-plus"></i> Add Student
        </button>
      `;
      break;
    }
    case 'editWhyAndSpecialities': {
      const whyList = Array.isArray(appState.data.config?.whyChooseUs) ? appState.data.config.whyChooseUs : INITIAL_DATA.config.whyChooseUs;
      const specList = Array.isArray(appState.data.config?.ourSpecialities) ? appState.data.config.ourSpecialities : INITIAL_DATA.config.ourSpecialities;
      title.textContent = "Edit Why Choose Us & Our Specialities";
      fields.innerHTML = `
        <div class="flex items-center justify-between">
          <div class="font-bold text-xs text-brand-500 uppercase tracking-wider">Why Choose Us Items</div>
          <button type="button" onclick="addDynamicFeatureRow('why')" class="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold cursor-pointer"><i class="fa-solid fa-plus"></i> Add Item</button>
        </div>
        <div id="modal-why-list" class="space-y-2.5">
          ${whyList.map((w, i) => renderFeatureRowHtml('why', i, w)).join('')}
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-700">
          <div class="font-bold text-xs text-emerald-500 uppercase tracking-wider">Our Specialities Items</div>
          <button type="button" onclick="addDynamicFeatureRow('spec')" class="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer"><i class="fa-solid fa-plus"></i> Add Item</button>
        </div>
        <div id="modal-spec-list" class="space-y-2.5">
          ${specList.map((sp, i) => renderFeatureRowHtml('spec', i, sp)).join('')}
        </div>
      `;
      break;
    }
    case 'editSuccessStories': {
      const baseStories = Array.isArray(appState.data.config?.successStories) ? appState.data.config.successStories : INITIAL_DATA.config.successStories;
      const threeStories = [0, 1, 2].map(i => baseStories[i] || { id: `ss-${i + 1}`, name: '', details: '', story: '', imageUrl: '' });
      title.textContent = "Edit Success Stories (3 Boxes)";
      fields.innerHTML = threeStories.map((st, idx) => `
        <div class="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
          <div class="text-xs font-bold text-emerald-500">Story Box ${idx + 1}</div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input type="text" id="f-ss-name-${idx}" value="${escapeAttr(st.name || '')}" placeholder="Student Name" required class="px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
            <input type="text" id="f-ss-details-${idx}" value="${escapeAttr(st.details || '')}" placeholder="Class / Rank / Details" class="px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
          </div>
          <input type="text" id="f-ss-img-${idx}" value="${escapeAttr(st.imageUrl || '')}" placeholder="Image URL" class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
          <input type="file" accept="image/*" onchange="parseModalImageToInput(event, 'f-ss-img-${idx}', 400)" class="w-full text-[11px] text-slate-400" />
          <textarea id="f-ss-story-${idx}" rows="2" placeholder="Student story..." class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs">${escapeHtml(st.story || '')}</textarea>
        </div>
      `).join('');
      break;
    }
    case 'editSocialVideos': {
      const vids = Array.isArray(appState.data.config?.socialVideos) ? appState.data.config.socialVideos : [];
      title.textContent = "Manage Social Media Videos";
      fields.innerHTML = `
        <p class="text-[11px] text-slate-500 dark:text-slate-400">Supports YouTube, Instagram Reels/Posts, Facebook Videos, Google Drive, X, or direct MP4 URLs.</p>
        <div id="modal-social-videos-list" class="space-y-3">
          ${vids.map((v, idx) => renderSocialVideoRowHtml(idx, v)).join('')}
        </div>
        <button type="button" onclick="addDynamicSocialVideoRow()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
          <i class="fa-solid fa-plus"></i> Add Video Link
        </button>
      `;
      break;
    }
    case 'editGoogleReviews': {
      const gr = appState.data.config?.googleReviews || INITIAL_DATA.config.googleReviews;
      const items = Array.isArray(gr.items) ? gr.items : [];
      title.textContent = "Google Maps 5-Star Reviews";
      fields.innerHTML = `
        <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
          <p><strong>Only 5-Star Reviews are shown</strong> on the website above About Us.</p>
          <p>Add your verified 5-star reviews below, or optionally paste your Google Maps link + Place ID + Places API Key to import 5-star reviews.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div><label class="block text-xs font-semibold mb-1">Google Maps Place URL</label><input type="text" id="f-gr-place-url" value="${escapeAttr(gr.placeUrl || '')}" placeholder="https://maps.google.com/..." class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Google Place ID (Optional)</label><input type="text" id="f-gr-place-id" value="${escapeAttr(gr.placeId || '')}" placeholder="ChIJ..." class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        </div>
        <div><label class="block text-xs font-semibold mb-1">Google Places API Key (Optional)</label><input type="password" id="f-gr-api-key" value="${escapeAttr(gr.apiKey || '')}" placeholder="AIza..." class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div class="flex flex-wrap items-center gap-2">
          <button type="button" onclick="importGooglePlaces5StarReviews()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
            <i class="fa-brands fa-google"></i> Import 5-Star Reviews from Google
          </button>
          <span id="f-gr-import-status" class="hidden"></span>
        </div>
        <div id="modal-reviews-list" class="space-y-2.5">
          ${items.map((r, idx) => renderReviewRowHtml(idx, r)).join('')}
        </div>
        <button type="button" onclick="addDynamicReviewRow()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
          <i class="fa-solid fa-plus"></i> Add 5-Star Review
        </button>
      `;
      break;
    }
    case 'editProducts3d': {
      const products = Array.isArray(appState.data.config?.products3d) && appState.data.config.products3d.length > 0
        ? appState.data.config.products3d
        : INITIAL_DATA.config.products3d;
      title.textContent = "Manage 3D Showcase Products";
      fields.innerHTML = `
        <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
          <p><strong>3D Showcase Slider (Right Below Classes):</strong></p>
          <p>Upload a transparent PNG or image URL for each product, customize its title &amp; side description text (rendered in lighter Work Sans right beside the product), and reorder products using arrows.</p>
        </div>
        <div id="modal-products3d-list" class="space-y-3">
          ${products.map((p, idx) => renderProduct3dRowHtml(idx, p)).join('')}
        </div>
        <button type="button" onclick="addDynamicProduct3dRow()" class="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer">
          <i class="fa-solid fa-plus"></i> Add 3D Product
        </button>
      `;
      break;
    }
    case 'editLayoutOrder': {
      const layout = getLayoutConfig();
      title.textContent = "Universal Layout & Section Order Manager";
      const renderOrderGroup = (orderKey, label, labelsMap) => {
        const items = layout[orderKey] || DEFAULT_LAYOUT_CONFIG[orderKey] || [];
        return `
          <div class="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2" data-layout-group="${escapeAttr(orderKey)}">
            <div class="text-xs font-bold text-emerald-600 dark:text-emerald-400">${escapeHtml(label)}</div>
            <div class="space-y-1.5 layout-order-rows">
              ${items.map(k => `
                <div class="layout-order-row flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs" draggable="true" data-layout-item="${escapeAttr(k)}">
                  <div class="flex items-center gap-2 min-w-0">
                    <i class="fa-solid fa-grip-vertical text-slate-400 cursor-grab"></i>
                    <span class="font-medium truncate">${escapeHtml(labelsMap[k] || k)}</span>
                  </div>
                  <div class="flex items-center gap-1 shrink-0">
                    <button type="button" onclick="moveModalRow(this, '.layout-order-row', -1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 hover:bg-emerald-600 hover:text-white text-[10px] cursor-pointer" title="Move Up"><i class="fa-solid fa-arrow-up"></i></button>
                    <button type="button" onclick="moveModalRow(this, '.layout-order-row', 1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 hover:bg-emerald-600 hover:text-white text-[10px] cursor-pointer" title="Move Down"><i class="fa-solid fa-arrow-down"></i></button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `;
      };

      const PART_LABELS = {
        textCol: 'Hero Text Column',
        holoCol: 'Hero 3D HoloCard Column',
        badge: 'Badge',
        headline: 'Headline',
        subtext: 'Subtext / Paragraph',
        buttons: 'Action Buttons',
        media: 'Welcome Photo / Media',
        content: 'Welcome Text Content',
        title: 'Title',
        text: 'Description Text',
        button: 'Explore About Button',
        titleSide: 'Product Badge & Title Side',
        centerProduct: 'Center 3D Product Visual',
        descSide: 'Side Description Text Box',
        pomodoro: 'Pomodoro Focus Timer',
        eisenhower: 'Eisenhower Priority Matrix',
        header: 'About Header',
        welcome: 'Welcome Block',
        stats: 'Stats Counter Boxes',
        whyUs: 'Why Choose Us',
        specialities: 'Our Specialities',
        location: 'Campus Map & Address',
        students: 'No. of Students',
        courses: 'Courses',
        materials: 'Study Materials',
        brand: 'Footer Brand Column',
        contact: 'Footer Contact Column',
        social: 'Footer Social & Location Column',
        audio: 'Audio Overview',
        video: 'Video Overview',
        notes: 'Reports / Notes',
        flashcards: 'Flashcards',
        slides: 'Slides',
        mindmap: 'Mind Maps',
        quiz: 'Quiz',
        infographic: 'Infographic & 3D Objects',
        datatable: 'Data Table',
        chatbot: 'AI Tutor',
        inquiry: 'Student Admission Inquiry Form',
        footer: 'Global Footer'
      };

      fields.innerHTML = `
        <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-slate-600 dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
          <span>Drag rows or click arrows to change the order of every Home section and every sub-part across the site.</span>
          <button type="button" onclick="resetLayoutToDefaultFromModal()" class="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold cursor-pointer">
            <i class="fa-solid fa-rotate-left"></i> Reset Default Order
          </button>
        </div>
        ${renderOrderGroup('homeSectionOrder', 'Home Page Sections Order (Top to Bottom)', HOME_SECTION_LABELS)}
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          ${renderOrderGroup('heroColumnOrder', 'Hero Two-Column Order', PART_LABELS)}
          ${renderOrderGroup('heroTextPartsOrder', 'Hero Text Inner Parts', PART_LABELS)}
          ${renderOrderGroup('welcomePartsOrder', 'Welcome Section Columns', PART_LABELS)}
          ${renderOrderGroup('welcomeContentPartsOrder', 'Welcome Text Inner Parts', PART_LABELS)}
          ${renderOrderGroup('product3dPartsOrder', '3D Product Showcase Parts', PART_LABELS)}
          ${renderOrderGroup('extrasPartsOrder', 'Extras Tools Order', PART_LABELS)}
          ${renderOrderGroup('statsOrder', 'Statistics Boxes Order', PART_LABELS)}
          ${renderOrderGroup('aboutPartsOrder', 'About View Inner Parts', PART_LABELS)}
          ${renderOrderGroup('footerColOrder', 'Footer Columns Order', PART_LABELS)}
          ${renderOrderGroup('globalBottomOrder', 'Bottom Global Sections Order', PART_LABELS)}
        </div>
        ${renderOrderGroup('chapterTabOrder', 'Chapter Study Tabs Order', PART_LABELS)}
      `;
      bindLayoutDragAndDrop(fields);
      break;
    }
    case 'editFooterAndSocial': {
      const sl = appState.data.config?.socialLinks || {};
      const gf = appState.data.config?.googleForm || INITIAL_DATA.config.googleForm;
      const loc = getCampusLocationMeta();
      title.textContent = "Contact, Social Links & Google Form";
      fields.innerHTML = `
        <div class="font-bold text-xs text-brand-500 uppercase tracking-wider">Contact Us (Global Footer &amp; Map)</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div><label class="block text-xs font-semibold mb-1">Phone Number</label><input type="text" id="f-ft-phone" value="${escapeAttr(ui.aboutPhone || '+91 8129567800')}" class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Gmail / Email</label><input type="email" id="f-ft-email" value="${escapeAttr(ui.aboutEmail || '')}" class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        </div>
        <div><label class="block text-xs font-semibold mb-1">Location / Address Label</label><input type="text" id="f-ft-location" value="${escapeAttr(ui.aboutLocation || '')}" class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div><label class="block text-xs font-semibold mb-1">Latitude</label><input type="text" id="f-ft-lat" value="${escapeAttr(loc.lat)}" placeholder="10.701390" class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-mono" /></div>
          <div><label class="block text-xs font-semibold mb-1">Longitude</label><input type="text" id="f-ft-lng" value="${escapeAttr(loc.lng)}" placeholder="76.740577" class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-mono" /></div>
        </div>

        <div class="font-bold text-xs text-indigo-500 uppercase tracking-wider pt-2 border-t border-slate-200 dark:border-slate-700">Social Media Links</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div><label class="block text-xs font-semibold mb-1">Facebook URL</label><input type="url" id="f-sl-fb" value="${escapeAttr(sl.facebook || '')}" placeholder="https://facebook.com/..." class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Instagram URL</label><input type="url" id="f-sl-ig" value="${escapeAttr(sl.instagram || '')}" placeholder="https://instagram.com/..." class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">YouTube URL</label><input type="url" id="f-sl-yt" value="${escapeAttr(sl.youtube || '')}" placeholder="https://youtube.com/..." class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">X (Twitter) URL</label><input type="url" id="f-sl-x" value="${escapeAttr(sl.x || '')}" placeholder="https://x.com/..." class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        </div>

        <div class="font-bold text-xs text-emerald-500 uppercase tracking-wider pt-2 border-t border-slate-200 dark:border-slate-700">Google Form Direct Submission</div>
        <div><label class="block text-xs font-semibold mb-1">Google Form URL</label><input type="url" id="f-gf-url" value="${escapeAttr(gf.url || '')}" class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div class="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-2">
          <label class="block text-[11px] font-bold text-emerald-600 dark:text-emerald-300">Auto-Detect Entry IDs from Pre-filled Link</label>
          <div class="flex gap-2">
            <input type="url" id="f-gf-prefill-link" placeholder="Paste Google Form -> Get pre-filled link URL here..." class="flex-grow px-2.5 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-900 text-[11px]" />
            <button type="button" onclick="parseGoogleFormPrefillLink()" class="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold shrink-0 cursor-pointer">Auto-Map</button>
          </div>
          <p id="f-gf-prefill-status" class="hidden"></p>
        </div>
        <p class="text-[11px] text-slate-400">Or enter the <code>entry.123456</code> field IDs manually for silent direct submit:</p>
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
          <input type="text" id="f-gf-name" value="${escapeAttr(gf.entryName || '')}" placeholder="entry.xxx (Name)" class="px-2.5 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-[11px]" />
          <input type="text" id="f-gf-email" value="${escapeAttr(gf.entryEmail || '')}" placeholder="entry.xxx (Email)" class="px-2.5 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-[11px]" />
          <input type="text" id="f-gf-phone" value="${escapeAttr(gf.entryPhone || '')}" placeholder="entry.xxx (Phone)" class="px-2.5 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-[11px]" />
          <input type="text" id="f-gf-district" value="${escapeAttr(gf.entryDistrict || '')}" placeholder="entry.xxx (District)" class="px-2.5 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-[11px]" />
          <input type="text" id="f-gf-course" value="${escapeAttr(gf.entryCourse || '')}" placeholder="entry.xxx (Course)" class="px-2.5 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-[11px]" />
        </div>
      `;
      break;
    }
    case 'editTickers': {
      const cfg = appState.data.config || {};
      title.textContent = "Edit Moving Ticker Bars";
      fields.innerHTML = `
        <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
          Enter text for each moving bar. To separate multiple announcements, use <code>|</code> or put each update on a new line.
        </div>
        <div>
          <label class="block text-xs font-medium mb-1">Hero Bottom Moving Bar Text</label>
          <textarea id="f-hero-ticker" rows="3" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs">${escapeHtml(cfg.heroTickerText ?? INITIAL_DATA.config.heroTickerText)}</textarea>
        </div>
        <div>
          <label class="block text-xs font-medium mb-1">Latest Updates Moving Bar Text (Between Banners &amp; Quick Class Access)</label>
          <textarea id="f-updates-ticker" rows="3" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs">${escapeHtml(cfg.updatesTickerText ?? INITIAL_DATA.config.updatesTickerText)}</textarea>
        </div>
      `;
      break;
    }
    case 'editGlobalConfig':
      title.textContent = "Edit Portal Branding & Every Static Text";
      fields.innerHTML = `
        <div class="border-b border-slate-200 dark:border-slate-700 pb-3 mb-2 font-bold text-brand-500 text-xs uppercase tracking-wider">Branding & Home Section</div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div><label class="block text-xs font-semibold mb-1">Portal / Brand Name</label><input type="text" id="f-brand-name" value="${escapeAttr(appState.data.config?.brandName || 'New GURUKULAM')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
          <div><label class="block text-xs font-semibold mb-1">Header Subtitle</label><input type="text" id="f-header-subtitle" value="${escapeAttr(appState.data.config?.headerSubtitle || 'Learning Portal')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        </div>
        <div><label class="block text-xs font-semibold mb-1">Logo Image URL or Local File Upload</label><input type="text" id="f-logo-url" value="${escapeAttr(appState.data.config?.logoUrl || '')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs mb-1" /><input type="file" accept="image/*" onchange="parseLogoFile(event)" class="w-full text-xs text-slate-400" /></div>
        <div><label class="block text-xs font-semibold mb-1">Home Headline</label><input type="text" id="f-ui-homeHeadline" value="${escapeAttr(ui.homeHeadline || '')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Home Subtext</label><input type="text" id="f-ui-homeSubtext" value="${escapeAttr(ui.homeSubtext || '')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Start Now Button Text</label><input type="text" id="f-ui-startNowBtn" value="${escapeAttr(ui.startNowBtn || 'Start Now')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Quick Start - Class 10 Button Text</label><input type="text" id="f-ui-quickStartClass10Btn" value="${escapeAttr(ui.quickStartClass10Btn || 'Quick Start - Class 10')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Classes View Title</label><input type="text" id="f-ui-classesTitle" value="${escapeAttr(ui.classesTitle || '')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Classes Subtitle</label><input type="text" id="f-ui-classesSubtitle" value="${escapeAttr(ui.classesSubtitle || '')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
      `;
      break;
    case 'addClass':
      title.textContent = "Add Class";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Class Name</label><input type="text" id="f-name" placeholder="Class 11" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Description</label><input type="text" id="f-desc" placeholder="Higher Secondary Standard" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Class Image URL or Upload Image</label><input type="text" id="f-img-url" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs mb-1" /><input type="file" accept="image/*" onchange="parseClassImageFile(event)" class="w-full text-xs text-slate-400" /></div>
      `;
      break;
    case 'editClass':
      title.textContent = "Edit Class Texts & Image";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Class Name</label><input type="text" id="f-name" value="${escapeAttr(curClass?.name || '')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Description</label><input type="text" id="f-desc" value="${escapeAttr(curClass?.description || '')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Class Image URL or Upload Image</label><input type="text" id="f-img-url" value="${escapeAttr(curClass?.imageUrl || '')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs mb-1" /><input type="file" accept="image/*" onchange="parseClassImageFile(event)" class="w-full text-xs text-slate-400" /></div>
      `;
      break;
    case 'addMedium':
      title.textContent = "Add Instruction Medium";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Medium Name</label><input type="text" id="f-name" placeholder="Malayalam Medium" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Language Code</label><input type="text" id="f-code" placeholder="MAL" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Medium Image URL or Upload Image</label><input type="text" id="f-img-url" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs mb-1" /><input type="file" accept="image/*" onchange="parseClassImageFile(event)" class="w-full text-xs text-slate-400" /></div>
      `;
      break;
    case 'editMedium': {
      const med = curClass?.mediums?.find(m => m.id === targetId);
      title.textContent = "Edit Medium Texts & Image";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Medium Name</label><input type="text" id="f-name" value="${escapeAttr(med?.name || '')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Language Code</label><input type="text" id="f-code" value="${escapeAttr(med?.code || '')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Medium Image URL or Upload Image</label><input type="text" id="f-img-url" value="${escapeAttr(med?.imageUrl || '')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs mb-1" /><input type="file" accept="image/*" onchange="parseClassImageFile(event)" class="w-full text-xs text-slate-400" /></div>
      `;
      break;
    }
    case 'addSubject':
      title.textContent = "Add Subject";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Subject Name</label><input type="text" id="f-name" placeholder="Chemistry" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Subject Code</label><input type="text" id="f-code" placeholder="CHEM10" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Description</label><input type="text" id="f-desc" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Subject Image URL or Upload Image</label><input type="text" id="f-img-url" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs mb-1" /><input type="file" accept="image/*" onchange="parseClassImageFile(event)" class="w-full text-xs text-slate-400" /></div>
      `;
      break;
    case 'editSubject': {
      const sbj = curMedium?.subjects?.find(s => s.id === targetId);
      title.textContent = "Edit Subject Texts & Image";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Subject Name</label><input type="text" id="f-name" value="${escapeAttr(sbj?.name || '')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Subject Code</label><input type="text" id="f-code" value="${escapeAttr(sbj?.code || '')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Description</label><input type="text" id="f-desc" value="${escapeAttr(sbj?.description || '')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Subject Image URL or Upload Image</label><input type="text" id="f-img-url" value="${escapeAttr(sbj?.imageUrl || '')}" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs mb-1" /><input type="file" accept="image/*" onchange="parseClassImageFile(event)" class="w-full text-xs text-slate-400" /></div>
      `;
      break;
    }
    case 'addChapter':
      title.textContent = "Add Chapter";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Chapter Title</label><input type="text" id="f-name" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Description</label><textarea id="f-desc" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"></textarea></div>
      `;
      break;
    case 'editChapter': {
      const ch = curSubject?.chapters?.find(c => c.id === targetId);
      title.textContent = "Edit Chapter";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Chapter Title</label><input type="text" id="f-name" value="${escapeAttr(ch?.name || '')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Description</label><textarea id="f-desc" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs">${escapeHtml(ch?.description || '')}</textarea></div>
      `;
      break;
    }
    case 'uploadResource': {
      const tab = targetId;
      const restr = FILE_RESTRICTIONS[tab] || { accept: "*", label: "File Resource" };
      title.textContent = `Add File / Item to ${restr.label}`;
      renderResourceFormFields(fields, tab, restr);
      break;
    }
    case 'editResourceItem': {
      const { tab, id } = targetId;
      const list = getResourceList(curChapter.resources, tab);
      const item = list.find(i => i.id === id);
      const fmtVal = item?.modelFormat || 'auto';
      title.textContent = "Edit Resource Item";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Resource Title</label><input type="text" id="f-res-title" value="${escapeAttr(item?.title || '')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">File Path / Google Drive Link / URL</label><input type="text" id="f-res-url" value="${escapeAttr(item?.url || '')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        ${tab === 'infographic' ? `
          <div>
            <label class="block text-xs font-semibold mb-1">Infographic / 3D Object Format</label>
            <select id="f-res-format" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs">
              <option value="auto" ${fmtVal === 'auto' ? 'selected' : ''}>Auto-detect from file/URL</option>
              <option value="image" ${fmtVal === 'image' ? 'selected' : ''}>Image (.JPG, .PNG, .WEBP, Drive Image)</option>
              <option value="pdf" ${fmtVal === 'pdf' ? 'selected' : ''}>PDF Document (.PDF, Drive PDF)</option>
              <option value="glb" ${fmtVal === 'glb' ? 'selected' : ''}>3D Object (.GLB)</option>
              <option value="gltf" ${fmtVal === 'gltf' ? 'selected' : ''}>3D Object (.GLTF)</option>
              <option value="obj" ${fmtVal === 'obj' ? 'selected' : ''}>3D Object (.OBJ)</option>
              <option value="stl" ${fmtVal === 'stl' ? 'selected' : ''}>3D Object (.STL)</option>
            </select>
          </div>
        ` : ''}
        <div><label class="block text-xs font-semibold mb-1">Notes / Description</label><textarea id="f-res-content" rows="3" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs">${escapeHtml(item?.content || '')}</textarea></div>
      `;
      break;
    }
    case 'editFlashcard': {
      const list = getResourceList(curChapter.resources, 'flashcards');
      const card = list.find(c => c.id === targetId);
      title.textContent = "Edit Flashcard";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Front / Question</label><input type="text" id="f-fc-q" value="${escapeAttr(card?.q || '')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Back / Answer</label><input type="text" id="f-fc-a" value="${escapeAttr(card?.a || '')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
      `;
      break;
    }
    case 'editQuizItem': {
      const list = getResourceList(curChapter.resources, 'quiz');
      const quiz = list.find(q => q.id === targetId);
      title.textContent = "Edit Quiz Question";
      fields.innerHTML = `
        <div><label class="block text-xs font-semibold mb-1">Question</label><input type="text" id="f-qz-q" value="${escapeAttr(quiz?.question || '')}" required class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Option 1</label><input type="text" id="f-qz-o0" value="${escapeAttr(quiz?.options[0] || '')}" required class="w-full px-2 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Option 2</label><input type="text" id="f-qz-o1" value="${escapeAttr(quiz?.options[1] || '')}" required class="w-full px-2 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Option 3</label><input type="text" id="f-qz-o2" value="${escapeAttr(quiz?.options[2] || '')}" required class="w-full px-2 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Option 4</label><input type="text" id="f-qz-o3" value="${escapeAttr(quiz?.options[3] || '')}" required class="w-full px-2 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
        <div><label class="block text-xs font-semibold mb-1">Correct Answer Index (0-3)</label><input type="number" min="0" max="3" id="f-qz-ans" value="${parseInt(quiz?.answer || 0, 10)}" required class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
      `;
      break;
    }
    case 'editMindmap':
      title.textContent = "Mind Map Builder";
      renderMindMapBuilder(fields);
      break;
  }
}

function renderResourceFormFields(container, tab, restr) {
  if (['flashcards', 'quiz', 'datatable'].includes(tab)) {
    container.innerHTML = `
      <div class="p-3 bg-amber-500/10 rounded-xl border border-amber-500/30 text-xs space-y-1">
        <p class="font-bold text-amber-500">CSV Upload or Google Drive / Google Sheets Link</p>
        <p class="text-slate-400">Flashcards CSV: <code>Question/Front, Answer/Back</code></p>
        <p class="text-slate-400">Quiz CSV: <code>Question, Option1, Option2, Option3, Option4, CorrectIndex</code></p>
        <p class="text-slate-400">Data Table CSV: <code>Header1, Header2, ...</code> followed by data rows</p>
      </div>
      <div>
        <label class="block text-xs font-semibold mb-1">Google Drive CSV Link or Google Sheets Link</label>
        <div class="flex gap-2">
          <input type="text" id="f-csv-url" placeholder="https://docs.google.com/spreadsheets/d/... or Drive CSV link" class="flex-grow px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" />
          <button type="button" onclick="loadCsvFromUrl()" class="px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shrink-0 cursor-pointer">
            <i class="fa-solid fa-cloud-arrow-down"></i> Load Link
          </button>
        </div>
        <p id="f-csv-status" class="text-[11px] mt-1 hidden"></p>
      </div>
      <div>
        <label class="block text-xs font-semibold mb-1">OR Select Local CSV File (${restr.accept})</label>
        <input type="file" accept="${restr.accept}" id="f-csv-file" onchange="parseLocalCsvFile(event)" class="w-full text-xs text-slate-400" />
      </div>
      <div class="text-center text-xs text-slate-400 font-bold">OR Direct CSV Input</div>
      <textarea id="f-raw-csv" rows="5" placeholder="Paste CSV text here..." class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-mono"></textarea>
    `;
  } else {
    container.innerHTML = `
      <div class="p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/25 text-[11px] text-slate-500 dark:text-slate-300">
        <i class="fa-brands fa-google-drive text-indigo-400 mr-1"></i>
        Paste any <strong>Google Drive sharing link</strong> (set to <em>Anyone with the link</em>), direct URL, or upload a local file below.
      </div>
      <div><label class="block text-xs font-semibold mb-1">Resource Title</label><input type="text" id="f-res-title" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
      <div><label class="block text-xs font-semibold mb-1">Google Drive Link / Direct URL / Path</label><input type="text" id="f-res-url" placeholder="https://drive.google.com/file/d/.../view?usp=sharing" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs" /></div>
      ${tab === 'infographic' ? `
        <div>
          <label class="block text-xs font-semibold mb-1">Content Format (Image, PDF, or 3D Object)</label>
          <select id="f-res-format" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs">
            <option value="auto">Auto-detect (from file extension or URL)</option>
            <option value="image">Image (.JPG, .PNG, .WEBP, Drive Image)</option>
            <option value="pdf">PDF Document (.PDF, Drive PDF)</option>
            <option value="glb">3D Object (.GLB)</option>
            <option value="gltf">3D Object (.GLTF)</option>
            <option value="obj">3D Object (.OBJ)</option>
            <option value="stl">3D Object (.STL)</option>
          </select>
        </div>
      ` : ''}
      <div><label class="block text-xs font-semibold mb-1">OR Choose Local File (${restr.accept})</label><input type="file" accept="${restr.accept}" id="f-local-file" onchange="parseLocalFile(event, '${restr.accept}')" class="w-full text-xs text-slate-400" /></div>
      <div><label class="block text-xs font-semibold mb-1">Notes / Description</label><textarea id="f-res-content" rows="3" class="w-full px-3 py-2 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs"></textarea></div>
    `;
  }
}

async function loadCsvFromUrl() {
  const urlInput = document.getElementById('f-csv-url');
  const rawInput = document.getElementById('f-raw-csv');
  const statusEl = document.getElementById('f-csv-status');
  const url = urlInput ? urlInput.value.trim() : '';
  if (!url) return;

  if (statusEl) {
    statusEl.className = 'text-[11px] mt-1 text-indigo-400 font-medium';
    statusEl.textContent = 'Fetching CSV from link...';
    statusEl.classList.remove('hidden');
  }
  try {
    const csvText = await fetchCsvTextFromUrl(url);
    if (rawInput) rawInput.value = csvText;
    if (statusEl) {
      const rowCount = parseCsvRows(csvText).length;
      statusEl.className = 'text-[11px] mt-1 text-emerald-500 font-semibold';
      statusEl.textContent = `Loaded ${rowCount} CSV row(s) successfully!`;
    }
  } catch (err) {
    const dlUrl = resolveDriveDownloadUrl(url);
    if (statusEl) {
      statusEl.className = 'text-[11px] mt-1 text-amber-500 leading-snug';
      statusEl.innerHTML = `Browser blocked direct CORS fetch from this link. <a href="${escapeAttr(dlUrl)}" target="_blank" class="underline font-bold">Download CSV</a> or share as a Google Sheet (Anyone with link) for 1-click loading.`;
    }
  }
}

let loadedFileBlob = null;
let loadedFileType = null;
let loadedModelFormat = null;

function parseLogoFile(e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (evt) {
      document.getElementById('f-logo-url').value = evt.target.result;
    };
    reader.readAsDataURL(file);
  }
}

function parseClassImageFile(e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (evt) {
      document.getElementById('f-img-url').value = evt.target.result;
    };
    reader.readAsDataURL(file);
  }
}

async function parseLocalFile(e) {
  const file = e.target.files[0];
  if (!file) return;

  const ext = (file.name.split('.').pop() || '').toLowerCase();
  loadedFileType = file.type || (['glb', 'gltf', 'obj', 'stl'].includes(ext) ? `model/${ext}` : 'application/octet-stream');
  loadedModelFormat = ['glb', 'gltf', 'obj', 'stl', 'pdf'].includes(ext) ? ext : null;

  const fmtSelect = document.getElementById('f-res-format');
  if (fmtSelect && loadedModelFormat) {
    fmtSelect.value = loadedModelFormat;
  } else if (fmtSelect && file.type && file.type.startsWith('image/')) {
    fmtSelect.value = 'image';
  }

  const titleInput = document.getElementById('f-res-title');
  if (titleInput && !titleInput.value) {
    titleInput.value = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
  }

  const urlInput = document.getElementById('f-res-url');
  const serverUrl = await tryUploadFileToServer(file);
  if (serverUrl) {
    loadedFileBlob = serverUrl;
    if (urlInput) urlInput.value = serverUrl;
    return;
  }

  try {
    const idbUrl = await saveFileToIDB(file);
    loadedFileBlob = idbUrl;
    if (urlInput) urlInput.value = idbUrl;
    if (!syncState.serverAvailable && window.location.protocol !== 'file:') {
      alert('Note: Local files uploaded from your device (idb://) are stored ONLY inside this browser and will NOT appear on other users\' devices on GitHub Pages. For multi-device sharing, upload the file to Google Drive and paste its sharing link instead.');
    }
  } catch (err) {
    if (loadedFileBlob && loadedFileBlob.startsWith('blob:')) {
      URL.revokeObjectURL(loadedFileBlob);
    }
    loadedFileBlob = URL.createObjectURL(file);
    if (urlInput) urlInput.value = loadedFileBlob;
  }
}

function parseLocalCsvFile(e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (evt) {
      const rawInput = document.getElementById('f-raw-csv');
      if (rawInput) rawInput.value = evt.target.result;
    };
    reader.readAsText(file);
  }
}

function parseModalImageToInput(event, inputId, maxWidth = 1200) {
  const file = event.target.files?.[0];
  if (!file) return;
  const isTransparentType = /image\/(png|webp|svg\+xml|gif)/i.test(file.type || '');
  const reader = new FileReader();
  reader.onload = (evt) => {
    if (file.type === 'image/svg+xml') {
      const target = document.getElementById(inputId);
      if (target) target.value = evt.target.result;
      return;
    }
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let w = img.width;
      let h = img.height;
      if (w > maxWidth) {
        h *= maxWidth / w;
        w = maxWidth;
      }
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const target = document.getElementById(inputId);
      if (target) {
        target.value = isTransparentType ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.86);
      }
    };
    img.src = evt.target.result;
  };
  reader.readAsDataURL(file);
}

function moveModalRow(btn, rowSelector, dir) {
  const row = btn.closest(rowSelector);
  const parent = row?.parentElement;
  if (!row || !parent) return;
  if (dir < 0 && row.previousElementSibling) {
    parent.insertBefore(row, row.previousElementSibling);
  } else if (dir > 0 && row.nextElementSibling) {
    parent.insertBefore(row.nextElementSibling, row);
  }
}

function bindLayoutDragAndDrop(root) {
  if (!root) return;
  let draggedRow = null;
  root.querySelectorAll('.layout-order-row').forEach(row => {
    row.addEventListener('dragstart', () => {
      draggedRow = row;
      row.classList.add('opacity-50');
    });
    row.addEventListener('dragend', () => {
      row.classList.remove('opacity-50');
      draggedRow = null;
    });
    row.addEventListener('dragover', (e) => {
      if (!draggedRow || draggedRow.parentElement !== row.parentElement) return;
      e.preventDefault();
      const rect = row.getBoundingClientRect();
      const after = (e.clientY - rect.top) > rect.height / 2;
      if (after) row.parentElement.insertBefore(draggedRow, row.nextSibling);
      else row.parentElement.insertBefore(draggedRow, row);
    });
  });
}

function resetLayoutToDefaultFromModal() {
  if (!confirm('Reset all sections, parts, and tab orders back to the default layout?')) return;
  appState.data.config.layout = JSON.parse(JSON.stringify(DEFAULT_LAYOUT_CONFIG));
  saveData();
  renderBreadcrumb();
  openModal('editLayoutOrder');
  renderView();
}

function renderBannerRowHtml(idx, b = {}) {
  return `
    <div class="modal-banner-row p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
      <div class="flex justify-between items-center">
        <span class="text-[11px] font-bold text-emerald-500">Banner</span>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="moveModalRow(this, '.modal-banner-row', -1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] cursor-pointer" title="Move Up"><i class="fa-solid fa-arrow-up"></i></button>
          <button type="button" onclick="moveModalRow(this, '.modal-banner-row', 1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] cursor-pointer" title="Move Down"><i class="fa-solid fa-arrow-down"></i></button>
          <button type="button" onclick="this.closest('.modal-banner-row').remove()" class="text-xs text-rose-500 cursor-pointer ml-1"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
      <input type="text" id="f-ban-url-${idx}" data-ban-url="1" value="${escapeAttr(b.imageUrl || '')}" placeholder="Wide banner image URL" class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
      <input type="text" data-ban-title="1" value="${escapeAttr(b.title || '')}" placeholder="Banner alt title (optional)" class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
      <input type="file" accept="image/*" onchange="parseModalImageToInput(event, 'f-ban-url-${idx}', 1600)" class="w-full text-[11px] text-slate-400" />
    </div>
  `;
}

function addDynamicBannerRow() {
  const list = document.getElementById('modal-banners-list');
  if (!list) return;
  const idx = Date.now();
  list.insertAdjacentHTML('beforeend', renderBannerRowHtml(idx, {}));
}

function renderStudentRowHtml(idx, s = {}) {
  return `
    <div class="modal-student-row p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
      <div class="flex justify-between items-center">
        <span class="text-[11px] font-bold text-emerald-500">Student</span>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="moveModalRow(this, '.modal-student-row', -1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] cursor-pointer" title="Move Up"><i class="fa-solid fa-arrow-up"></i></button>
          <button type="button" onclick="moveModalRow(this, '.modal-student-row', 1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] cursor-pointer" title="Move Down"><i class="fa-solid fa-arrow-down"></i></button>
          <button type="button" onclick="this.closest('.modal-student-row').remove()" class="text-xs text-rose-500 cursor-pointer ml-1"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input type="text" data-stu-name="1" value="${escapeAttr(s.name || '')}" placeholder="Student Name" class="px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
        <input type="text" data-stu-ach="1" value="${escapeAttr(s.achievement || '')}" placeholder="Achievement / Score" class="px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
      </div>
      <input type="text" id="f-stu-img-${idx}" data-stu-img="1" value="${escapeAttr(s.imageUrl || '')}" placeholder="1:1 Square Photo URL" class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
      <input type="file" accept="image/*" onchange="parseModalImageToInput(event, 'f-stu-img-${idx}', 600)" class="w-full text-[11px] text-slate-400" />
    </div>
  `;
}

function addDynamicStudentRow() {
  const list = document.getElementById('modal-students-list');
  if (!list) return;
  list.insertAdjacentHTML('beforeend', renderStudentRowHtml(Date.now(), {}));
}

function renderFeatureRowHtml(kind, idx, item = {}) {
  return `
    <div class="modal-feature-row p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-1.5" data-feature-kind="${escapeAttr(kind)}">
      <div class="flex justify-between items-center">
        <span class="text-[10px] font-bold uppercase text-slate-400">${kind === 'why' ? 'Why Us Item' : 'Speciality Item'}</span>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="moveModalRow(this, '.modal-feature-row', -1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] cursor-pointer" title="Move Up"><i class="fa-solid fa-arrow-up"></i></button>
          <button type="button" onclick="moveModalRow(this, '.modal-feature-row', 1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] cursor-pointer" title="Move Down"><i class="fa-solid fa-arrow-down"></i></button>
          <button type="button" onclick="this.closest('.modal-feature-row').remove()" class="text-xs text-rose-500 cursor-pointer ml-1"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <input type="text" data-feat-icon="1" value="${escapeAttr(item.icon || 'fa-star')}" placeholder="fa-star" class="px-2.5 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
        <input type="text" data-feat-title="1" value="${escapeAttr(item.title || '')}" placeholder="Title" class="sm:col-span-2 px-2.5 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
      </div>
      <input type="text" data-feat-desc="1" value="${escapeAttr(item.description || '')}" placeholder="Description" class="w-full px-2.5 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
    </div>
  `;
}

function addDynamicFeatureRow(kind) {
  const list = document.getElementById(kind === 'why' ? 'modal-why-list' : 'modal-spec-list');
  if (!list) return;
  list.insertAdjacentHTML('beforeend', renderFeatureRowHtml(kind, Date.now(), {}));
}

function renderSocialVideoRowHtml(idx, v = {}) {
  return `
    <div class="modal-sv-row p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
      <div class="flex justify-between items-center">
        <span class="text-[11px] font-bold text-rose-500">Video</span>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="moveModalRow(this, '.modal-sv-row', -1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] cursor-pointer" title="Move Up"><i class="fa-solid fa-arrow-up"></i></button>
          <button type="button" onclick="moveModalRow(this, '.modal-sv-row', 1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] cursor-pointer" title="Move Down"><i class="fa-solid fa-arrow-down"></i></button>
          <button type="button" onclick="this.closest('.modal-sv-row').remove()" class="text-xs text-rose-500 cursor-pointer ml-1"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input type="text" data-sv-title="1" value="${escapeAttr(v.title || '')}" placeholder="Video Title" class="px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
        <input type="text" data-sv-platform="1" value="${escapeAttr(v.platform || 'YouTube')}" placeholder="YouTube / Instagram / Facebook" class="px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
      </div>
      <input type="url" data-sv-url="1" value="${escapeAttr(v.url || '')}" placeholder="https://..." class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
    </div>
  `;
}

function addDynamicSocialVideoRow() {
  const list = document.getElementById('modal-social-videos-list');
  if (!list) return;
  list.insertAdjacentHTML('beforeend', renderSocialVideoRowHtml(Date.now(), {}));
}

function renderReviewRowHtml(idx, r = {}) {
  return `
    <div class="modal-gr-row p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
      <div class="flex justify-between items-center">
        <span class="text-[11px] font-bold text-amber-500">5-Star Review</span>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="moveModalRow(this, '.modal-gr-row', -1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] cursor-pointer" title="Move Up"><i class="fa-solid fa-arrow-up"></i></button>
          <button type="button" onclick="moveModalRow(this, '.modal-gr-row', 1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] cursor-pointer" title="Move Down"><i class="fa-solid fa-arrow-down"></i></button>
          <button type="button" onclick="this.closest('.modal-gr-row').remove()" class="text-xs text-rose-500 cursor-pointer ml-1"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input type="text" data-gr-author="1" value="${escapeAttr(r.author || '')}" placeholder="Reviewer Name" class="px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
        <input type="text" data-gr-time="1" value="${escapeAttr(r.time || '')}" placeholder="e.g. 2 weeks ago" class="px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
      </div>
      <textarea data-gr-text="1" rows="2" placeholder="5-star review text..." class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs">${escapeHtml(r.text || '')}</textarea>
    </div>
  `;
}

function addDynamicReviewRow() {
  const list = document.getElementById('modal-reviews-list');
  if (!list) return;
  list.insertAdjacentHTML('beforeend', renderReviewRowHtml(Date.now(), {}));
}

function renderProduct3dRowHtml(idx, p = {}) {
  const inputId = `f-p3d-img-${idx}`;
  return `
    <div class="modal-p3d-row p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2">
      <div class="flex justify-between items-center">
        <span class="text-[11px] font-bold text-emerald-500">3D Showcase Product</span>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="moveModalRow(this, '.modal-p3d-row', -1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] cursor-pointer" title="Move Up"><i class="fa-solid fa-arrow-up"></i></button>
          <button type="button" onclick="moveModalRow(this, '.modal-p3d-row', 1)" class="px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-[10px] cursor-pointer" title="Move Down"><i class="fa-solid fa-arrow-down"></i></button>
          <button type="button" onclick="this.closest('.modal-p3d-row').remove()" class="text-xs text-rose-500 cursor-pointer ml-1"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <input type="text" data-p3d-badge="1" value="${escapeAttr(p.badge || 'Featured Study Kit')}" placeholder="Badge (e.g. Featured Study Kit)" class="px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
        <input type="text" data-p3d-title="1" value="${escapeAttr(p.title || '')}" placeholder="Product Title" class="px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
      </div>
      <input type="text" id="${inputId}" data-p3d-img="1" value="${escapeAttr(p.imageUrl || '')}" placeholder="Product Image URL or upload PNG below" class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs" />
      <input type="file" accept="image/*" onchange="parseModalImageToInput(event, '${inputId}', 1000)" class="w-full text-[11px] text-slate-400" />
      <textarea data-p3d-sidetext="1" rows="2" placeholder="Less-bold descriptive text shown right beside the product..." class="w-full px-3 py-1.5 rounded-lg border dark:border-slate-700 bg-white dark:bg-slate-800 text-xs">${escapeHtml(p.sideText || '')}</textarea>
    </div>
  `;
}

function addDynamicProduct3dRow() {
  const list = document.getElementById('modal-products3d-list');
  if (!list) return;
  list.insertAdjacentHTML('beforeend', renderProduct3dRowHtml(Date.now(), {}));
}

function serializeMindMapToOutline(node, depth = 0) {
  if (!node || !node.name) return '';
  const indent = '  '.repeat(depth);
  const line = node.note ? `${indent}${node.name} | ${node.note}` : `${indent}${node.name}`;
  const childrenLines = (Array.isArray(node.children) ? node.children : [])
    .map(c => serializeMindMapToOutline(c, depth + 1))
    .filter(Boolean);
  return [line, ...childrenLines].join('\n');
}

function parseOutlineToMindMap(outlineText) {
  const lines = String(outlineText || '').split(/\r?\n/).filter(l => l.trim().length > 0);
  if (!lines.length) return { name: 'Topic', children: [] };

  const parseLine = (raw) => {
    const leadingSpaces = (raw.match(/^(\s*)/)?.[1] || '').replace(/\t/g, '  ').length;
    const content = raw.trim();
    const pipeIdx = content.indexOf('|');
    const name = (pipeIdx >= 0 ? content.slice(0, pipeIdx) : content).trim();
    const note = (pipeIdx >= 0 ? content.slice(pipeIdx + 1) : '').trim();
    return { indent: leadingSpaces, node: note ? { name, note, children: [] } : { name, children: [] } };
  };

  const first = parseLine(lines[0]);
  const root = first.node;
  const stack = [{ indent: first.indent, node: root }];

  for (let i = 1; i < lines.length; i++) {
    const parsed = parseLine(lines[i]);
    while (stack.length > 1 && parsed.indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1].node;
    if (!Array.isArray(parent.children)) parent.children = [];
    if (parent === root && !parsed.node.color) {
      parsed.node.color = getMindMapBranchPalette(parent.children.length);
    }
    parent.children.push(parsed.node);
    stack.push(parsed);
  }
  return root;
}

function renderMindMapBuilder(container) {
  const curClass = appState.data.classes.find(c => c.id === appState.selectedClassId);
  const curMedium = curClass?.mediums?.find(m => m.id === appState.selectedMediumId);
  const curSubject = curMedium?.subjects?.find(s => s.id === appState.selectedSubjectId);
  const curChapter = curSubject?.chapters?.find(ch => ch.id === appState.selectedChapterId);
  const currentMap = curChapter?.resources?.mindmap || {
    name: curChapter?.name || 'Optics & Light',
    children: [
      { name: 'Reflection', note: 'Bouncing back of light', children: [{ name: 'Concave Mirrors' }, { name: 'Convex Mirrors' }] },
      { name: 'Refraction', note: 'Bending of light across media', children: [{ name: 'Snell Law' }, { name: 'Lenses & Power' }] }
    ]
  };
  const outline = serializeMindMapToOutline(currentMap);

  container.innerHTML = `
    <div class="space-y-3 text-xs">
      <div class="p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-[11px] text-slate-600 dark:text-slate-300 space-y-1">
        <p><strong>NotebookLM-Style Multi-Level Outline:</strong></p>
        <p>Use 2 spaces per level to create nested sub-branches, and optionally add <code>| explanation note</code> after any node.</p>
      </div>
      <div>
        <label class="font-bold block mb-1">Mind Map Outline</label>
        <textarea id="mm-outline" rows="12" class="w-full px-3 py-2.5 rounded-xl border dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-xs font-mono leading-relaxed">${escapeHtml(outline)}</textarea>
      </div>
    </div>
  `;
}

function closeModal() { document.getElementById('action-modal').classList.add('hidden'); }

async function handleModalSubmit(e) {
  e.preventDefault();
  const curClass = appState.data.classes.find(c => c.id === appState.selectedClassId);
  const curMedium = curClass?.mediums?.find(m => m.id === appState.selectedMediumId);
  const curSubject = curMedium?.subjects?.find(s => s.id === appState.selectedSubjectId);
  const curChapter = curSubject?.chapters?.find(ch => ch.id === appState.selectedChapterId);

  try {
    switch (modalAction) {
      case 'syncSettings': {
        const nextUrl = (document.getElementById('f-cloud-sync-url')?.value || '').trim();
        const nextKey = (document.getElementById('f-cloud-sync-key')?.value || '').trim();
        appState.data.config.cloudSyncUrl = nextUrl;
        appState.data.config.cloudSyncKey = nextKey;
        if (nextUrl) localStorage.setItem(CLOUD_URL_STORAGE_KEY, nextUrl);
        else localStorage.removeItem(CLOUD_URL_STORAGE_KEY);
        if (nextKey) localStorage.setItem(CLOUD_KEY_STORAGE_KEY, nextKey);
        else localStorage.removeItem(CLOUD_KEY_STORAGE_KEY);
        syncState.lastSyncError = '';
        try { localStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify(appState.data)); } catch (err) {}
        updateSyncStatusBadge();
        closeModal();
        if (nextUrl) await fetchSharedData({ force: true });
        return;
      }
      case 'editHomeVideos': {
        appState.data.config.homeVideoDark = document.getElementById('f-home-video-dark').value.trim();
        appState.data.config.homeVideoLight = document.getElementById('f-home-video-light').value.trim();
        break;
      }
      case 'editAboutSection': {
        if (!appState.data.config.uiTexts) appState.data.config.uiTexts = {};
        const u = appState.data.config.uiTexts;
        u.aboutBadge = document.getElementById('f-ui-aboutBadge').value.trim();
        u.aboutTitle = document.getElementById('f-ui-aboutTitle').value.trim();
        u.aboutDescription = document.getElementById('f-ui-aboutDescription').value.trim();
        break;
      }
      case 'editStats': {
        appState.data.config.stats = {
          studentsLabel: document.getElementById('f-st-students-label').value.trim() || 'No. of Students',
          students: Math.max(0, parseInt(document.getElementById('f-st-students').value || '0', 10) || 0),
          coursesLabel: document.getElementById('f-st-courses-label').value.trim() || 'Courses',
          courses: Math.max(0, parseInt(document.getElementById('f-st-courses').value || '0', 10) || 0),
          materialsLabel: document.getElementById('f-st-materials-label').value.trim() || 'Study Materials',
          materials: Math.max(0, parseInt(document.getElementById('f-st-materials').value || '0', 10) || 0)
        };
        break;
      }
      case 'editBanners': {
        const rows = Array.from(document.querySelectorAll('.modal-banner-row'));
        appState.data.config.banners = rows.map((row, idx) => ({
          id: 'ban-' + Date.now() + '-' + idx,
          imageUrl: (row.querySelector('[data-ban-url]')?.value || '').trim(),
          title: (row.querySelector('[data-ban-title]')?.value || '').trim()
        })).filter(b => b.imageUrl);
        bannerCarouselIndex = 0;
        break;
      }
      case 'editWelcome': {
        appState.data.config.welcome = {
          badge: document.getElementById('f-w-badge').value.trim(),
          title: document.getElementById('f-w-title').value.trim(),
          text: document.getElementById('f-w-text').value.trim(),
          photoUrl: document.getElementById('f-w-photo').value.trim()
        };
        break;
      }
      case 'editTopStudents': {
        const rows = Array.from(document.querySelectorAll('.modal-student-row'));
        appState.data.config.topStudents = rows.map((row, idx) => ({
          id: 'stu-' + Date.now() + '-' + idx,
          name: (row.querySelector('[data-stu-name]')?.value || '').trim(),
          achievement: (row.querySelector('[data-stu-ach]')?.value || '').trim(),
          imageUrl: (row.querySelector('[data-stu-img]')?.value || '').trim()
        })).filter(s => s.name || s.imageUrl);
        break;
      }
      case 'editWhyAndSpecialities': {
        const collect = (kind) => Array.from(document.querySelectorAll(`.modal-feature-row[data-feature-kind="${kind}"]`)).map((row, idx) => ({
          id: `${kind}-${idx + 1}`,
          icon: (row.querySelector('[data-feat-icon]')?.value || 'fa-star').trim(),
          title: (row.querySelector('[data-feat-title]')?.value || '').trim(),
          description: (row.querySelector('[data-feat-desc]')?.value || '').trim()
        })).filter(it => it.title);
        appState.data.config.whyChooseUs = collect('why');
        appState.data.config.ourSpecialities = collect('spec');
        break;
      }
      case 'editSuccessStories': {
        appState.data.config.successStories = [0, 1, 2].map(idx => ({
          id: `ss-${idx + 1}`,
          name: (document.getElementById(`f-ss-name-${idx}`)?.value || '').trim(),
          details: (document.getElementById(`f-ss-details-${idx}`)?.value || '').trim(),
          imageUrl: (document.getElementById(`f-ss-img-${idx}`)?.value || '').trim(),
          story: (document.getElementById(`f-ss-story-${idx}`)?.value || '').trim()
        }));
        break;
      }
      case 'editSocialVideos': {
        const rows = Array.from(document.querySelectorAll('.modal-sv-row'));
        appState.data.config.socialVideos = rows.map((row, idx) => ({
          id: 'sv-' + Date.now() + '-' + idx,
          title: (row.querySelector('[data-sv-title]')?.value || '').trim(),
          platform: (row.querySelector('[data-sv-platform]')?.value || 'YouTube').trim(),
          url: (row.querySelector('[data-sv-url]')?.value || '').trim()
        })).filter(v => v.url || v.title);
        break;
      }
      case 'editGoogleReviews': {
        const rows = Array.from(document.querySelectorAll('.modal-gr-row'));
        appState.data.config.googleReviews = {
          placeUrl: (document.getElementById('f-gr-place-url')?.value || '').trim(),
          placeId: (document.getElementById('f-gr-place-id')?.value || '').trim(),
          apiKey: (document.getElementById('f-gr-api-key')?.value || '').trim(),
          items: rows.map((row, idx) => ({
            id: 'gr-' + Date.now() + '-' + idx,
            author: (row.querySelector('[data-gr-author]')?.value || '').trim(),
            time: (row.querySelector('[data-gr-time]')?.value || '').trim(),
            text: (row.querySelector('[data-gr-text]')?.value || '').trim(),
            rating: 5
          })).filter(r => r.text)
        };
        break;
      }
      case 'editProducts3d': {
        const rows = Array.from(document.querySelectorAll('.modal-p3d-row'));
        appState.data.config.products3d = rows.map((row, idx) => ({
          id: 'prod3d-' + Date.now() + '-' + idx,
          badge: (row.querySelector('[data-p3d-badge]')?.value || 'Featured Study Kit').trim(),
          title: (row.querySelector('[data-p3d-title]')?.value || '').trim(),
          imageUrl: (row.querySelector('[data-p3d-img]')?.value || '').trim(),
          sideText: (row.querySelector('[data-p3d-sidetext]')?.value || '').trim()
        })).filter(p => p.title || p.imageUrl || p.sideText);
        if (product3dIndex >= appState.data.config.products3d.length) product3dIndex = 0;
        break;
      }
      case 'editLayoutOrder': {
        const nextLayout = {};
        document.querySelectorAll('[data-layout-group]').forEach(groupEl => {
          const key = groupEl.getAttribute('data-layout-group');
          if (!key || !DEFAULT_LAYOUT_CONFIG[key]) return;
          const items = Array.from(groupEl.querySelectorAll('.layout-order-row')).map(r => r.getAttribute('data-layout-item')).filter(Boolean);
          nextLayout[key] = normalizeOrderArray(items, DEFAULT_LAYOUT_CONFIG[key]);
        });
        appState.data.config.layout = { ...getLayoutConfig(), ...nextLayout };
        renderBreadcrumb();
        break;
      }
      case 'editFooterAndSocial': {
        if (!appState.data.config.uiTexts) appState.data.config.uiTexts = {};
        appState.data.config.uiTexts.aboutPhone = (document.getElementById('f-ft-phone')?.value || '').trim();
        appState.data.config.uiTexts.aboutEmail = (document.getElementById('f-ft-email')?.value || '').trim();
        appState.data.config.uiTexts.aboutLocation = (document.getElementById('f-ft-location')?.value || '').trim();
        const prevLoc = appState.data.config.locationCoords || INITIAL_DATA.config.locationCoords;
        appState.data.config.locationCoords = {
          ...prevLoc,
          lat: (document.getElementById('f-ft-lat')?.value || prevLoc.lat || '10.701390').trim(),
          lng: (document.getElementById('f-ft-lng')?.value || prevLoc.lng || '76.740577').trim()
        };
        appState.data.config.socialLinks = {
          facebook: (document.getElementById('f-sl-fb')?.value || '').trim(),
          instagram: (document.getElementById('f-sl-ig')?.value || '').trim(),
          youtube: (document.getElementById('f-sl-yt')?.value || '').trim(),
          x: (document.getElementById('f-sl-x')?.value || '').trim()
        };
        appState.data.config.googleForm = {
          url: (document.getElementById('f-gf-url')?.value || '').trim(),
          entryName: normalizeGoogleFormFieldKey(document.getElementById('f-gf-name')?.value || ''),
          entryEmail: normalizeGoogleFormFieldKey(document.getElementById('f-gf-email')?.value || ''),
          entryPhone: normalizeGoogleFormFieldKey(document.getElementById('f-gf-phone')?.value || ''),
          entryDistrict: normalizeGoogleFormFieldKey(document.getElementById('f-gf-district')?.value || ''),
          entryCourse: normalizeGoogleFormFieldKey(document.getElementById('f-gf-course')?.value || '')
        };
        break;
      }
      case 'editTickers': {
        appState.data.config.heroTickerText = (document.getElementById('f-hero-ticker')?.value || '').trim();
        appState.data.config.updatesTickerText = (document.getElementById('f-updates-ticker')?.value || '').trim();
        break;
      }
      case 'editGlobalConfig':
        appState.data.config.brandName = document.getElementById('f-brand-name').value;
        if (document.getElementById('f-header-subtitle')) appState.data.config.headerSubtitle = document.getElementById('f-header-subtitle').value.trim();
        appState.data.config.logoUrl = document.getElementById('f-logo-url').value.trim();
        if (!appState.data.config.uiTexts) appState.data.config.uiTexts = {};
        if (document.getElementById('f-ui-homeHeadline')) appState.data.config.uiTexts.homeHeadline = document.getElementById('f-ui-homeHeadline').value;
        if (document.getElementById('f-ui-homeSubtext')) appState.data.config.uiTexts.homeSubtext = document.getElementById('f-ui-homeSubtext').value;
        if (document.getElementById('f-ui-startNowBtn')) appState.data.config.uiTexts.startNowBtn = document.getElementById('f-ui-startNowBtn').value;
        if (document.getElementById('f-ui-quickStartClass10Btn')) appState.data.config.uiTexts.quickStartClass10Btn = document.getElementById('f-ui-quickStartClass10Btn').value;
        if (document.getElementById('f-ui-classesTitle')) appState.data.config.uiTexts.classesTitle = document.getElementById('f-ui-classesTitle').value;
        if (document.getElementById('f-ui-classesSubtitle')) appState.data.config.uiTexts.classesSubtitle = document.getElementById('f-ui-classesSubtitle').value;
        updateGlobalBranding();
        break;
      case 'addClass':
        appState.data.classes.push({
          id: 'cls-' + Date.now(),
          name: document.getElementById('f-name').value,
          description: document.getElementById('f-desc').value,
          imageUrl: document.getElementById('f-img-url').value.trim(),
          mediums: []
        });
        break;
      case 'editClass':
        curClass.name = document.getElementById('f-name').value;
        curClass.description = document.getElementById('f-desc').value;
        curClass.imageUrl = document.getElementById('f-img-url').value.trim();
        break;
      case 'addMedium':
        curClass.mediums.push({
          id: 'med-' + Date.now(),
          name: document.getElementById('f-name').value,
          code: document.getElementById('f-code').value,
          imageUrl: document.getElementById('f-img-url').value.trim(),
          icon: 'fa-language',
          subjects: []
        });
        break;
      case 'editMedium': {
        const med = curClass.mediums.find(m => m.id === modalTargetId);
        if (med) {
          med.name = document.getElementById('f-name').value;
          med.code = document.getElementById('f-code').value;
          med.imageUrl = document.getElementById('f-img-url').value.trim();
        }
        break;
      }
      case 'addSubject':
        curMedium.subjects.push({
          id: 'sbj-' + Date.now(),
          name: document.getElementById('f-name').value,
          code: document.getElementById('f-code').value,
          description: document.getElementById('f-desc').value,
          imageUrl: document.getElementById('f-img-url').value.trim(),
          icon: 'fa-book',
          chapters: []
        });
        break;
      case 'editSubject': {
        const sbj = curMedium.subjects.find(s => s.id === modalTargetId);
        if (sbj) {
          sbj.name = document.getElementById('f-name').value;
          sbj.code = document.getElementById('f-code').value;
          sbj.description = document.getElementById('f-desc').value;
          sbj.imageUrl = document.getElementById('f-img-url').value.trim();
        }
        break;
      }
      case 'addChapter':
        curSubject.chapters.push({ id: 'ch-' + Date.now(), name: document.getElementById('f-name').value, description: document.getElementById('f-desc').value, resources: {} });
        break;
      case 'editChapter': {
        const ch = curSubject.chapters.find(c => c.id === modalTargetId);
        if (ch) { ch.name = document.getElementById('f-name').value; ch.description = document.getElementById('f-desc').value; }
        break;
      }
      case 'editResourceItem': {
        const { tab, id } = modalTargetId;
        const list = getResourceList(curChapter.resources, tab);
        const item = list.find(i => i.id === id);
        if (item) {
          item.title = document.getElementById('f-res-title').value;
          item.url = document.getElementById('f-res-url').value.trim();
          item.content = document.getElementById('f-res-content').value;
          const fmtEl = document.getElementById('f-res-format');
          if (fmtEl) {
            if (fmtEl.value === 'auto') delete item.modelFormat;
            else item.modelFormat = fmtEl.value;
          }
        }
        break;
      }
      case 'editFlashcard': {
        const list = getResourceList(curChapter.resources, 'flashcards');
        const card = list.find(c => c.id === modalTargetId);
        if (card) {
          card.q = document.getElementById('f-fc-q').value;
          card.a = document.getElementById('f-fc-a').value;
        }
        break;
      }
      case 'editQuizItem': {
        const list = getResourceList(curChapter.resources, 'quiz');
        const quiz = list.find(q => q.id === modalTargetId);
        if (quiz) {
          quiz.question = document.getElementById('f-qz-q').value;
          quiz.options = [
            document.getElementById('f-qz-o0').value,
            document.getElementById('f-qz-o1').value,
            document.getElementById('f-qz-o2').value,
            document.getElementById('f-qz-o3').value
          ];
          quiz.answer = parseInt(document.getElementById('f-qz-ans').value || 0);
        }
        break;
      }
      case 'uploadResource': {
        const tab = modalTargetId;
        if (!curChapter.resources) curChapter.resources = {};
        if (['flashcards', 'quiz', 'datatable'].includes(tab)) {
          let rawCsv = (document.getElementById('f-raw-csv')?.value || '').trim();
          const csvUrl = (document.getElementById('f-csv-url')?.value || '').trim();
          if (!rawCsv && csvUrl) {
            try {
              rawCsv = await fetchCsvTextFromUrl(csvUrl);
            } catch (fetchErr) {
              alert('Could not auto-fetch CSV from that link due to browser CORS. Click "Download CSV" in the modal or use a Google Sheets link.');
              return;
            }
          }
          const rows = parseCsvRows(rawCsv);
          if (tab === 'flashcards') {
            if (!Array.isArray(curChapter.resources.flashcards)) curChapter.resources.flashcards = [];
            rows.forEach((parts, idx) => {
              const q = parts[0] || '';
              const a = parts[1] || '';
              if (idx === 0 && /^(question|front|term|q)$/i.test(q) && /^(answer|back|definition|a)$/i.test(a)) return;
              if (q || a) {
                curChapter.resources.flashcards.push({ id: 'fc-' + Date.now() + '-' + idx + '-' + Math.random().toString(36).slice(2, 6), q, a });
              }
            });
          } else if (tab === 'quiz') {
            if (!Array.isArray(curChapter.resources.quiz)) curChapter.resources.quiz = [];
            rows.forEach((p, idx) => {
              if (idx === 0 && /^question$/i.test(p[0] || '')) return;
              if (p[0]) {
                curChapter.resources.quiz.push({
                  id: 'qz-' + Date.now() + '-' + idx + '-' + Math.random().toString(36).slice(2, 6),
                  question: p[0] || '',
                  options: [p[1] || '', p[2] || '', p[3] || '', p[4] || ''],
                  answer: Math.max(0, Math.min(3, parseInt(p[5] || 0, 10) || 0))
                });
              }
            });
          } else if (tab === 'datatable') {
            if (rows.length > 0) {
              curChapter.resources.datatable = [{ id: 'dt-' + Date.now(), columns: rows[0], rows: rows.slice(1) }];
            }
          }
        } else {
          if (!Array.isArray(curChapter.resources[tab])) {
            const existing = curChapter.resources[tab];
            curChapter.resources[tab] = existing && existing.url ? [existing] : [];
          }
          const title = document.getElementById('f-res-title').value;
          const url = document.getElementById('f-res-url').value.trim();
          const content = document.getElementById('f-res-content').value;
          const fmtEl = document.getElementById('f-res-format');
          const chosenFmt = fmtEl ? fmtEl.value : 'auto';
          const mimeType = loadedFileType || 'application/octet-stream';
          const newItem = {
            id: 'res-' + Date.now(),
            title: title || `Item ${curChapter.resources[tab].length + 1}`,
            url: url,
            content: content || '',
            type: mimeType
          };
          if (chosenFmt && chosenFmt !== 'auto') {
            newItem.modelFormat = chosenFmt;
          } else if (loadedModelFormat) {
            newItem.modelFormat = loadedModelFormat;
          }
          curChapter.resources[tab].push(newItem);
          loadedModelFormat = null;
        }
        break;
      }
      case 'editMindmap': {
        const outlineVal = document.getElementById('mm-outline')?.value || '';
        curChapter.resources.mindmap = parseOutlineToMindMap(outlineVal);
        mindmapState.collapsedPaths.clear();
        mindmapState.selectedPath = '0';
        break;
      }
    }
    saveData();
  } catch (err) {
    console.error("Error saving state:", err);
  } finally {
    closeModal();
    renderView();
  }
}

function deleteResourceItem(tab, itemId) {
  const curClass = appState.data.classes.find(c => c.id === appState.selectedClassId);
  const curMedium = curClass?.mediums?.find(m => m.id === appState.selectedMediumId);
  const curSubject = curMedium?.subjects?.find(s => s.id === appState.selectedSubjectId);
  const curChapter = curSubject?.chapters?.find(ch => ch.id === appState.selectedChapterId);

  if (curChapter?.resources) {
    if (tab === 'mindmap') delete curChapter.resources.mindmap;
    else if (Array.isArray(curChapter.resources[tab])) {
      curChapter.resources[tab] = curChapter.resources[tab].filter(item => item.id !== itemId);
    }
    saveData();
    renderView();
  }
}

function deleteClass(id) { if (confirm("Delete this Class and all its subjects?")) { appState.data.classes = appState.data.classes.filter(c => c.id !== id); saveData(); renderView(); } }
function deleteMedium(id) { const c = appState.data.classes.find(cls => cls.id === appState.selectedClassId); if (c) { c.mediums = c.mediums.filter(m => m.id !== id); saveData(); renderView(); } }
function deleteSubject(id) { const c = appState.data.classes.find(cls => cls.id === appState.selectedClassId); const m = c?.mediums?.find(med => med.id === appState.selectedMediumId); if (m) { m.subjects = m.subjects.filter(s => s.id !== id); saveData(); renderView(); } }
function deleteChapter(id) { const c = appState.data.classes.find(cls => cls.id === appState.selectedClassId); const m = c?.mediums?.find(med => med.id === appState.selectedMediumId); const s = m?.subjects?.find(sbj => sbj.id === appState.selectedSubjectId); if (s) { s.chapters = s.chapters.filter(ch => ch.id !== id); saveData(); renderView(); } }

async function openLightboxFile(url, type, extraFormat = '', title = '') {
  const box = document.getElementById('file-lightbox');
  const container = document.getElementById('lightbox-container');
  dispose3DViewerById('lightbox-3d-stage');

  let finalUrl = String(url || '').trim();
  if (finalUrl.startsWith('idb://')) {
    finalUrl = await resolvePlayableUrl(finalUrl);
  }

  if (type === '3d') {
    container.innerHTML = `
      <div class="w-full h-full flex flex-col gap-3">
        <div class="flex flex-wrap items-center justify-between gap-2 px-1">
          <div class="flex items-center gap-2">
            <span class="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[11px] font-extrabold uppercase">3D Studio • ${escapeAttr(extraFormat || 'glb')}</span>
            <h4 class="text-sm font-bold text-white truncate">${escapeHtml(title || 'Interactive 3D Object')}</h4>
          </div>
          <div class="flex items-center gap-1.5 text-xs pr-8">
            <button type="button" onclick="toggle3DAutoRotate('lightbox-3d-stage', this)" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white font-semibold cursor-pointer" title="Toggle Auto-Rotate"><i class="fa-solid fa-rotate"></i> Auto-Rotate</button>
            <button type="button" onclick="toggle3DWireframe('lightbox-3d-stage', this)" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white font-semibold cursor-pointer" title="Toggle Wireframe"><i class="fa-solid fa-border-all"></i> Wireframe</button>
            <button type="button" onclick="toggle3DGrid('lightbox-3d-stage', this)" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white font-semibold cursor-pointer" title="Toggle Grid"><i class="fa-solid fa-table-cells"></i> Grid</button>
            <button type="button" onclick="zoom3DCamera('lightbox-3d-stage', 0.8)" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white font-semibold cursor-pointer" title="Zoom In"><i class="fa-solid fa-magnifying-glass-plus"></i></button>
            <button type="button" onclick="zoom3DCamera('lightbox-3d-stage', 1.25)" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white font-semibold cursor-pointer" title="Zoom Out"><i class="fa-solid fa-magnifying-glass-minus"></i></button>
            <button type="button" onclick="reset3DCamera('lightbox-3d-stage')" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-emerald-600 text-white font-semibold cursor-pointer" title="Reset Camera"><i class="fa-solid fa-crosshairs"></i> Reset</button>
          </div>
        </div>
        <div id="lightbox-3d-stage" class="model3d-stage w-full flex-grow rounded-xl border border-slate-700">
          <div class="model3d-status absolute inset-0 flex flex-col items-center justify-center text-slate-300 text-xs gap-2 pointer-events-none">
            <i class="fa-solid fa-cube fa-spin text-3xl text-emerald-400"></i>
            <span>Loading 3D Object...</span>
          </div>
        </div>
        <p class="text-[11px] text-slate-400 text-center">Left-drag to rotate • Scroll to zoom • Right-drag to pan</p>
      </div>
    `;
    box.classList.add('flex');
    box.classList.remove('hidden');
    mountThreeModelViewer('lightbox-3d-stage', url, extraFormat || 'glb');
    return;
  }

  if (type === 'pdf' || type === 'drive-preview') {
    const embedUrl = isGoogleDriveUrl(finalUrl) ? resolveDriveEmbedUrl(finalUrl) : finalUrl;
    container.innerHTML = `<iframe src="${escapeAttr(embedUrl)}" allow="autoplay; fullscreen" allowfullscreen class="w-full h-full rounded-xl border-0"></iframe>`;
  } else {
    const imgUrl = resolveDriveImageUrl(finalUrl);
    container.innerHTML = `<img src="${escapeAttr(imgUrl)}" ${buildDriveImgFallbackAttr(finalUrl)} class="max-w-full max-h-full object-contain" />`;
  }
  box.classList.add('flex');
  box.classList.remove('hidden');
}

function closeLightbox() {
  dispose3DViewerById('lightbox-3d-stage');
  const container = document.getElementById('lightbox-container');
  if (container) container.innerHTML = '';
  const box = document.getElementById('file-lightbox');
  box.classList.add('hidden');
  box.classList.remove('flex');
}

// --- WELCOME POP-UP (3s ON SCROLL TO WELCOME SECTION) & ADMIN POSTER MANAGER ---
let popupTimer = null;
let welcomePopupTriggeredOnScroll = false;
let welcomePopupObserver = null;

function getActiveWelcomePoster() {
  return appState.data?.config?.welcomePoster || localStorage.getItem(POSTER_STORAGE_KEY) || '';
}

function observeWelcomePopupTrigger() {
  if (welcomePopupObserver) {
    welcomePopupObserver.disconnect();
    welcomePopupObserver = null;
  }
  const savedPoster = getActiveWelcomePoster();
  if (!savedPoster || welcomePopupTriggeredOnScroll || appState.currentView !== 'home') return;

  const target = document.getElementById('home-welcome-section');
  if (!target) return;

  if (typeof IntersectionObserver === 'undefined') {
    welcomePopupTriggeredOnScroll = true;
    showWelcomeModal(savedPoster, 3000);
    return;
  }

  welcomePopupObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.isIntersecting && !welcomePopupTriggeredOnScroll) {
        welcomePopupTriggeredOnScroll = true;
        if (welcomePopupObserver) {
          welcomePopupObserver.disconnect();
          welcomePopupObserver = null;
        }
        const activePoster = getActiveWelcomePoster();
        if (activePoster) showWelcomeModal(activePoster, 3000);
        break;
      }
    }
  }, { threshold: 0.22 });

  welcomePopupObserver.observe(target);
}

function initWelcomePopup() {
  updatePopupAdminStatus();
  observeWelcomePopupTrigger();
}

function showWelcomeModal(imageSrc, durationMs = 3000) {
  const popup = document.getElementById('welcome-popup');
  const img = document.getElementById('welcome-popup-img');
  const progress = document.getElementById('popup-progress');
  if (!popup || !img) return;

  const safeSrc = sanitizeUrl(imageSrc, { forImage: true });
  if (!safeSrc) return;

  const info = extractGoogleDriveInfo(safeSrc);
  img.dataset.fallbackStep = '0';
  img.onerror = info.isDrive && info.id ? () => handleDriveImgError(img, info.id) : null;
  img.src = sanitizeUrl(resolveDriveImageUrl(safeSrc), { forImage: true }) || safeSrc;
  popup.classList.remove('hidden');

  if (progress) {
    progress.style.transition = 'none';
    progress.style.width = '100%';
    setTimeout(() => {
      progress.style.transition = `width ${durationMs}ms linear`;
      progress.style.width = '0%';
    }, 50);
  }

  if (popupTimer) clearTimeout(popupTimer);
  popupTimer = setTimeout(closeWelcomePopup, durationMs);
}

function closeWelcomePopup() {
  const popup = document.getElementById('welcome-popup');
  if (popup) popup.classList.add('hidden');
  if (popupTimer) clearTimeout(popupTimer);
}

function updatePopupAdminStatus() {
  const labelEl = document.getElementById('upload-popup-label');
  const previewBtn = document.getElementById('preview-popup-btn');
  const deleteBtn = document.getElementById('delete-popup-btn');
  const savedPoster = getActiveWelcomePoster();

  if (savedPoster) {
    if (labelEl) labelEl.textContent = 'Change Poster';
    if (previewBtn) previewBtn.classList.remove('hidden');
    if (deleteBtn) deleteBtn.classList.remove('hidden');
  } else {
    if (labelEl) labelEl.textContent = 'Upload Pop-Up Poster';
    if (previewBtn) previewBtn.classList.add('hidden');
    if (deleteBtn) deleteBtn.classList.add('hidden');
  }
}

async function handlePosterUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = '';

  const serverUrl = await tryUploadFileToServer(file);
  if (serverUrl) {
    appState.data.config.welcomePoster = serverUrl;
    localStorage.setItem(POSTER_STORAGE_KEY, serverUrl);
    saveData();
    updatePopupAdminStatus();
    showWelcomeModal(serverUrl);
    return;
  }

  const reader = new FileReader();
  reader.onload = (evt) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 900;
      let width = img.width;
      let height = img.height;
      if (width > MAX_WIDTH) {
        height *= MAX_WIDTH / width;
        width = MAX_WIDTH;
      }
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.85);
      try {
        appState.data.config.welcomePoster = compressedDataUrl;
        localStorage.setItem(POSTER_STORAGE_KEY, compressedDataUrl);
        saveData();
        updatePopupAdminStatus();
        showWelcomeModal(compressedDataUrl);
      } catch (err) {
        alert('Image could not be saved (storage full). Try a smaller image.');
      }
    };
    img.src = evt.target.result;
  };
  reader.readAsDataURL(file);
}

function setPosterByUrl() {
  const currentUrl = getActiveWelcomePoster();
  const enteredUrl = prompt('Paste the direct image URL / link for the welcome pop-up poster:', currentUrl.startsWith('data:') ? '' : currentUrl);
  if (enteredUrl === null) return;
  const trimmedUrl = enteredUrl.trim();
  if (!trimmedUrl) {
    alert('Please enter a valid image link or URL.');
    return;
  }
  appState.data.config.welcomePoster = trimmedUrl;
  localStorage.setItem(POSTER_STORAGE_KEY, trimmedUrl);
  saveData();
  updatePopupAdminStatus();
  showWelcomeModal(trimmedUrl);
}

function previewWelcomePoster() {
  const savedPoster = getActiveWelcomePoster();
  if (savedPoster) showWelcomeModal(savedPoster);
}

function deleteWelcomePoster() {
  if (confirm('Delete the welcome pop-up poster?')) {
    appState.data.config.welcomePoster = '';
    localStorage.removeItem(POSTER_STORAGE_KEY);
    saveData();
    closeWelcomePopup();
    updatePopupAdminStatus();
  }
}

// --- GLOBAL ANIMATED GREEN & RED PARTICLES CANVAS (SPRITE-CACHED FOR SMOOTH 60FPS) ---
let bgParticlesRafId = null;
let bgParticlesInitialized = false;

function createGlowSprite(rgbStr) {
  const c = document.createElement('canvas');
  c.width = 48;
  c.height = 48;
  const gctx = c.getContext('2d');
  if (gctx) {
    const g = gctx.createRadialGradient(24, 24, 0, 24, 24, 24);
    g.addColorStop(0, `rgba(${rgbStr}, 0.9)`);
    g.addColorStop(0.45, `rgba(${rgbStr}, 0.38)`);
    g.addColorStop(1, `rgba(${rgbStr}, 0)`);
    gctx.fillStyle = g;
    gctx.fillRect(0, 0, 48, 48);
  }
  return c;
}

function initBackgroundParticlesCanvas() {
  const canvas = document.getElementById('galaxy-canvas');
  if (!canvas) return;
  if (!appState.bgEnabled) {
    if (bgParticlesRafId) {
      cancelAnimationFrame(bgParticlesRafId);
      bgParticlesRafId = null;
    }
    return;
  }
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  if (!bgParticlesInitialized) {
    bgParticlesInitialized = true;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    canvas._ngResize = resize;
  } else if (canvas._ngResize) {
    canvas._ngResize();
  }

  if (bgParticlesRafId) return;

  const greenSprite = createGlowSprite('16, 185, 129');
  const redSprite = createGlowSprite('239, 68, 68');
  const count = window.innerWidth < 640 ? 20 : 34;
  const particles = Array.from({ length: count }, (_, i) => ({
    x: Math.random() * window.innerWidth,
    y: Math.random() * window.innerHeight,
    vx: (Math.random() - 0.5) * 0.28,
    vy: -0.14 - Math.random() * 0.28,
    size: 14 + Math.random() * 20,
    alpha: 0.24 + Math.random() * 0.34,
    phase: Math.random() * Math.PI * 2,
    sprite: i % 2 === 0 ? greenSprite : redSprite
  }));

  const drawFrame = (ts) => {
    if (!appState.bgEnabled) {
      bgParticlesRafId = null;
      return;
    }
    if (document.hidden) {
      bgParticlesRafId = requestAnimationFrame(drawFrame);
      return;
    }
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (!reduceMotion) {
        p.x += p.vx + Math.sin(ts * 0.0006 + p.phase) * 0.14;
        p.y += p.vy;
        if (p.y < -30) {
          p.y = h + 30;
          p.x = Math.random() * w;
        }
        if (p.x < -30) p.x = w + 30;
        if (p.x > w + 30) p.x = -30;
      }
      ctx.globalAlpha = p.alpha;
      ctx.drawImage(p.sprite, p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
    }
    ctx.globalAlpha = 1;

    if (!reduceMotion) {
      bgParticlesRafId = requestAnimationFrame(drawFrame);
    } else {
      bgParticlesRafId = null;
    }
  };

  bgParticlesRafId = requestAnimationFrame(drawFrame);
}

let portalBooted = false;
function bootPortal() {
  if (portalBooted) return;
  portalBooted = true;
  const closeBtn = document.getElementById('close-popup-btn');
  if (closeBtn && !closeBtn.dataset.bound) {
    closeBtn.dataset.bound = 'true';
    closeBtn.addEventListener('click', closeWelcomePopup);
  }
  try { loadState(); } catch (err) { console.error('loadState error:', err); }
  try { applyBackgroundState(); } catch (err) {}
  try { updateAdminUI(); } catch (err) {}
  try { initHeaderOffsetObserver(); } catch (err) {}
  try { renderBreadcrumb(); } catch (err) {}
  try { renderView(); } catch (err) { console.error('renderView error:', err); }
  try { initWelcomePopup(); } catch (err) {}
  requestAnimationFrame(() => {
    try { initBackgroundParticlesCanvas(); } catch (err) {}
    try { checkServerAdminSession(); } catch (err) {}
    try { initSharedStateSync(); } catch (err) {}
  });
}

// --- 3D FLUID SPLASH CURSOR WEBGL ENGINE ---
(function () {
  const CANVAS_ID = 'splash-cursor-canvas';
  const SIM_RESOLUTION = 160;
  const DYE_RESOLUTION = 768;
  const PRESSURE_ITERATIONS = 16;
  const VELOCITY_DISSIPATION = 2.1;
  const DYE_DISSIPATION = 3.8;
  const PRESSURE_DAMPING = 0.8;
  const CURL_STRENGTH = 15.0;
  const SPLAT_RADIUS = 0.00055;

  const VERTEX = `#version 300 es
  precision highp float;
  in vec2 aPosition;
  uniform vec2 texelSize;
  out vec2 vUv;
  out vec2 vL;
  out vec2 vR;
  out vec2 vT;
  out vec2 vB;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    vL = vUv - vec2(texelSize.x, 0.0);
    vR = vUv + vec2(texelSize.x, 0.0);
    vT = vUv + vec2(0.0, texelSize.y);
    vB = vUv - vec2(0.0, texelSize.y);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }`;

  const HEADER = `#version 300 es
  precision highp float;
  precision highp sampler2D;
  in vec2 vUv;
  in vec2 vL;
  in vec2 vR;
  in vec2 vT;
  in vec2 vB;
  out vec4 outColor;
  `;

  const SHADERS = {
    clear: `uniform sampler2D uTexture; uniform float value;
    void main() { outColor = value * texture(uTexture, vUv); }`,
    splat: `uniform sampler2D uTarget; uniform float aspectRatio; uniform vec3 color; uniform vec2 pointA; uniform vec2 pointB; uniform float radius;
    void main() {
      vec2 scale = vec2(aspectRatio, 1.0);
      vec2 pa = (vUv - pointA) * scale;
      vec2 ba = (pointB - pointA) * scale;
      float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-9), 0.0, 1.0);
      vec2 d = pa - ba * h;
      vec3 base = texture(uTarget, vUv).xyz;
      outColor = vec4(base + exp(-dot(d, d) / radius) * color, 1.0);
    }`,
    advection: `uniform sampler2D uVelocity; uniform sampler2D uSource; uniform vec2 velTexelSize; uniform float dt; uniform float dissipation;
    void main() {
      vec2 coord = vUv - dt * texture(uVelocity, vUv).xy * velTexelSize;
      vec4 result = texture(uSource, clamp(coord, 0.0, 1.0));
      outColor = result / (1.0 + dissipation * dt);
    }`,
    curl: `uniform sampler2D uVelocity;
    void main() {
      float L = texture(uVelocity, vL).y;
      float R = texture(uVelocity, vR).y;
      float T = texture(uVelocity, vT).x;
      float B = texture(uVelocity, vB).x;
      outColor = vec4(0.5 * (R - L - T + B), 0.0, 0.0, 1.0);
    }`,
    vorticity: `uniform sampler2D uVelocity; uniform sampler2D uCurl; uniform float curl; uniform float dt;
    void main() {
      float L = texture(uCurl, vL).x;
      float R = texture(uCurl, vR).x;
      float T = texture(uCurl, vT).x;
      float B = texture(uCurl, vB).x;
      float C = texture(uCurl, vUv).x;
      vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
      force /= length(force) + 0.0001;
      force *= curl * C;
      force.y *= -1.0;
      vec2 vel = clamp(texture(uVelocity, vUv).xy + force * dt, -1000.0, 1000.0);
      outColor = vec4(vel, 0.0, 1.0);
    }`,
    divergence: `uniform sampler2D uVelocity;
    void main() {
      float L = texture(uVelocity, vL).x;
      float R = texture(uVelocity, vR).x;
      float T = texture(uVelocity, vT).y;
      float B = texture(uVelocity, vB).y;
      vec2 C = texture(uVelocity, vUv).xy;
      if (vL.x < 0.0) L = -C.x;
      if (vR.x > 1.0) R = -C.x;
      if (vT.y > 1.0) T = -C.y;
      if (vB.y < 0.0) B = -C.y;
      outColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
    }`,
    pressure: `uniform sampler2D uPressure; uniform sampler2D uDivergence;
    void main() {
      float L = texture(uPressure, vL).x;
      float R = texture(uPressure, vR).x;
      float T = texture(uPressure, vT).x;
      float B = texture(uPressure, vB).x;
      float div = texture(uDivergence, vUv).x;
      outColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
    }`,
    gradient: `uniform sampler2D uPressure; uniform sampler2D uVelocity;
    void main() {
      float L = texture(uPressure, vL).x;
      float R = texture(uPressure, vR).x;
      float T = texture(uPressure, vT).x;
      float B = texture(uPressure, vB).x;
      vec2 vel = texture(uVelocity, vUv).xy - 0.5 * vec2(R - L, T - B);
      outColor = vec4(vel, 0.0, 1.0);
    }`,
    display: `uniform sampler2D uTexture;
    void main() {
      vec3 c = texture(uTexture, vUv).rgb;
      float hC = dot(c, vec3(0.299, 0.587, 0.114));
      float hL = dot(texture(uTexture, vL).rgb, vec3(0.299, 0.587, 0.114));
      float hR = dot(texture(uTexture, vR).rgb, vec3(0.299, 0.587, 0.114));
      float hT = dot(texture(uTexture, vT).rgb, vec3(0.299, 0.587, 0.114));
      float hB = dot(texture(uTexture, vB).rgb, vec3(0.299, 0.587, 0.114));

      vec3 normal = normalize(vec3((hL - hR) * 3.2, (hB - hT) * 3.2, 1.0));
      vec3 lightDir = normalize(vec3(-0.35, 0.65, 0.72));
      vec3 halfVec = normalize(lightDir + vec3(0.0, 0.0, 1.0));

      float diffuse = 0.78 + 0.26 * max(dot(normal, lightDir), 0.0);
      float spec = pow(max(dot(normal, halfVec), 0.0), 34.0) * smoothstep(0.03, 0.32, hC);
      float fresnel = pow(1.0 - max(normal.z, 0.0), 2.2) * smoothstep(0.02, 0.24, hC);

      vec3 shaded = c * diffuse + vec3(1.0) * (spec * 0.72 + fresnel * 0.22);
      float alpha = clamp(max(shaded.r, max(shaded.g, shaded.b)) * 0.9, 0.0, 0.88);
      outColor = vec4(min(shaded, vec3(alpha)), alpha);
    }`
  };

  const clamp = (val, min, max) => Math.min(max, Math.max(min, val));
  const hsv = (h, s, v) => {
    let i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s);
    let sector = i % 6;
    if (sector === 0) return [v, t, p]; if (sector === 1) return [q, v, p]; if (sector === 2) return [p, v, t];
    if (sector === 3) return [p, q, v]; if (sector === 4) return [t, p, v]; return [v, p, q];
  };

  let splashInitialized = false;
  let splashStartFn = null;
  function initSplashEngine() {
    if (splashInitialized) {
      if (splashStartFn) splashStartFn();
      return;
    }
    splashInitialized = true;
    const canvas = document.getElementById(CANVAS_ID);
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!gl) return;
    gl.getExtension('EXT_color_buffer_float');

    const compile = (type, source) => {
      let shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      return shader;
    };
    let vertex = compile(gl.VERTEX_SHADER, VERTEX);
    let programs = {};
    Object.entries(SHADERS).forEach(([name, body]) => {
      let fragment = compile(gl.FRAGMENT_SHADER, HEADER + body);
      let program = gl.createProgram();
      gl.attachShader(program, vertex); gl.attachShader(program, fragment);
      gl.bindAttribLocation(program, 0, 'aPosition');
      gl.linkProgram(program);
      gl.deleteShader(fragment);
      let uniforms = {};
      let count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < count; i++) {
        let info = gl.getActiveUniform(program, i);
        if (info) uniforms[info.name] = gl.getUniformLocation(program, info.name);
      }
      programs[name] = { program, uniforms };
    });
    gl.deleteShader(vertex);

    let buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    const use = name => { gl.useProgram(programs[name].program); return programs[name].uniforms; };
    const blit = target => {
      if (target) { gl.viewport(0, 0, target.width, target.height); gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo); }
      else { gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const createTarget = (width, height, format, filter) => {
      let texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, format.internal, width, height, 0, format.format, gl.HALF_FLOAT, null);
      let fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      return {
        texture,
        fbo,
        width,
        height,
        texelSizeX: 1 / width,
        texelSizeY: 1 / height,
        attach: unit => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, texture); return unit; }
      };
    };

    const createDouble = (w, h, format, filter) => ({
      width: w,
      height: h,
      texelSizeX: 1 / w,
      texelSizeY: 1 / h,
      read: createTarget(w, h, format, filter),
      write: createTarget(w, h, format, filter),
      swap() { let temp = this.read; this.read = this.write; this.write = temp; }
    });

    const getResolution = base => {
      let aspectRatio = (gl.drawingBufferWidth || window.innerWidth) / Math.max(1, gl.drawingBufferHeight || window.innerHeight);
      if (aspectRatio < 1) aspectRatio = 1 / aspectRatio;
      const min = Math.round(base);
      const max = Math.round(base * aspectRatio);
      return (gl.drawingBufferWidth >= gl.drawingBufferHeight) ? { width: max, height: min } : { width: min, height: max };
    };

    const rgba = { internal: gl.RGBA16F, format: gl.RGBA };
    const rg = { internal: gl.RG16F, format: gl.RG };
    const r = { internal: gl.R16F, format: gl.RED };

    let dye, velocity, divergence, curlTarget, pressure;

    const disposeTarget = target => {
      if (!target) return;
      if (target.read && target.write) {
        disposeTarget(target.read);
        disposeTarget(target.write);
        return;
      }
      if (target.texture) gl.deleteTexture(target.texture);
      if (target.fbo) gl.deleteFramebuffer(target.fbo);
    };

    const initTargets = () => {
      disposeTarget(dye);
      disposeTarget(velocity);
      disposeTarget(divergence);
      disposeTarget(curlTarget);
      disposeTarget(pressure);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(window.innerWidth * dpr));
      canvas.height = Math.max(1, Math.floor(window.innerHeight * dpr));
      const simRes = getResolution(SIM_RESOLUTION);
      const dyeRes = getResolution(DYE_RESOLUTION);
      dye = createDouble(dyeRes.width, dyeRes.height, rgba, gl.LINEAR);
      velocity = createDouble(simRes.width, simRes.height, rg, gl.LINEAR);
      divergence = createTarget(simRes.width, simRes.height, r, gl.NEAREST);
      curlTarget = createTarget(simRes.width, simRes.height, r, gl.NEAREST);
      pressure = createDouble(simRes.width, simRes.height, r, gl.NEAREST);
    };

    initTargets();
    window.addEventListener('resize', initTargets, { passive: true });

    let pointers = new Map();
    let lastTime = performance.now();
    let hueOffset = Math.random();

    const splat = (px, py, x, y, vx, vy, color, radius) => {
      const uSplat = use('splat');
      gl.uniform1i(uSplat.uTarget, velocity.read.attach(0));
      gl.uniform1f(uSplat.aspectRatio, canvas.width / canvas.height);
      gl.uniform2f(uSplat.pointA, px, py);
      gl.uniform2f(uSplat.pointB, x, y);
      gl.uniform3f(uSplat.color, vx, vy, 0);
      gl.uniform1f(uSplat.radius, radius);
      blit(velocity.write); velocity.swap();

      gl.uniform1i(uSplat.uTarget, dye.read.attach(0));
      gl.uniform3f(uSplat.color, color[0], color[1], color[2]);
      blit(dye.write); dye.swap();
    };

    window.addEventListener('pointermove', e => {
      if (cursorMode !== 'splash') return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1 - (e.clientY - rect.top) / rect.height;
      const p = pointers.get(e.pointerId) || { x, y, px: x, py: y, moved: false };
      p.x = x;
      p.y = y;
      p.moved = Math.hypot(p.x - p.px, p.y - p.py) > 0.00025;
      pointers.set(e.pointerId, p);
    }, { passive: true });

    window.addEventListener('pointerdown', e => {
      if (cursorMode !== 'splash') return;
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = (e.clientX - rect.left) / rect.width;
      const y = 1 - (e.clientY - rect.top) / rect.height;
      const petals = 6;
      for (let i = 0; i < petals; i++) {
        const angle = (i / petals) * Math.PI * 2 + Math.random() * 0.35;
        const speed = 850;
        const petalHue = i % 2 === 0 ? 0.36 + (Math.random() - 0.5) * 0.04 : 0.99;
        const col = hsv(petalHue, 0.85, 0.68);
        splat(x, y, x + Math.cos(angle) * 0.0014, y + Math.sin(angle) * 0.0014, Math.cos(angle) * speed, Math.sin(angle) * speed, col, SPLAT_RADIUS * 0.9);
      }
    }, { passive: true });

    let isLoopActive = false;

    function update() {
      const now = performance.now();
      const dt = clamp((now - lastTime) / 1000, 0.001, 1 / 60);
      lastTime = now;

      if (cursorMode !== 'splash') {
        pointers.clear();
        isLoopActive = false;
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        return;
      }

      hueOffset = (hueOffset + dt * 0.45) % 1;
      const splashHue = hueOffset < 0.5 ? 0.37 : 0.99;
      pointers.forEach(p => {
        if (!p.moved) return;
        p.moved = false;
        const dx = p.x - p.px;
        const dy = p.y - p.py;
        const aspect = canvas.width / Math.max(1, canvas.height);
        const vx = clamp(dx * aspect * 2600, -1350, 1350);
        const vy = clamp(dy * 2600, -1350, 1350);
        const color = hsv(splashHue, 0.85, 0.52);
        splat(p.px, p.py, p.x, p.y, vx, vy, color, SPLAT_RADIUS);
        p.px = p.x;
        p.py = p.y;
      });

      const uCurl = use('curl');
      gl.uniform2f(uCurl.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(uCurl.uVelocity, velocity.read.attach(0));
      blit(curlTarget);

      const uVort = use('vorticity');
      gl.uniform2f(uVort.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(uVort.uVelocity, velocity.read.attach(0));
      gl.uniform1i(uVort.uCurl, curlTarget.attach(1));
      gl.uniform1f(uVort.curl, CURL_STRENGTH);
      gl.uniform1f(uVort.dt, dt);
      blit(velocity.write); velocity.swap();

      const uDiv = use('divergence');
      gl.uniform2f(uDiv.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(uDiv.uVelocity, velocity.read.attach(0));
      blit(divergence);

      const uClear = use('clear');
      gl.uniform1i(uClear.uTexture, pressure.read.attach(0));
      gl.uniform1f(uClear.value, PRESSURE_DAMPING);
      blit(pressure.write); pressure.swap();

      const uPres = use('pressure');
      gl.uniform2f(uPres.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(uPres.uDivergence, divergence.attach(1));
      for (let i = 0; i < PRESSURE_ITERATIONS; i++) {
        gl.uniform1i(uPres.uPressure, pressure.read.attach(0));
        blit(pressure.write); pressure.swap();
      }

      const uGrad = use('gradient');
      gl.uniform2f(uGrad.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(uGrad.uPressure, pressure.read.attach(0));
      gl.uniform1i(uGrad.uVelocity, velocity.read.attach(1));
      blit(velocity.write); velocity.swap();

      const uAdv = use('advection');
      gl.uniform2f(uAdv.velTexelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(uAdv.uVelocity, velocity.read.attach(0));
      gl.uniform1i(uAdv.uSource, velocity.read.attach(0));
      gl.uniform1f(uAdv.dt, dt);
      gl.uniform1f(uAdv.dissipation, VELOCITY_DISSIPATION);
      blit(velocity.write); velocity.swap();

      gl.uniform1i(uAdv.uVelocity, velocity.read.attach(0));
      gl.uniform1i(uAdv.uSource, dye.read.attach(1));
      gl.uniform1f(uAdv.dissipation, DYE_DISSIPATION);
      blit(dye.write); dye.swap();

      const uDisp = use('display');
      gl.uniform2f(uDisp.texelSize, dye.texelSizeX * 1.5, dye.texelSizeY * 1.5);
      gl.uniform1i(uDisp.uTexture, dye.read.attach(0));
      blit(null);

      requestAnimationFrame(update);
    }

    splashStartFn = () => {
      if (cursorMode !== 'splash' || isLoopActive) return;
      isLoopActive = true;
      lastTime = performance.now();
      requestAnimationFrame(update);
    };

    if (cursorMode === 'splash') {
      splashStartFn();
    }
  }

  window.__resumeSplashCursor = () => {
    if (cursorMode === 'splash') initSplashEngine();
  };
})();

// --- COMBINED 3D TILT & SUBTLE HOLOCARD FOIL SHADER ---
function initHoloCard() {
  const canvas = document.getElementById('holo-webgl-canvas');
  const cardWrapper = document.getElementById('holo-card-demo');
  if (!canvas || !cardWrapper || cardWrapper.dataset.holoBound === 'true') return;
  cardWrapper.dataset.holoBound = 'true';

  const rotor = cardWrapper.querySelector('.holo-card__rotor');
  const shadow = cardWrapper.querySelector('.holo-card__shadow');
  const posterImg = cardWrapper.querySelector('img.holo-card__poster');

  if (posterImg) {
    const syncHoloImageMetrics = () => {
      if (posterImg.naturalWidth > 0 && posterImg.naturalHeight > 0) {
        const ratio = posterImg.naturalWidth / posterImg.naturalHeight;
        cardWrapper.style.setProperty('--hc-ratio', Math.max(0.35, Math.min(2.6, ratio)).toFixed(4));
      }
      const srcUrl = posterImg.currentSrc || posterImg.src || '';
      if (srcUrl) {
        canvas.style.webkitMaskImage = `url("${srcUrl}")`;
        canvas.style.maskImage = `url("${srcUrl}")`;
      }
      let isTransparent = /^data:image\/(png|webp|svg\+xml|gif)/i.test(srcUrl) || /\.(png|webp|svg)(\?|$)/i.test(srcUrl);
      try {
        if (posterImg.naturalWidth > 0 && posterImg.naturalHeight > 0) {
          const probeCanvas = document.createElement('canvas');
          probeCanvas.width = 24;
          probeCanvas.height = 24;
          const pCtx = probeCanvas.getContext('2d');
          pCtx.drawImage(posterImg, 0, 0, 24, 24);
          const pixels = pCtx.getImageData(0, 0, 24, 24).data;
          let transparentCount = 0;
          for (let i = 3; i < pixels.length; i += 4) {
            if (pixels[i] < 245) transparentCount++;
          }
          isTransparent = transparentCount > 8;
        }
      } catch (e) {}
      cardWrapper.classList.toggle('holo-card-wrapper--transparent', isTransparent);
    };

    if (posterImg.complete && posterImg.naturalWidth > 0) syncHoloImageMetrics();
    posterImg.addEventListener('load', syncHoloImageMetrics);
  }

  let mouseX = 0.5;
  let mouseY = 0.5;
  let targetRx = 0;
  let targetRy = 0;
  let targetScale = 1;
  let currentRx = 0;
  let currentRy = 0;
  let currentScale = 1;
  let currentMouseX = 0.5;
  let currentMouseY = 0.5;
  let isInteracting = false;
  let isVisible = true;
  let rafId = null;

  const updatePointerCoords = (clientX, clientY, boostScale = 1.03) => {
    const rect = cardWrapper.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const normX = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const normY = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    mouseX = normX;
    mouseY = 1.0 - normY;
    targetRx = -(normY - 0.5) * 20;
    targetRy = (normX - 0.5) * 20;
    targetScale = boostScale;
    isInteracting = true;
  };

  const resetPointerCoords = () => {
    isInteracting = false;
    mouseX = 0.5;
    mouseY = 0.5;
    targetRx = 0;
    targetRy = 0;
    targetScale = 1;
  };

  cardWrapper.addEventListener('pointerenter', (e) => {
    updatePointerCoords(e.clientX, e.clientY);
  }, { passive: true });
  cardWrapper.addEventListener('pointermove', (e) => {
    updatePointerCoords(e.clientX, e.clientY);
  }, { passive: true });
  cardWrapper.addEventListener('pointerdown', (e) => {
    updatePointerCoords(e.clientX, e.clientY, 1.035);
  }, { passive: true });
  cardWrapper.addEventListener('pointerleave', resetPointerCoords, { passive: true });
  cardWrapper.addEventListener('pointercancel', resetPointerCoords, { passive: true });

  cardWrapper.addEventListener('touchmove', (e) => {
    if (e.touches && e.touches[0]) {
      updatePointerCoords(e.touches[0].clientX, e.touches[0].clientY, 1.03);
    }
  }, { passive: true });
  cardWrapper.addEventListener('touchend', resetPointerCoords, { passive: true });

  cardWrapper.addEventListener('keydown', (e) => {
    const step = 7;
    if (e.key === 'ArrowLeft') { targetRy = Math.max(-14, targetRy - step); targetScale = 1.03; isInteracting = true; }
    else if (e.key === 'ArrowRight') { targetRy = Math.min(14, targetRy + step); targetScale = 1.03; isInteracting = true; }
    else if (e.key === 'ArrowUp') { targetRx = Math.min(14, targetRx + step); targetScale = 1.03; isInteracting = true; }
    else if (e.key === 'ArrowDown') { targetRx = Math.max(-14, targetRx - step); targetScale = 1.03; isInteracting = true; }
    else if (e.key === 'Escape') { resetPointerCoords(); }
  });
  cardWrapper.addEventListener('blur', resetPointerCoords);

  const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true });
  let program = null;
  let uRes = null;
  let uMouse = null;
  let uTime = null;

  if (gl) {
    const vsSource = `
      attribute vec2 aPosition;
      void main() { gl_Position = vec4(aPosition, 0.0, 1.0); }
    `;

    const fsSource = `
      precision mediump float;
      uniform vec2 uResolution;
      uniform vec2 uMouse;
      uniform float uTime;

      void main() {
        vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / min(uResolution.x, uResolution.y);
        float angle = uMouse.x * 3.14159 + uTime * 0.45;
        float sheen = sin(p.x * 8.0 + angle + sin(p.y * 6.0 - uTime)) * 0.5 + 0.5;
        vec3 col = vec3(
          sin(sheen * 3.14 + 0.0) * 0.5 + 0.5,
          sin(sheen * 3.14 + 2.09) * 0.5 + 0.5,
          sin(sheen * 3.14 + 4.18) * 0.5 + 0.5
        );
        float d = length(p - (uMouse - 0.5));
        float glare = smoothstep(0.55, 0.0, d) * 0.45;
        col = mix(col, vec3(1.0), glare);
        float alpha = clamp(sheen * 0.14 + glare * 0.24, 0.04, 0.36);
        gl_FragColor = vec4(col * alpha, alpha);
      }
    `;

    const compileShader = (type, source) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };

    program = gl.createProgram();
    gl.attachShader(program, compileShader(gl.VERTEX_SHADER, vsSource));
    gl.attachShader(program, compileShader(gl.FRAGMENT_SHADER, fsSource));
    gl.linkProgram(program);
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

    const posAttr = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(posAttr);
    gl.vertexAttribPointer(posAttr, 2, gl.FLOAT, false, 0, 0);

    uRes = gl.getUniformLocation(program, "uResolution");
    uMouse = gl.getUniformLocation(program, "uMouse");
    uTime = gl.getUniformLocation(program, "uTime");
  }

  const startTime = performance.now();
  let lastRenderTick = 0;
  function render(ts) {
    rafId = null;
    if (!document.body.contains(cardWrapper) || !isVisible) return;
    if (document.hidden) {
      rafId = requestAnimationFrame(render);
      return;
    }

    const minFrameMs = isInteracting ? 0 : 34;
    if (ts && minFrameMs && (ts - lastRenderTick) < minFrameMs) {
      rafId = requestAnimationFrame(render);
      return;
    }
    lastRenderTick = ts || performance.now();

    const elapsedSec = (lastRenderTick - startTime) / 1000.0;
    const idleFloatY = isInteracting ? 0 : Math.sin(elapsedSec * 0.7) * 4;
    const goalRx = isInteracting ? targetRx : Math.sin(elapsedSec * 0.45) * 1.6;
    const goalRy = isInteracting ? targetRy : Math.cos(elapsedSec * 0.38) * 1.8;
    const goalScale = targetScale;
    const goalMouseX = isInteracting ? mouseX : 0.5 + Math.sin(elapsedSec * 0.45) * 0.14;
    const goalMouseY = isInteracting ? mouseY : 0.5 + Math.cos(elapsedSec * 0.35) * 0.12;

    const ease = isInteracting ? 0.22 : 0.08;
    currentRx += (goalRx - currentRx) * ease;
    currentRy += (goalRy - currentRy) * ease;
    currentScale += (goalScale - currentScale) * ease;
    currentMouseX += (goalMouseX - currentMouseX) * ease;
    currentMouseY += (goalMouseY - currentMouseY) * ease;

    if (rotor) {
      rotor.style.transform = `perspective(1100px) translate3d(0, ${idleFloatY.toFixed(2)}px, 0) rotateX(${currentRx.toFixed(2)}deg) rotateY(${currentRy.toFixed(2)}deg) scale(${currentScale.toFixed(4)})`;
    }
    if (shadow) {
      shadow.style.transform = `translate3d(${(-currentRy * 0.9).toFixed(1)}px, ${(currentRx * 0.9 + idleFloatY * 0.4).toFixed(1)}px, 0) scale(${currentScale.toFixed(4)})`;
    }

    if (gl && canvas.clientWidth > 0 && canvas.clientHeight > 0) {
      const dpr = isInteracting ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
      const targetW = Math.round(canvas.clientWidth * dpr);
      const targetH = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, currentMouseX, currentMouseY);
      gl.uniform1f(uTime, elapsedSec);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    rafId = requestAnimationFrame(render);
  }

  if (typeof IntersectionObserver !== 'undefined') {
    const io = new IntersectionObserver((entries) => {
      const entry = entries[0];
      isVisible = Boolean(entry && entry.isIntersecting);
      if (isVisible && !rafId) {
        rafId = requestAnimationFrame(render);
      }
    }, { threshold: 0.02 });
    io.observe(cardWrapper);
  }

  rafId = requestAnimationFrame(render);
  cardWrapper.setAttribute('data-ready', 'true');
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootPortal);
} else {
  bootPortal();
}
