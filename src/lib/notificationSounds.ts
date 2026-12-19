/**
 * Generates notification sounds using the Web Audio API.
 * Two distinct sounds: one for orders (urgent chime) and one for chat messages (soft ping).
 *
 * Browsers create AudioContexts in a "suspended" state until a user gesture
 * resumes them. We therefore keep a single shared context and unlock it on the
 * first user interaction (see initNotificationSounds()).
 */

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (sharedCtx && sharedCtx.state !== 'closed') return sharedCtx;
  try {
    // iOS : lit sur le canal « média » (volume principal, ignore le mode silencieux).
    try { const as = (navigator as any).audioSession; if (as) as.type = 'playback'; } catch {}
    sharedCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    return sharedCtx;
  } catch {
    return null;
  }
}

/** Joue un buffer silencieux : débloque l'audio sur iOS/Safari. */
function primeContext(ctx: AudioContext) {
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {}
}

/**
 * Must be called once from a user gesture (click / touch / keydown) so the
 * browser allows audio playback later, even when it's triggered asynchronously
 * (e.g. from a realtime event).
 */
const SILENT_WAV =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
let sharedAudio: HTMLAudioElement | null = null;
let sharedAudioUnlocked = false;
/** Lecture muette de déverrouillage en cours (évite les appels concurrents). */
let audioUnlockPromise: Promise<void> | null = null;
/** Invalide les rappels de déverrouillage en attente (évite les courses). */
let audioToken = 0;
function getSharedAudio(): HTMLAudioElement {
  if (!sharedAudio) {
    sharedAudio = new Audio();
    sharedAudio.setAttribute('playsinline', '');
    (sharedAudio as any).playsInline = true;
  }
  return sharedAudio;
}

/** Relance seulement le contexte Web Audio (sans toucher à l'élément audio partagé). */
export function initNotificationSoundsCtxOnly() {
  const ctx = getAudioContext();
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
}

export function initNotificationSounds() {
  const ctx = getAudioContext();
  if (ctx) {
    // 'suspended' ou 'interrupted' (Safari après verrouillage / arrière-plan)
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    primeContext(ctx);
  }
  // Déverrouille aussi l'élément audio des sons importés (iOS/Android).
  if (!sharedAudioUnlocked && !audioUnlockPromise) {
    try {
      const a = getSharedAudio();
      const myToken = ++audioToken;
      a.src = SILENT_WAV;
      a.muted = true;
      // Le drapeau n'est posé qu'en cas de succès : si le navigateur bloque la
      // lecture (appel hors geste, ex. retour au premier plan), le prochain
      // toucher réessaiera au lieu de considérer l'audio déverrouillé à tort.
      audioUnlockPromise = a.play().then(() => {
        // Ne coupe la lecture muette que si personne n'a chargé autre chose entre-temps.
        if (myToken === audioToken && a.src === SILENT_WAV) a.pause();
        a.muted = false;
        sharedAudioUnlocked = true;
      }).catch(() => { a.muted = false; })
        .finally(() => { audioUnlockPromise = null; });
    } catch {}
  }
}

function playTone(frequencies: number[], durations: number[], volume = 0.3, type: OscillatorType = 'sine') {
  const ctx = getAudioContext();
  if (!ctx) return;

  // Contexte suspendu/interrompu : on relance puis on joue une fois prêt.
  if (ctx.state !== 'running') {
    primeContext(ctx);
    ctx.resume().then(() => scheduleTone(ctx, frequencies, durations, volume, type)).catch(() => {});
    return;
  }
  scheduleTone(ctx, frequencies, durations, volume, type);
}

function scheduleTone(ctx: AudioContext, frequencies: number[], durations: number[], volume: number, type: OscillatorType) {

  // Compresseur + gain de sortie : son nettement plus fort sans saturation.
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -24; comp.knee.value = 6; comp.ratio.value = 12;
  comp.attack.value = 0.002; comp.release.value = 0.1;
  const master = ctx.createGain();
  master.gain.value = 2.5;
  comp.connect(master);
  master.connect(ctx.destination);
  const gainNode = ctx.createGain();
  gainNode.connect(comp);

  let startTime = ctx.currentTime;

  frequencies.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = type;
    osc.frequency.value = freq;
    osc.connect(gainNode);

    const dur = durations[i] || 0.15;
    gainNode.gain.setValueAtTime(volume, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

    osc.start(startTime);
    osc.stop(startTime + dur);
    startTime += dur * 0.8;
  });

  // Note: we deliberately do NOT close the shared context so subsequent
  // notifications can reuse it.
}

