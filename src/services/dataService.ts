import {StudySession, SupabaseStudySession} from '../types';
import {toSupabaseSession} from '../utils/analytics';

/**
 * Planned Raspberry Pi -> Secure API -> Supabase data pipeline contract.
 * This module keeps UI components decoupled from the storage backend so
 * switching from localStorage demo data to Supabase later only requires
 * updating the functions inside this file.
 *
 * No secret keys or paid APIs are included here.
 */

export const PIPELINE_STEPS = [
  {
    id: 'timer',
    source: 'Timer Engine',
    target: 'Raspberry Pi 5',
    output: 'Session duration & completion',
  },
  {
    id: 'radar',
    source: 'LD2410C Radar',
    target: 'Raspberry Pi 5',
    output: 'Human presence & movement only',
  },
  {
    id: 'camera',
    source: 'Optional Camera',
    target: 'Local AI on Pi 5',
    output: 'Behavioral estimate (frames stay local)',
  },
  {
    id: 'api',
    source: 'Raspberry Pi 5',
    target: 'Secure API → Supabase',
    output: 'Authenticated JSON session record',
  },
] as const;

export interface ApiContractValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates that an incoming Raspberry Pi session payload matches the
 * canonical Supabase `study_sessions` schema before accepting or saving it.
 */
export function validateDeviceSessionPayload(
  payload: Partial<SupabaseStudySession>
): ApiContractValidationResult {
  const errors: string[] = [];

  if (!payload.session_id || typeof payload.session_id !== 'string') {
    errors.push('session_id must be a non-empty string.');
  }
  if (!payload.device_id || typeof payload.device_id !== 'string') {
    errors.push('device_id must be a non-empty string.');
  }
  if (!payload.started_at || Number.isNaN(Date.parse(payload.started_at))) {
    errors.push('started_at must be a valid ISO-8601 timestamp.');
  }
  if (!payload.ended_at || Number.isNaN(Date.parse(payload.ended_at))) {
    errors.push('ended_at must be a valid ISO-8601 timestamp.');
  }
  if (
    typeof payload.duration_seconds !== 'number' ||
    payload.duration_seconds < 0
  ) {
    errors.push('duration_seconds must be a non-negative number.');
  }
  if (
    typeof payload.planned_duration_seconds !== 'number' ||
    payload.planned_duration_seconds <= 0
  ) {
    errors.push('planned_duration_seconds must be greater than zero.');
  }
  if (typeof payload.completed !== 'boolean') {
    errors.push('completed must be a boolean.');
  }
  if (
    typeof payload.presence_seconds !== 'number' ||
    payload.presence_seconds < 0
  ) {
    errors.push('presence_seconds must be a non-negative number.');
  }
  if (
    payload.attention_estimate !== null &&
    payload.attention_estimate !== undefined &&
    (typeof payload.attention_estimate !== 'number' ||
      payload.attention_estimate < 0 ||
      payload.attention_estimate > 100)
  ) {
    errors.push('attention_estimate must be null or between 0 and 100.');
  }
  if (typeof payload.camera_enabled !== 'boolean') {
    errors.push('camera_enabled must be a boolean.');
  }

  return {valid: errors.length === 0, errors};
}

/**
 * Generates an example JSON payload from the current session list for
 * inspecting the planned Raspberry Pi -> API -> Supabase contract.
 */
export function buildSampleApiPayload(
  sessions: StudySession[],
  deviceId = 'BT-RPI5-DEMO-01'
): SupabaseStudySession {
  const sample = sessions.find((s) => s.status === 'completed') ?? sessions[0];
  if (!sample) {
    const now = new Date();
    const start = new Date(now.getTime() - 25 * 60 * 1000);
    return {
      session_id: 'demo-session-001',
      device_id: deviceId,
      user_id: null,
      started_at: start.toISOString(),
      ended_at: now.toISOString(),
      duration_seconds: 1500,
      planned_duration_seconds: 1500,
      completed: true,
      presence_seconds: 1410,
      attention_estimate: 86,
      camera_enabled: false,
      created_at: now.toISOString(),
    };
  }
  return toSupabaseSession(sample, deviceId, null);
}

export const SUPABASE_TABLE_SQL = `create table study_sessions (
  session_id text primary key,
  device_id text not null,
  user_id uuid references auth.users(id),
  started_at timestamptz not null,
  ended_at timestamptz not null,
  duration_seconds integer not null check (duration_seconds >= 0),
  planned_duration_seconds integer not null check (planned_duration_seconds > 0),
  completed boolean not null default false,
  presence_seconds integer not null default 0,
  attention_estimate numeric(5,2),
  camera_enabled boolean not null default false,
  created_at timestamptz not null default now()
);`;

/**
 * Explicitly reports demo/unconfigured mode until real backend env vars exist.
 */
export function getDataSourceStatus(): {
  mode: 'demo-local';
  supabaseConfigured: boolean;
  hardwareApiConnected: boolean;
  note: string;
} {
  return {
    mode: 'demo-local',
    supabaseConfigured: false,
    hardwareApiConnected: false,
    note: 'Running on local browser demo data. Connect a secure HTTPS API and Supabase project to sync real Raspberry Pi sessions.',
  };
}
