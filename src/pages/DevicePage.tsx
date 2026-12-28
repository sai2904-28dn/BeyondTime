import {useMemo, useState} from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  Clock,
  Code2,
  Copy,
  Cpu,
  HardDrive,
  Info,
  Play,
  Radar,
  RefreshCw,
  Thermometer,
  Wifi,
  WifiOff,
} from 'lucide-react';
import {
  ActiveTimerState,
  AppSettings,
  DeviceConnectionState,
  DeviceState,
  StudySession,
} from '../types';
import {ASSETS} from '../data/assets';
import {SafeImage} from '../components/SafeImage';
import {formatRelativeSync} from '../utils/analytics';
import {
  buildSampleApiPayload,
  getDataSourceStatus,
  PIPELINE_STEPS,
  SUPABASE_TABLE_SQL,
  validateDeviceSessionPayload,
} from '../services/dataService';

interface DevicePageProps {
  device: DeviceState;
  settings: AppSettings;
  sessions: StudySession[];
  activeTimer: ActiveTimerState;
  onUpdateDevice: (patch: Partial<DeviceState>) => void;
  onOpenTimer: () => void;
}

const CONNECTION_STATES: Array<{
  id: DeviceConnectionState;
  label: string;
  description: string;
  color: string;
  dot: string;
}> = [
  {
    id: 'connected',
    label: 'Connected',
    description: 'Simulated online state showing active heartbeat telemetry.',
    color: 'text-[var(--bt-success)]',
    dot: 'bg-[#66D6A5]',
  },
  {
    id: 'disconnected',
    label: 'Disconnected',
    description: 'Default honest state — no physical Raspberry Pi API is connected yet.',
    color: 'text-[var(--bt-muted)]',
    dot: 'bg-[#9AAAC0]',
  },
  {
    id: 'synchronizing',
    label: 'Synchronizing',
    description: 'Simulated state while uploading completed session metadata JSON.',
    color: 'text-[var(--bt-accent)]',
    dot: 'bg-[#56C8F5]',
  },
  {
    id: 'error',
    label: 'Connection error',
    description: 'Simulated error state for testing UI feedback when the Pi drops offline.',
    color: 'text-[var(--bt-coral)]',
    dot: 'bg-[#FF9B83]',
  },
];

const HARDWARE_ITEMS = [
  {
    name: 'Raspberry Pi 5 (4GB RAM)',
    detail: 'Main computer handling the timer engine, data collection, API sync, and optional local AI estimation.',
  },
  {
    name: 'Raspberry Pi Active Cooler',
    detail: 'Maintains stable thermals inside the compact enclosure during extended study sessions.',
  },
  {
    name: '32GB microSD Card',
    detail: 'Local storage for the OS, touchscreen application, and offline session cache.',
  },
  {
    name: 'Arduino Board',
    detail: 'Currently provides regulated 5V power to the radar sensor; expandable for future accessories.',
  },
  {
    name: '5-Inch Touchscreen',
    detail: 'Primary clock interface for starting/pausing Pomodoro blocks and viewing desk status.',
  },
  {
    name: 'LD2410C Radar Sensor',
    detail: 'Millimeter-wave sensor detecting human presence and movement only—never phone usage or apps.',
  },
  {
    name: 'Optional Camera Module',
    detail: 'Opt-in behavioral study signal processing directly on the Pi. Raw footage is never uploaded.',
  },
  {
    name: 'Custom 3D-Printed Enclosure',
    detail: 'Matte desk-friendly housing designed with vents for airflow and clean angled viewing.',
  },
];

const TROUBLESHOOTING = [
  {
    q: 'Why does the device say Disconnected by default?',
    a: 'No physical Raspberry Pi backend URL or Supabase credentials are configured in this browser demo. Use the preview buttons above to inspect all four connection states cleanly.',
  },
  {
    q: 'How do I connect my real Raspberry Pi later?',
    a: 'Deploy a secure HTTPS endpoint (or Supabase Edge Function), authenticate the device with a secret stored only on the server/Pi, and have the Pi POST session JSON matching the contract shown below.',
  },
  {
    q: 'What does the LD2410C radar actually send?',
    a: 'It only reports presence (present / moving / away) and distance in centimeters. It cannot identify who is sitting there, read screens, or detect phone notifications.',
  },
  {
    q: 'Does the camera record video or prove concentration?',
    a: 'No. Camera analysis is optional and turned off by default. When enabled in a real build, frames stay local on the Raspberry Pi and only numerical proxy estimates are exported.',
  },
];