/** Urgent double chime for new orders */
export function playOrderSound() {
  playTone([880, 1100, 880, 1100], [0.12, 0.12, 0.12, 0.2], 0.4, 'sine');
}

/** Soft single ping for chat messages */
export function playChatSound() {
  playTone([660, 520], [0.15, 0.2], 0.25, 'triangle');
}

export type AlarmSoundId =
  | 'siren' | 'chime' | 'bell' | 'beep'
  | 'whistle' | 'crystal'
  | 'melody' | 'sleigh' | 'doorbell' | 'harp';

/** Métadonnées d'un fichier audio personnalisé importé (nom, format, taille). */
export interface CustomSoundMeta {
  name?: string;
  type?: string;
  size?: number;
}

export interface AlarmSettings {
  sound: AlarmSoundId;
  volume: number; // 0-100
  duration: number; // seconds per ring (1-5)
  repetitions: number; // 0 = until acknowledged
  /** Son distinct par site (admins des 2 sites). */
  perSite?: boolean;
  siteSounds?: { conches?: AlarmSoundId; beaumont?: AlarmSoundId };
  /** Fichier audio personnalisé (URL). Secours automatique sur le son généré si illisible. */
  customSoundUrl?: string;
  siteCustomSoundUrls?: { conches?: string; beaumont?: string };
  /** Métadonnées du fichier importé (nom, format, taille) — propre à l'appareil. */
  customSoundMeta?: CustomSoundMeta | null;
  siteCustomSoundMeta?: { conches?: CustomSoundMeta | null; beaumont?: CustomSoundMeta | null };
}

/** Son à jouer pour un site donné selon les réglages. */
export function soundForSite(s: AlarmSettings, site: 'conches' | 'beaumont' | null): AlarmSoundId {
  if (s.perSite && site && s.siteSounds?.[site]) return s.siteSounds[site]!;
  return s.sound;
}

/** URL du fichier personnalisé pour un site donné, si défini. */
export function customSoundForSite(s: AlarmSettings, site: 'conches' | 'beaumont' | null): string | null {
  if (s.perSite && site && s.siteCustomSoundUrls?.[site]) return s.siteCustomSoundUrls[site]!;
  return s.customSoundUrl || null;
}
/** Métadonnées du fichier personnalisé pour un site donné, si définies. */
export function customSoundMetaForSite(s: AlarmSettings, site: 'conches' | 'beaumont' | null): CustomSoundMeta | null {
  if (s.perSite && site && s.siteCustomSoundMeta?.[site]) return s.siteCustomSoundMeta[site]!;
  return s.customSoundMeta || null;
}
export const ALARM_SOUNDS: { id: AlarmSoundId; label: string; group: string }[] = [
  { id: 'siren', label: 'Sirène', group: 'Urgents' },
  { id: 'chime', label: 'Carillon', group: 'Urgents' },
  { id: 'bell', label: 'Cloche', group: 'Urgents' },
  { id: 'beep', label: 'Bip', group: 'Urgents' },
  { id: 'whistle', label: 'Sifflet aigu', group: 'Sons aigus' },
  { id: 'crystal', label: 'Cristal', group: 'Sons aigus' },
  { id: 'melody', label: 'Mélodie', group: 'Sons mélodiques' },
  { id: 'harp', label: 'Harpe', group: 'Sons mélodiques' },
  { id: 'doorbell', label: 'Sonnerie', group: 'Sons mélodiques' },
  { id: 'sleigh', label: 'Grelots', group: 'Sons mélodiques' },
];
export const DEFAULT_ALARM_SETTINGS: AlarmSettings = { sound: 'siren', volume: 100, duration: 1, repetitions: 0 };
const ALARM_KEY = 'order-alarm-settings-v1';
export const ALARM_SETTINGS_EVENT = 'order-alarm-settings-changed';

export function getAlarmSettings(): AlarmSettings {
  try {
    const raw = localStorage.getItem(ALARM_KEY);
    return raw ? { ...DEFAULT_ALARM_SETTINGS, ...JSON.parse(raw) } : DEFAULT_ALARM_SETTINGS;
  } catch {
    return DEFAULT_ALARM_SETTINGS;
  }
}
export function saveAlarmSettings(s: AlarmSettings) {
  localStorage.setItem(ALARM_KEY, JSON.stringify(s));
  window.dispatchEvent(new Event(ALARM_SETTINGS_EVENT));
}

