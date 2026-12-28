import {AppSettings, DeviceState, StudySession} from '../types';
import {
  DEFAULT_DEVICE_STATE,
  DEFAULT_SETTINGS,
  generateSeedSessions,
} from '../data/seedData';

const KEYS = {
  sessions: 'beyondtime_sessions_v1',
  settings: 'beyondtime_settings_v4',
  device: 'beyondtime_device_v2',
} as const;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadSessions(): StudySession[] {
  const stored = safeParse<StudySession[] | null>(
    typeof window !== 'undefined' ? window.localStorage.getItem(KEYS.sessions) : null,
    null
  );
  if (Array.isArray(stored) && stored.length > 0) {
    return stored;
  }
  return generateSeedSessions();
}

export function saveSessions(sessions: StudySession[]): void {
  try {
    window.localStorage.setItem(KEYS.sessions, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

export function loadSettings(): AppSettings {
  const stored = safeParse<Partial<AppSettings> | null>(
    typeof window !== 'undefined' ? window.localStorage.getItem(KEYS.settings) : null,
    null
  );
  if (!stored) return DEFAULT_SETTINGS;
  return {
    theme: stored.theme ?? DEFAULT_SETTINGS.theme,
    profile: {...DEFAULT_SETTINGS.profile, ...(stored.profile ?? {})},
    goals: {...DEFAULT_SETTINGS.goals, ...(stored.goals ?? {})},
    timer: {...DEFAULT_SETTINGS.timer, ...(stored.timer ?? {})},
    notifications: {...DEFAULT_SETTINGS.notifications, ...(stored.notifications ?? {})},
    privacy: {...DEFAULT_SETTINGS.privacy, ...(stored.privacy ?? {})},
  };
}

export function saveSettings(settings: AppSettings): void {
  try {
    window.localStorage.setItem(KEYS.settings, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadDeviceState(): DeviceState {
  const stored = safeParse<Partial<DeviceState> | null>(
    typeof window !== 'undefined' ? window.localStorage.getItem(KEYS.device) : null,
    null
  );
  if (!stored) return DEFAULT_DEVICE_STATE;
  return {...DEFAULT_DEVICE_STATE, ...stored};
}

export function saveDeviceState(device: DeviceState): void {
  try {
    window.localStorage.setItem(KEYS.device, JSON.stringify(device));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAllLocalData(): void {
  try {
    window.localStorage.removeItem(KEYS.sessions);
    window.localStorage.removeItem(KEYS.settings);
    window.localStorage.removeItem(KEYS.device);
  } catch {
    // Ignore storage errors
  }
}