export function DevicePage({
  device,
  settings,
  sessions,
  activeTimer,
  onUpdateDevice,
  onOpenTimer,
}: DevicePageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showSql, setShowSql] = useState(false);
  const [copiedPayload, setCopiedPayload] = useState(false);

  const dataStatus = getDataSourceStatus();
  const samplePayload = useMemo(
    () => buildSampleApiPayload(sessions, device.serialCode),
    [sessions, device.serialCode]
  );
  const validation = useMemo(
    () => validateDeviceSessionPayload(samplePayload),
    [samplePayload]
  );

  const activeStatusMeta =
    CONNECTION_STATES.find((s) => s.id === device.connectionState) ??
    CONNECTION_STATES[1];

  const handleSimulatedSync = () => {
    onUpdateDevice({
      connectionState: 'synchronizing',
    });
    window.setTimeout(() => {
      onUpdateDevice({
        connectionState: 'connected',
        lastSyncedAt: new Date().toISOString(),
        radarState: 'present',
        radarDistanceCm: 62,
      });
    }, 850);
  };

  const handleCopyContract = async () => {
    try {
      await navigator.clipboard.writeText(
        showSql ? SUPABASE_TABLE_SQL : JSON.stringify(samplePayload, null, 2)
      );
      setCopiedPayload(true);
      setTimeout(() => setCopiedPayload(false), 1800);
    } catch {
      // Ignore clipboard restriction
    }
  };

  return (
    <div className="space-y-6">
      {/* Header + honest demo notice */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium text-[var(--bt-accent)]">
            Demonstration Device Panel
          </p>
          <h2 className="text-[26px] font-semibold tracking-[-0.025em] text-[var(--bt-text)] mt-0.5">
            Device Management
          </h2>
          <p className="text-[13px] text-[var(--bt-muted)] mt-1">
            Monitor hardware readiness, preview connection states, and inspect the Raspberry Pi sync schema.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSimulatedSync}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium bt-btn-secondary self-start md:self-auto"
        >
          <RefreshCw
            className={`w-4 h-4 ${
              device.connectionState === 'synchronizing' ? 'animate-spin text-[var(--bt-accent)]' : ''
            }`}
          />
          <span>Simulate Sync Check</span>
        </button>
      </div>

      {/* Explicit Demo Banner */}
      <div className="p-4 rounded-2xl bt-ai-surface flex items-start gap-3 text-[13px]">
        <Info className="w-5 h-5 text-[var(--bt-accent)] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-semibold text-[var(--bt-text)]">
            No real hardware is connected to this browser
          </p>
          <p className="text-[var(--bt-muted)] leading-relaxed">
            {dataStatus.note} Hardware remote-control toggles are intentionally marked as
            unavailable until a secure Raspberry Pi API endpoint is configured.
          </p>
        </div>
      </div>

      {/* Device Identity & Connection Status Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-6 rounded-2xl bt-surface space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#56C8F5]/14 text-[var(--bt-accent)] flex items-center justify-center shrink-0">
                {device.connectionState === 'disconnected' ||
                device.connectionState === 'error' ? (
                  <WifiOff className="w-5 h-5" />
                ) : (
                  <Wifi className="w-5 h-5" />
                )}
              </div>
              <div>
                <h3 className="text-[18px] font-semibold text-[var(--bt-text)]">
                  {device.deviceName}
                </h3>
                <p className="text-[12px] text-[var(--bt-muted)]">
                  {device.hardwareModel}
                </p>
                <p className="font-mono text-[11px] text-[var(--bt-muted)] mt-1">
                  ID: {device.serialCode} · {device.firmwareVersion}
                </p>
              </div>
            </div>

            <div className="text-right">
              <span
                className={`inline-flex items-center gap-2 text-[13px] font-semibold ${activeStatusMeta.color}`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${activeStatusMeta.dot}`} />
                {activeStatusMeta.label}
              </span>
              <p className="font-mono text-[11px] text-[var(--bt-muted)] mt-1 tabular-nums">
                Last sync: {formatRelativeSync(device.lastSyncedAt)}
              </p>
            </div>
          </div>

          {/* 4-State Preview Switcher */}
          <div className="pt-4 border-t border-[var(--bt-border)] space-y-2.5">
            <p className="text-[12px] font-medium text-[var(--bt-muted)]">
              Preview Raspberry Pi connection state (demo simulation):
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CONNECTION_STATES.map((st) => {
                const selected = device.connectionState === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() =>
                      onUpdateDevice({
                        connectionState: st.id,
                        radarState: st.id === 'connected' ? 'present' : 'away',
                        radarDistanceCm: st.id === 'connected' ? 64 : 0,
                      })
                    }
                    className={`px-3 py-2 rounded-xl text-[12px] font-medium border text-left transition-all ${
                      selected
                        ? 'border-[var(--bt-border-strong)] bg-[#56C8F5]/14 text-[var(--bt-text)]'
                        : 'border-[var(--bt-border)] bg-[var(--bt-bg-secondary)]/60 text-[var(--bt-muted)] hover:text-[var(--bt-text)]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                      {st.label}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-[12px] text-[var(--bt-muted)]">
              {activeStatusMeta.description}
            </p>
          </div>

          {/* Live Sensor & Resource Readouts (Simulated) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[var(--bt-border)]">
            <div className="p-3.5 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)]">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--bt-muted)]">
                <Radar className="w-3.5 h-3.5 text-[var(--bt-teal)]" />
                <span>Radar</span>
              </div>
              <p className="text-[14px] font-semibold text-[var(--bt-text)] capitalize mt-1">
                {device.radarState}
              </p>
              <p className="font-mono text-[11px] text-[var(--bt-muted)] tabular-nums">
                {device.radarDistanceCm > 0 ? `${device.radarDistanceCm} cm` : 'Idle'}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)]">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--bt-muted)]">
                <Camera className="w-3.5 h-3.5 text-[var(--bt-accent)]" />
                <span>Camera Mode</span>
              </div>
              <p className="text-[14px] font-semibold text-[var(--bt-text)] mt-1">
                {settings.privacy.cameraAnalysisEnabled ? 'Optional On' : 'Off'}
              </p>
              <p className="text-[11px] text-[var(--bt-muted)]">Local only</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)]">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--bt-muted)]">
                <Thermometer className="w-3.5 h-3.5 text-[var(--bt-coral)]" />
                <span>Pi Temp (Est.)</span>
              </div>
              <p className="font-mono text-[14px] font-semibold text-[var(--bt-text)] tabular-nums mt-1">
                {device.cpuTempC}°C
              </p>
              <p className="text-[11px] text-[var(--bt-muted)]">Active cooler</p>
            </div>

            <div className="p-3.5 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)]">
              <div className="flex items-center gap-1.5 text-[11px] text-[var(--bt-muted)]">
                <HardDrive className="w-3.5 h-3.5 text-[var(--bt-success)]" />
                <span>microSD (Est.)</span>
              </div>
              <p className="font-mono text-[14px] font-semibold text-[var(--bt-text)] tabular-nums mt-1">
                {device.storageUsedGb} / {device.storageTotalGb} GB
              </p>
              <p className="text-[11px] text-[var(--bt-muted)]">RAM 4GB total</p>
            </div>
          </div>
        </div>

        {/* Website Timer Status + Disabled Hardware Controls Note */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div className="p-6 rounded-2xl bt-surface space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
                Current Timer Status
              </h3>
              <Clock className="w-4 h-4 text-[var(--bt-accent)]" />
            </div>
            <p className="text-[13px] text-[var(--bt-muted)] leading-relaxed">
              {activeTimer.isRunning
                ? `Website demonstration timer is currently running (${activeTimer.subject}).`
                : 'No active timer running. Use the browser demonstration timer below to test session logging.'}
            </p>
            <button
              type="button"
              onClick={onOpenTimer}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-[13px] font-semibold bt-btn-primary"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{activeTimer.isRunning ? 'Open Running Demo Timer' : 'Launch Demo Timer'}</span>
            </button>
          </div>

          <div className="p-6 rounded-2xl bt-surface space-y-3 flex-1">
            <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
              Hardware Controls (Locked in Demo)
            </h3>
            <p className="text-[12px] text-[var(--bt-muted)] leading-relaxed">
              Direct controls for screen brightness, radar sensitivity, and chime volume will activate once your Raspberry Pi API is paired.
            </p>
            <div className="space-y-3 pt-2 opacity-60">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[var(--bt-muted)]">5&quot; Display Brightness</span>
                <span className="font-mono text-[var(--bt-text)] tabular-nums">
                  {device.brightnessPct}% (Unavailable)
                </span>
              </div>
              <div className="h-2 rounded-full bg-[var(--bt-bg-secondary)]">
                <div
                  className="h-full rounded-full bg-[var(--bt-muted)]/40"
                  style={{width: `${device.brightnessPct}%`}}
                />
              </div>
              <div className="flex items-center justify-between text-[12px] pt-1">
                <span className="text-[var(--bt-muted)]">LD2410C Sensitivity</span>
                <span className="font-mono text-[var(--bt-text)] tabular-nums">
                  Level {device.radarSensitivity}/10 (Unavailable)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hardware Overview Panel */}
      <div className="p-6 rounded-2xl bt-surface">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-[var(--bt-accent)]">
              <Cpu className="w-4 h-4" />
              <span>Hardware Overview</span>
            </div>
            <h3 className="text-[20px] font-semibold text-[var(--bt-text)]">
              Prototype Bill of Materials &amp; Roles
            </h3>
            <div className="rounded-2xl overflow-hidden border border-[var(--bt-border)] bg-[#0B1220]">
              <SafeImage
                src={ASSETS.navyInternals}
                alt="BeyondTime hardware teardown showing Raspberry Pi 5 with active cooler, Arduino board, LD2410C radar, 32GB microSD card, touchscreen, camera, and 3D-printed enclosure"
                fallbackLabel="Hardware Teardown"
                className="w-full aspect-[4/3] object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {HARDWARE_ITEMS.map((item) => (
              <div
                key={item.name}
                className="p-4 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)]"
              >
                <h4 className="text-[13px] font-semibold text-[var(--bt-text)]">
                  {item.name}
                </h4>
                <p className="text-[12px] leading-relaxed text-[var(--bt-muted)] mt-1">
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data Flow & API Contract Viewer */}
      <div className="p-6 rounded-2xl bt-surface space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-[12px] font-semibold text-[var(--bt-teal)]">
              <Code2 className="w-4 h-4" />
              <span>Planned Integration Architecture</span>
            </div>
            <h3 className="text-[18px] font-semibold text-[var(--bt-text)] mt-1">
              Raspberry Pi → Secure API → Supabase Contract
            </h3>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex items-center p-1 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)]">
              <button
                type="button"
                onClick={() => setShowSql(false)}
                className={`px-3 py-1 rounded-lg text-[12px] font-medium ${
                  !showSql
                    ? 'bg-white text-[var(--bt-text)] dark:bg-[#56C8F5]/20 dark:text-[#56C8F5]'
                    : 'text-[var(--bt-muted)]'
                }`}
              >
                JSON Payload
              </button>
              <button
                type="button"
                onClick={() => setShowSql(true)}
                className={`px-3 py-1 rounded-lg text-[12px] font-medium ${
                  showSql
                    ? 'bg-white text-[var(--bt-text)] dark:bg-[#56C8F5]/20 dark:text-[#56C8F5]'
                    : 'text-[var(--bt-muted)]'
                }`}
              >
                Supabase SQL
              </button>
            </div>
            <button
              type="button"
              onClick={handleCopyContract}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] font-medium bt-btn-secondary"
            >
              {copiedPayload ? (
                <Check className="w-3.5 h-3.5 text-[var(--bt-success)]" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copiedPayload ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {PIPELINE_STEPS.map((step) => (
            <div
              key={step.id}
              className="p-3.5 rounded-xl bg-[var(--bt-bg-secondary)] border border-[var(--bt-border)]"
            >
              <p className="text-[12px] font-semibold text-[var(--bt-text)]">
                {step.source} → {step.target}
              </p>
              <p className="text-[11px] text-[var(--bt-muted)] mt-1">{step.output}</p>
            </div>
          ))}
        </div>

        <div className="rounded-xl bg-[#0B1220] border border-[var(--bt-border)] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 text-[11px] font-mono text-[#9AAAC0]">
            <span>
              {showSql ? 'study_sessions table schema' : 'Example POST body (validated)'}
            </span>
            <span className={validation.valid ? 'text-[#66D6A5]' : 'text-[#FF9B83]'}>
              {validation.valid ? 'Schema valid' : `${validation.errors.length} error(s)`}
            </span>
          </div>
          <pre className="p-4 text-[12px] font-mono text-[#E6EEF8] overflow-x-auto leading-relaxed">
            {showSql ? SUPABASE_TABLE_SQL : JSON.stringify(samplePayload, null, 2)}
          </pre>
        </div>
      </div>

      {/* Troubleshooting Accordion */}
      <div className="p-6 rounded-2xl bt-surface space-y-3">
        <h3 className="text-[16px] font-semibold text-[var(--bt-text)]">
          Troubleshooting &amp; Setup FAQ
        </h3>
        <div className="divide-y divide-[var(--bt-border)]">
          {TROUBLESHOOTING.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="py-3">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left text-[14px] font-medium text-[var(--bt-text)]"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[var(--bt-muted)] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--bt-muted)] pr-6">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