const PATTERNS: Record<AlarmSoundId, { f: number[]; d: number[]; type: OscillatorType }> = {
  // Urgents
  siren: { f: [988, 740], d: [0.18, 0.18], type: 'square' },
  chime: { f: [880, 1100], d: [0.14, 0.2], type: 'sine' },
  bell: { f: [1320, 990], d: [0.3, 0.4], type: 'triangle' },
  beep: { f: [1000, 0], d: [0.15, 0.1], type: 'square' },
  // Aigus (plus perçants, très audibles dans une cuisine bruyante)
  whistle: { f: [1800, 2400], d: [0.15, 0.15], type: 'sine' },
  crystal: { f: [2093, 2637], d: [0.1, 0.14], type: 'sine' },
  // Mélodiques (arpèges doux, moins agressifs)
  melody: { f: [523.25, 659.25, 783.99], d: [0.14, 0.14, 0.2], type: 'sine' },
  harp: { f: [784, 988, 1175, 1568], d: [0.12, 0.12, 0.12, 0.2], type: 'triangle' },
  doorbell: { f: [659, 523], d: [0.3, 0.35], type: 'sine' },
  sleigh: { f: [1760, 2200], d: [0.09, 0.09], type: 'triangle' },
};

/**
 * Convertit les liens de partage courants (Google Drive, Dropbox, OneDrive…)
 * en lien direct vers le fichier audio, et force https (contenu mixte bloqué).
 */
export function normalizeAudioUrl(raw: string): string {
  const url = (raw || '').trim();
  if (!url || url.startsWith('data:') || url.startsWith('blob:')) return url;
  try {
    const u = new URL(url);
    if (u.protocol === 'http:' && window.location.protocol === 'https:') u.protocol = 'https:';
    const host = u.hostname.toLowerCase();
    // Google Drive : /file/d/<id>/view  ou  open?id=<id>
    if (host.endsWith('drive.google.com')) {
      const m = u.pathname.match(/\/file\/d\/([^/]+)/);
      const id = m?.[1] || u.searchParams.get('id');
      if (id) return `https://drive.google.com/uc?export=download&id=${id}`;
    }
    // Dropbox : ?dl=0 → lien brut
    if (host.endsWith('dropbox.com')) {
      u.searchParams.delete('dl');
      u.searchParams.set('raw', '1');
      return u.toString();
    }
    // OneDrive / SharePoint
    if (host.includes('1drv.ms') || host.includes('onedrive.live.com') || host.includes('sharepoint.com')) {
      u.searchParams.set('download', '1');
      return u.toString();
    }
    return u.toString();
  } catch {
    return url;
  }
}

/**
 * Joue un fichier audio personnalisé. Renvoie une promesse résolue à `true`
 * si la lecture a démarré, `false` si le fichier est supprimé, inaccessible
 * ou incompatible avec l'appareil — l'appelant bascule alors sur le secours.
 */
export function tryPlayCustomSound(rawUrl: string, volume: number): Promise<boolean> {
  const url = normalizeAudioUrl(rawUrl);
  return new Promise((resolve) => {
    let settled = false;
    const done = (ok: boolean) => {
      if (!settled) { settled = true; resolve(ok); }
    };
    try {
      // Élément partagé, déverrouillé lors d'un geste (iOS/Android refusent
      // la lecture d'un nouvel élément audio hors geste utilisateur).
      const audio = getSharedAudio();
      // Invalide le déverrouillage muet éventuellement encore en cours :
      // sinon son rappel couperait cette lecture (course init/lecture).
      audioToken++;
      audio.pause();
      audio.preload = 'auto';
      audio.volume = Math.max(0, Math.min(1, volume / 100));
      audio.onerror = () => done(false);
      // Laisse le temps aux fichiers distants (réseau mobile) de se charger.
      const timeout = window.setTimeout(() => { if (!settled) { audio.pause(); done(false); } }, 10000);
      audio.src = url;
      audio
        .play()
        .then(() => { window.clearTimeout(timeout); sharedAudioUnlocked = true; done(true); })
        .catch((e) => { window.clearTimeout(timeout); console.warn('Son personnalisé illisible:', e?.message || e); done(false); });
    } catch {
      done(false);
    }
  });
}

/**
 * Coupe immédiatement la sonnerie en cours (élément audio + Web Audio).
 * Appelée quand l'alarme est acquittée et quand la page est réellement fermée
 * (`pagehide`) : sans cela, iOS termine la lecture du fichier déjà chargé.
 * Ne pas l'appeler sur `visibilitychange` : la sonnerie doit continuer en
 * arrière-plan.
 */
