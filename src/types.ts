export type PageId =
  | 'landing'
  | 'dashboard'
  | 'history'
  | 'insights'
  | 'device'
  | 'settings';

export type ThemeMode = 'light' | 'dark' | 'system';

export type TimeframeFilter = 'today' | 'week' | 'month';

export type SessionStatus = 'completed' | 'interrupted' | 'break';

export type SessionType = 'Pomodoro' | 'Deep Work' | 'Review' | 'Break';

export type RadarPresenceState = 'present' | 'moving' | 'away';

export type DeviceConnectionState =
  | 'connected'
  | 'disconnected'
  | 'synchronizing'
  | 'error';

/**
 * Frontend representation of a study session.
 * Mirrors the planned Supabase `study_sessions` schema below via `toSupabaseSession`.
 */
export interface StudySession {
  id: string;
  date: string; // YYYY-MM-DD (local)
  startTime: string; // HH:MM (24h)
  endTime: string; // HH:MM (24h)
  durationMinutes: number;
  plannedMinutes: number;
  status: SessionStatus;
  subject: string;
  sessionType: SessionType;
  estimatedFocusScore: number | null; // 0-100 simulated proxy estimate; null for breaks
  estimatedDistractions: number; // simulated count of brief away/behavioral events
  radarPresencePct: number; // % of session with LD2410C human presence detected
  cameraUsed: boolean; // optional local camera behavioral signal enabled
  source: 'simulated' | 'timer';
  notes: string;
}

/**
 * Canonical Supabase-ready `study_sessions` database record contract.
 * When a real backend is connected, the Raspberry Pi posts this shape over HTTPS.
 */
export interface SupabaseStudySession {
  session_id: string;
  device_id: string;
  user_id: string | null;
  started_at: string; // ISO-8601 UTC timestamp
  ended_at: string; // ISO-8601 UTC timestamp
  duration_seconds: number;
  planned_duration_seconds: number;
  completed: boolean;
  presence_seconds: number;
  attention_estimate: number | null;
  camera_enabled: boolean;
  created_at: string;
}

export interface UserProfile {
  name: string;
  email: string;
  program: string;
  academicGoal: string;
  useCustomAvatar: boolean;
}

export interface StudyGoals {
  dailyMinutes: number;
  weeklyHours: number;
  dailyPomodoros: number;
  preferredDays: string[];
}

export interface TimerPreferences {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartBreaks: boolean;
  soundAlerts: boolean;
}

export interface NotificationPreferences {
  sessionComplete: boolean;
  breakReminder: boolean;
  dailyGoalMilestone: boolean;
  eveningRecap: boolean;
}

export interface PrivacyPreferences {
  cameraAnalysisEnabled: boolean;
  radarPresenceEnabled: boolean;
  localOnlyProcessingConfirmed: boolean;
  shareAnonymousPatterns: boolean;
}

export interface DeviceState {
  deviceName: string;
  serialCode: string;
  hardwareModel: string;
  firmwareVersion: string;
  connectionState: DeviceConnectionState;
  lastSyncedAt: string; // ISO string
  radarState: RadarPresenceState;
  radarDistanceCm: number;
  cameraShutterOpen: boolean;
  cameraAnalysisActive: boolean;
  cpuTempC: number;
  ramUsedMb: number;
  ramTotalMb: number;
  storageUsedGb: number;
  storageTotalGb: number;
  uptimeHours: number;
  brightnessPct: number;
  autoDimEnabled: boolean;
  autoDimStart: string;
  chimeEnabled: boolean;
  chimeVolumePct: number;
  radarSensitivity: number; // 1-10
  ledRingBrightnessPct: number;
  localApiEndpoint: string;
}

export interface AppSettings {
  theme: ThemeMode;
  profile: UserProfile;
  goals: StudyGoals;
  timer: TimerPreferences;
  notifications: NotificationPreferences;
  privacy: PrivacyPreferences;
}

export interface ActiveTimerState {
  isOpen: boolean;
  isRunning: boolean;
  mode: 'focus' | 'shortBreak' | 'longBreak';
  subject: string;
  totalSeconds: number;
  remainingSeconds: number;
  startedAtIso: string | null;
  completedFocusCount: number;
}
