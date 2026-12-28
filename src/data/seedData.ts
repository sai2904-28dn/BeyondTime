import {AppSettings, DeviceState, StudySession} from '../types';

export const SUBJECTS = [
  'Calculus II',
  'Computer Science',
  'Physics',
  'Biology',
  'Technical Writing',
  'Linear Algebra',
] as const;

export function toLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addMinutesToTime(hhmm: string, minutes: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = (h * 60 + m + minutes) % (24 * 60);
  const endH = Math.floor(total / 60);
  const endM = total % 60;
  return `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateSeedSessions(): StudySession[] {
  const rand = seededRand(20261228);
  const now = new Date();
  const sessions: StudySession[] = [];
  let seq = 1;

  for (let daysAgo = 29; daysAgo >= 1; daysAgo--) {
    const dayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - daysAgo);
    const dayOfWeek = dayDate.getDay();
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

    // Keep the last 7 days unbroken to demonstrate a live active study streak
    if (daysAgo > 7 && rand() < (isWeekend ? 0.35 : 0.08)) {
      continue;
    }

    const sessionCount = isWeekend
      ? 2 + Math.floor(rand() * 2)
      : 3 + Math.floor(rand() * 3);

    const morningSlots = ['08:30', '09:15', '10:00', '10:45'];
    const afternoonSlots = ['13:30', '14:20', '15:10', '16:00', '16:50'];
    const eveningSlots = ['19:15', '20:05', '21:10'];

    const pool = [...morningSlots, ...afternoonSlots, ...eveningSlots];
    const usedIndices = new Set<number>();

    const pickedSlots: string[] = [];
    for (let i = 0; i < sessionCount; i++) {
      let idx = Math.floor(rand() * pool.length);
      let attempts = 0;
      while (usedIndices.has(idx) && attempts < 12) {
        idx = Math.floor(rand() * pool.length);
        attempts++;
      }
      usedIndices.add(idx);
      pickedSlots.push(pool[idx]);
    }
    pickedSlots.sort();

    for (const startTime of pickedSlots) {
      const hour = Number(startTime.split(':')[0]);
      const subject = SUBJECTS[Math.floor(rand() * SUBJECTS.length)];

      const typeRoll = rand();
      const sessionType: StudySession['sessionType'] =
        typeRoll < 0.62 ? 'Pomodoro' : typeRoll < 0.84 ? 'Deep Work' : 'Review';

      const plannedMinutes =
        sessionType === 'Deep Work' ? 50 : sessionType === 'Review' ? 20 : 25;

      const isPeakWindow = hour >= 8 && hour <= 11;
      const isLate = hour >= 20;
      const interruptChance = isPeakWindow ? 0.08 : isLate ? 0.28 : 0.16;
      const interrupted = rand() < interruptChance;

      const durationMinutes = interrupted
        ? Math.max(8, Math.round(plannedMinutes * (0.35 + rand() * 0.4)))
        : plannedMinutes;

      const baseFocus = isPeakWindow ? 86 : isLate ? 68 : 77;
      const focusNoise = Math.round((rand() - 0.5) * 14);
      const estimatedFocusScore = Math.max(
        52,
        Math.min(96, baseFocus + focusNoise - (interrupted ? 12 : 0))
      );

      const estimatedDistractions = interrupted
        ? 2 + Math.floor(rand() * 3)
        : Math.max(0, Math.floor((100 - estimatedFocusScore) / 14));

      const radarPresencePct = interrupted
        ? Math.round(62 + rand() * 20)
        : Math.round(86 + rand() * 13);

      const noteOptions: Record<string, string[]> = {
        'Calculus II': [
          'Integration by parts practice set.',
          'Reviewed series convergence proofs.',
          'Solved past midterm problems.',
        ],
        'Computer Science': [
          'Implemented graph traversal lab exercises.',
          'Studied binary trees and recursion.',
          'Debugged data structures assignment.',
        ],
        Physics: [
          'Worked through electromagnetism problems.',
          'Summarized lecture notes on optics.',
          'Checked lab report error calculations.',
        ],
        Biology: [
          'Flashcard review for cellular respiration.',
          'Annotated diagrams from chapter 7.',
          'Summarized key vocabulary terms.',
        ],
        'Technical Writing': [
          'Outlined project design specification.',
          'Edited clarity and citations on draft.',
          'Reviewed peer feedback comments.',
        ],
        'Linear Algebra': [
          'Practiced eigenvalues and diagonalization.',
          'Reviewed matrix transformation notes.',
          'Completed problem set 5.',
        ],
      };

      const notesList = noteOptions[subject] ?? ['Focused study block.'];
      const note = interrupted
        ? `Paused early — ${notesList[Math.floor(rand() * notesList.length)].toLowerCase()}`
        : notesList[Math.floor(rand() * notesList.length)];

      sessions.push({
        id: `sim-${seq++}`,
        date: toLocalDateKey(dayDate),
        startTime,
        endTime: addMinutesToTime(startTime, durationMinutes),
        durationMinutes,
        plannedMinutes,
        status: interrupted ? 'interrupted' : 'completed',
        subject,
        sessionType,
        estimatedFocusScore,
        estimatedDistractions,
        radarPresencePct,
        cameraUsed: rand() < 0.7,
        source: 'simulated',
        notes: note,
      });
    }
  }

  const todayKey = toLocalDateKey(now);
  const todaySamples: Omit<StudySession, 'id' | 'date'>[] = [
    {
      startTime: '08:30',
      endTime: '08:55',
      durationMinutes: 25,
      plannedMinutes: 25,
      status: 'completed',
      subject: 'Calculus II',
      sessionType: 'Pomodoro',
      estimatedFocusScore: 89,
      estimatedDistractions: 1,
      radarPresencePct: 96,
      cameraUsed: true,
      source: 'simulated',
      notes: 'Completed improper integrals worksheet without checking messages.',
    },
    {
      startTime: '09:05',
      endTime: '09:30',
      durationMinutes: 25,
      plannedMinutes: 25,
      status: 'completed',
      subject: 'Calculus II',
      sessionType: 'Pomodoro',
      estimatedFocusScore: 85,
      estimatedDistractions: 1,
      radarPresencePct: 94,
      cameraUsed: true,
      source: 'simulated',
      notes: 'Finished review of Taylor polynomial approximations.',
    },
    {
      startTime: '10:15',
      endTime: '11:05',
      durationMinutes: 50,
      plannedMinutes: 50,
      status: 'completed',
      subject: 'Computer Science',
      sessionType: 'Deep Work',
      estimatedFocusScore: 91,
      estimatedDistractions: 0,
      radarPresencePct: 98,
      cameraUsed: true,
      source: 'simulated',
      notes: 'Implemented Dijkstra shortest path routine and unit tests.',
    },
    {
      startTime: '11:15',
      endTime: '11:25',
      durationMinutes: 10,
      plannedMinutes: 10,
      status: 'break',
      subject: 'Break',
      sessionType: 'Break',
      estimatedFocusScore: null,
      estimatedDistractions: 0,
      radarPresencePct: 18,
      cameraUsed: false,
      source: 'simulated',
      notes: 'Short walk away from desk to reset.',
    },
    {
      startTime: '13:10',
      endTime: '13:26',
      durationMinutes: 16,
      plannedMinutes: 25,
      status: 'interrupted',
      subject: 'Physics',
      sessionType: 'Pomodoro',
      estimatedFocusScore: 69,
      estimatedDistractions: 3,
      radarPresencePct: 71,
      cameraUsed: false,
      source: 'simulated',
      notes: 'Stopped early due to afternoon study group message.',
    },
    {
      startTime: '13:45',
      endTime: '14:10',
      durationMinutes: 25,
      plannedMinutes: 25,
      status: 'completed',
      subject: 'Physics',
      sessionType: 'Pomodoro',
      estimatedFocusScore: 82,
      estimatedDistractions: 1,
      radarPresencePct: 93,
      cameraUsed: true,
      source: 'simulated',
      notes: 'Completed Gauss law practice problems.',
    },
    {
      startTime: '15:00',
      endTime: '15:25',
      durationMinutes: 25,
      plannedMinutes: 25,
      status: 'completed',
      subject: 'Linear Algebra',
      sessionType: 'Review',
      estimatedFocusScore: 84,
      estimatedDistractions: 1,
      radarPresencePct: 91,
      cameraUsed: false,
      source: 'simulated',
      notes: 'Reviewed orthogonality definitions and lecture summary.',
    },
  ];

  for (const sample of todaySamples) {
    sessions.push({
      id: `sim-${seq++}`,
      date: todayKey,
      ...sample,
    });
  }

  return sessions.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.startTime.localeCompare(a.startTime);
  });
}

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  profile: {
    name: 'Maya Chen',
    email: 'maya.chen@university.edu',
    program: 'Electrical & Computer Engineering',
    academicGoal: 'Build consistent 3.5-hour daily study blocks before finals.',
    useCustomAvatar: true,
  },
  goals: {
    dailyMinutes: 210,
    weeklyHours: 21,
    dailyPomodoros: 6,
    preferredDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },
  timer: {
    focusMinutes: 25,
    shortBreakMinutes: 5,
    longBreakMinutes: 15,
    longBreakInterval: 4,
    autoStartBreaks: true,
    soundAlerts: true,
  },
  notifications: {
    sessionComplete: true,
    breakReminder: true,
    dailyGoalMilestone: true,
    eveningRecap: false,
  },
  privacy: {
    cameraAnalysisEnabled: false,
    radarPresenceEnabled: true,
    localOnlyProcessingConfirmed: true,
    shareAnonymousPatterns: false,
  },
};

export const DEFAULT_DEVICE_STATE: DeviceState = {
  deviceName: 'BeyondTime Desk Clock',
  serialCode: 'BT-RPI5-DEMO-01',
  hardwareModel: 'Raspberry Pi 5 (4GB) + Arduino 5V Power Board',
  firmwareVersion: 'Demo Prototype v1.0 (Simulated)',
  connectionState: 'disconnected',
  lastSyncedAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
  radarState: 'away',
  radarDistanceCm: 0,
  cameraShutterOpen: false,
  cameraAnalysisActive: false,
  cpuTempC: 46.5,
  ramUsedMb: 1180,
  ramTotalMb: 4096,
  storageUsedGb: 8.4,
  storageTotalGb: 32,
  uptimeHours: 14.5,
  brightnessPct: 72,
  autoDimEnabled: true,
  autoDimStart: '22:00',
  chimeEnabled: true,
  chimeVolumePct: 55,
  radarSensitivity: 6,
  ledRingBrightnessPct: 60,
  localApiEndpoint: 'https://api.example.invalid/beyondtime/v1/sessions',
};
