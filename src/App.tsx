import {useCallback, useEffect, useState} from 'react';
import {
  ActiveTimerState,
  AppSettings,
  DeviceState,
  PageId,
  StudySession,
} from './types';
import {
  addMinutesToTime,
  DEFAULT_DEVICE_STATE,
  DEFAULT_SETTINGS,
  generateSeedSessions,
  SUBJECTS,
  toLocalDateKey,
} from './data/seedData';
import {
  clearAllLocalData,
  loadDeviceState,
  loadSessions,
  loadSettings,
  saveDeviceState,
  saveSessions,
  saveSettings,
} from './utils/storage';
import {AppShell} from './components/AppShell';
import {TimerModal} from './components/TimerModal';
import {SessionDetailDrawer} from './components/SessionDetailDrawer';
import {LandingPage} from './pages/LandingPage';
import {DashboardPage} from './pages/DashboardPage';
import {SessionHistoryPage} from './pages/SessionHistoryPage';
import {InsightsPage} from './pages/InsightsPage';
import {DevicePage} from './pages/DevicePage';
import {SettingsPage} from './pages/SettingsPage';

function getInitialPage(): PageId {
  const hash = window.location.hash.replace('#', '');
  const valid: PageId[] = [
    'landing',
    'dashboard',
    'history',
    'insights',
    'device',
    'settings',
  ];
  return valid.includes(hash as PageId) ? (hash as PageId) : 'landing';
}