export function stopAlarmSound() {
  audioToken++;
  if (sharedAudio) {
    try {
      sharedAudio.onerror = null;
      sharedAudio.pause();
      // Libère la lecture côté système (sinon iOS la garde « en cours »).
      sharedAudio.removeAttribute('src');
      sharedAudio.load();
    } catch {}
  }
  try {
    if (sharedCtx && sharedCtx.state === 'running') sharedCtx.suspend().catch(() => {});
  } catch {}
}

/** Son généré de secours (sirène), toujours disponible sans fichier. */
function playFallbackAlarm(settings: AlarmSettings) {
  const p = PATTERNS.siren;
  const cycle = p.d.reduce((a, b) => a + b * 0.8, 0);
  const n = Math.max(1, Math.round(settings.duration / cycle));
  const f: number[] = [];
  const d: number[] = [];
  for (let i = 0; i < n; i++) { f.push(...p.f); d.push(...p.d); }
  const vol = Math.max(0.001, Math.min(1, settings.volume / 100));
  playTone(f.map((x) => x || 1), d, vol, p.type);
}

/**
 * Rend un motif de sonnerie en fichier WAV (blob) pour le jouer via l'élément
 * audio partagé : contrairement au Web Audio, il n'est pas coupé par le mode
 * silencieux de l'iPhone et reste audible après verrouillage/arrière-plan.
 */
const wavCache = new Map<string, string>();
function patternToWavUrl(f: number[], d: number[], type: OscillatorType): string | null {
  const key = `${type}|${f.join(',')}|${d.join(',')}`;
  const hit = wavCache.get(key);
  if (hit) return hit;
  try {
    const rate = 22050;
    const segs = f.map((freq, i) => ({ freq, len: Math.floor((d[i] || 0.15) * rate) }));
    const total = segs.reduce((a, s) => a + s.len, 0);
    const buf = new ArrayBuffer(44 + total * 2);
    const v = new DataView(buf);
    const w = (o: number, s: string) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    w(0, 'RIFF'); v.setUint32(4, 36 + total * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
    w(36, 'data'); v.setUint32(40, total * 2, true);
    let off = 44;
    for (const s of segs) {
      for (let n = 0; n < s.len; n++) {
        const t = n / rate;
        const ph = (t * s.freq) % 1;
        let x = type === 'square' ? (ph < 0.5 ? 1 : -1)
          : type === 'triangle' ? 1 - 4 * Math.abs(ph - 0.5)
          : type === 'sawtooth' ? 2 * ph - 1
          : Math.sin(2 * Math.PI * ph);
        if (s.freq <= 1) x = 0;
        // Enveloppe (attaque/décroissance courtes, évite les clics).
        const env = Math.min(1, n / 200, (s.len - n) / 400);
        v.setInt16(off, Math.max(-1, Math.min(1, x * env * 0.9)) * 32767, true);
        off += 2;
      }
    }
    const url = URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
    wavCache.set(key, url);
    return url;
  } catch {
    return null;
  }
}

/**
 * Kitchen alarm — plays one ring using the configured sound, volume and duration.
 * Si un fichier personnalisé est configuré mais supprimé, inaccessible ou
 * incompatible avec l'appareil, le son généré (sirène) prend le relais.
 */
export function playAlarmSound(settings: AlarmSettings = getAlarmSettings(), customUrl?: string | null) {
  if (customUrl) {
    tryPlayCustomSound(customUrl, settings.volume).then((ok) => {
      if (!ok) playFallbackAlarm(settings);
    });
    return;
  }
  const p = PATTERNS[settings.sound] ?? PATTERNS.siren;
  const cycle = p.d.reduce((a, b) => a + b * 0.8, 0);
  const n = Math.max(1, Math.round(settings.duration / cycle));
  const f: number[] = [];
  const d: number[] = [];
  for (let i = 0; i < n; i++) { f.push(...p.f); d.push(...p.d); }
  const vol = Math.max(0.001, Math.min(1, settings.volume / 100));
  const tones = f.map((x) => x || 1);
  // 1) Élément audio (ignore le mode silencieux iOS) ; 2) Web Audio en secours.
  const wav = patternToWavUrl(tones, d, p.type);
  if (wav) {
    tryPlayCustomSound(wav, settings.volume).then((ok) => {
      if (!ok) playTone(tones, d, vol, p.type);
    });
    return;
  }
  playTone(tones, d, vol, p.type);
}

export function isAudioUnlocked(): boolean {
  return sharedCtx?.state === 'running' || sharedAudioUnlocked;
}