export function App() {
  const [page, setPage] = useState<PageId>(getInitialPage);
  const [sessions, setSessions] = useState<StudySession[]>(loadSessions);
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [device, setDevice] = useState<DeviceState>(loadDeviceState);
  const [selectedSession, setSelectedSession] = useState<StudySession | null>(null);

  const [timer, setTimer] = useState<ActiveTimerState>(() => ({
    isOpen: false,
    isRunning: false,
    mode: 'focus',
    subject: SUBJECTS[0],
    totalSeconds: settings.timer.focusMinutes * 60,
    remainingSeconds: settings.timer.focusMinutes * 60,
    startedAtIso: null,
    completedFocusCount: 0,
  }));

  const [prefersDark, setPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : true
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDark =
    settings.theme === 'dark' || (settings.theme === 'system' && prefersDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    saveSessions(sessions);
  }, [sessions]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveDeviceState(device);
  }, [device]);

  useEffect(() => {
    const onHash = () => setPage(getInitialPage());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((next: PageId) => {
    setPage(next);
    window.location.hash = next === 'landing' ? '' : next;
    window.scrollTo({top: 0, behavior: 'smooth'});
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: isDark ? 'light' : 'dark',
    }));
  }, [isDark]);

  const logCompletedTimer = useCallback(
    (currentTimer: ActiveTimerState, status: 'completed' | 'interrupted') => {
      const now = new Date();
      const elapsedSec = Math.max(
        60,
        currentTimer.totalSeconds - currentTimer.remainingSeconds
      );
      const durationMinutes =
        status === 'completed'
          ? Math.max(1, Math.round(currentTimer.totalSeconds / 60))
          : Math.max(1, Math.round(elapsedSec / 60));
      const plannedMinutes = Math.max(1, Math.round(currentTimer.totalSeconds / 60));
      const startObj = currentTimer.startedAtIso
        ? new Date(currentTimer.startedAtIso)
        : new Date(now.getTime() - durationMinutes * 60 * 1000);
      const startHHMM = `${String(startObj.getHours()).padStart(2, '0')}:${String(
        startObj.getMinutes()
      ).padStart(2, '0')}`;

      const isBreak = currentTimer.mode !== 'focus';
      const newSession: StudySession = {
        id: `timer-${Date.now()}`,
        date: toLocalDateKey(now),
        startTime: startHHMM,
        endTime: addMinutesToTime(startHHMM, durationMinutes),
        durationMinutes,
        plannedMinutes,
        status: isBreak ? 'break' : status,
        subject: isBreak ? 'Break' : currentTimer.subject,
        sessionType: isBreak ? 'Break' : plannedMinutes >= 45 ? 'Deep Work' : 'Pomodoro',
        estimatedFocusScore: isBreak ? null : status === 'completed' ? 88 : 67,
        estimatedDistractions: isBreak ? 0 : status === 'completed' ? 1 : 2,
        radarPresencePct: isBreak ? 20 : 94,
        cameraUsed: isBreak ? false : settings.privacy.cameraAnalysisEnabled,
        source: 'timer',
        notes: isBreak
          ? 'Completed break using the website demo timer.'
          : status === 'completed'
          ? 'Completed focus block using the website demo timer.'
          : 'Paused and logged early using the website demo timer.',
      };

      setSessions((prev) => [newSession, ...prev]);
    },
    [settings.privacy.cameraAnalysisEnabled]
  );

  // Countdown tick — automatically cycles break/focus when hitting 00:00
  useEffect(() => {
    if (!timer.isRunning) return;
    const id = window.setInterval(() => {
      setTimer((prev) => {
        if (!prev.isRunning) return prev;
        if (prev.remainingSeconds <= 1) {
          logCompletedTimer({...prev, remainingSeconds: 0}, 'completed');
          const nextCount =
            prev.mode === 'focus' ? prev.completedFocusCount + 1 : prev.completedFocusCount;
          const isLongBreakNext =
            prev.mode === 'focus' &&
            nextCount % settings.timer.longBreakInterval === 0;
          const nextMode: ActiveTimerState['mode'] =
            prev.mode === 'focus'
              ? isLongBreakNext
                ? 'longBreak'
                : 'shortBreak'
              : 'focus';
          const nextSec =
            (nextMode === 'focus'
              ? settings.timer.focusMinutes
              : nextMode === 'shortBreak'
              ? settings.timer.shortBreakMinutes
              : settings.timer.longBreakMinutes) * 60;
          return {
            ...prev,
            mode: nextMode,
            isRunning: false,
            totalSeconds: nextSec,
            remainingSeconds: nextSec,
            startedAtIso: null,
            completedFocusCount: nextCount,
          };
        }
        return {...prev, remainingSeconds: prev.remainingSeconds - 1};
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer.isRunning, logCompletedTimer, settings.timer]);

  const handleTimerModeChange = (mode: ActiveTimerState['mode']) => {
    const mins =
      mode === 'focus'
        ? settings.timer.focusMinutes
        : mode === 'shortBreak'
        ? settings.timer.shortBreakMinutes
        : settings.timer.longBreakMinutes;
    setTimer((prev) => ({
      ...prev,
      mode,
      isRunning: false,
      totalSeconds: mins * 60,
      remainingSeconds: mins * 60,
      startedAtIso: null,
    }));
  };

  const handleTimerStartPause = () => {
    setTimer((prev) => ({
      ...prev,
      isRunning: !prev.isRunning,
      startedAtIso: prev.startedAtIso ?? new Date().toISOString(),
    }));
  };

  const handleTimerReset = () => {
    setTimer((prev) => ({
      ...prev,
      isRunning: false,
      remainingSeconds: prev.totalSeconds,
      startedAtIso: null,
    }));
  };

  const handleTimerFinishAndLog = (status: 'completed' | 'interrupted') => {
    logCompletedTimer(timer, status);
    const nextCount =
      timer.mode === 'focus' && status === 'completed'
        ? timer.completedFocusCount + 1
        : timer.completedFocusCount;
    const mins = settings.timer.focusMinutes;
    setTimer((prev) => ({
      ...prev,
      isOpen: false,
      isRunning: false,
      mode: 'focus',
      totalSeconds: mins * 60,
      remainingSeconds: mins * 60,
      startedAtIso: null,
      completedFocusCount: nextCount,
    }));
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    setSessions((prev) => prev.map((s) => (s.id === id ? {...s, notes} : s)));
    setSelectedSession((prev) => (prev && prev.id === id ? {...prev, notes} : prev));
  };

  const handleDeleteSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
  };

  const handleResetDemoData = () => {
    clearAllLocalData();
    const freshSessions = generateSeedSessions();
    setSessions(freshSessions);
    setSettings(DEFAULT_SETTINGS);
    setDevice(DEFAULT_DEVICE_STATE);
    setSelectedSession(null);
  };

  const activeContent = (() => {
    if (page === 'history') {
      return (
        <SessionHistoryPage
          sessions={sessions}
          onSelectSession={setSelectedSession}
          onAddSession={(s) => setSessions((prev) => [s, ...prev])}
        />
      );
    }
    if (page === 'insights') {
      return <InsightsPage sessions={sessions} settings={settings} isDark={isDark} />;
    }
    if (page === 'device') {
      return (
        <DevicePage
          device={device}
          settings={settings}
          sessions={sessions}
          activeTimer={timer}
          onUpdateDevice={(patch) => setDevice((prev) => ({...prev, ...patch}))}
          onOpenTimer={() => setTimer((prev) => ({...prev, isOpen: true}))}
        />
      );
    }
    if (page === 'settings') {
      return (
        <SettingsPage
          settings={settings}
          sessions={sessions}
          onUpdateSettings={setSettings}
          onResetDemoData={handleResetDemoData}
        />
      );
    }
    return (
      <DashboardPage
        sessions={sessions}
        settings={settings}
        device={device}
        isDark={isDark}
        onUpdateDailyGoal={(dailyMinutes) =>
          setSettings((prev) => ({...prev, goals: {...prev.goals, dailyMinutes}}))
        }
        onNavigate={navigate}
        onSelectSession={setSelectedSession}
        onOpenTimer={() => setTimer((prev) => ({...prev, isOpen: true}))}
      />
    );
  })();

  return (
    <>
      {page === 'landing' ? (
        <LandingPage
          onNavigate={navigate}
          isDark={isDark}
          onToggleTheme={toggleTheme}
        />
      ) : (
        <AppShell
          activePage={page}
          onNavigate={navigate}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          settings={settings}
          device={device}
          activeTimer={timer}
          onOpenTimer={() => setTimer((prev) => ({...prev, isOpen: true}))}
        >
          {activeContent}
        </AppShell>
      )}

      <TimerModal
        timer={timer}
        preferences={settings.timer}
        onClose={() => setTimer((prev) => ({...prev, isOpen: false}))}
        onStartPause={handleTimerStartPause}
        onReset={handleTimerReset}
        onChangeMode={handleTimerModeChange}
        onChangeSubject={(subject) => setTimer((prev) => ({...prev, subject}))}
        onFinishAndLog={handleTimerFinishAndLog}
      />

      <SessionDetailDrawer
        session={selectedSession}
        onClose={() => setSelectedSession(null)}
        onUpdateNotes={handleUpdateNotes}
        onDelete={handleDeleteSession}
      />
    </>
  );
}

export default App;
