import {useState} from 'react';
import {
  ArrowRight,
  BarChart3,
  Camera,
  Check,
  Clock,
  Cpu,
  History,
  Menu,
  Moon,
  Radar,
  ShieldCheck,
  Sparkles,
  Sun,
  Target,
  X,
} from 'lucide-react';
import {PageId} from '../types';
import {ASSETS} from '../data/assets';
import {BrandMark} from '../components/BrandMark';
import {SafeImage} from '../components/SafeImage';

interface LandingPageProps {
  onNavigate: (page: PageId) => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const PROBLEMS = [
  {
    title: 'Phone distractions break deep work',
    detail: 'Using a phone as your study timer invites notifications right when momentum builds.',
  },
  {
    title: 'Hours studied feel invisible',
    detail: 'Without session history, it is hard to see when you actually focus versus when you stall.',
  },
  {
    title: 'Inconsistent routines drain energy',
    detail: 'Skipping structured breaks leads to marathon sessions that end early and feel exhausting.',
  },
  {
    title: 'Surveillance apps erode trust',
    detail: 'Cloud-recorded study webcams ask students to trade privacy for simple accountability.',
  },
];

const SOLUTIONS = [
  'Dedicated 5-inch desk clock keeps timers off your phone.',
  'Structured Pomodoro pacing with short and long breaks.',
  'Optional on-device camera signals processed locally on the Raspberry Pi.',
  'LD2410C millimeter-wave radar senses desk presence and movement only.',
  'Clear analytics dashboard showing streaks, goals, and study patterns.',
];

const FEATURES = [
  {
    icon: Clock,
    title: 'Distraction-Free Timer',
    description:
      'Start 25/5/15 Pomodoro blocks on the 5-inch touchscreen—or try the matching website demo timer right in your browser.',
  },
  {
    icon: BarChart3,
    title: 'Unified Study Analytics',
    description:
      'Track daily goals, weekly hours, completion rates, streaks, and peak focus windows in one clean view.',
  },
  {
    icon: Radar,
    title: 'Presence-Aware Radar',
    description:
      'LD2410C millimeter-wave radar logs human presence and movement at the desk without cameras or phone monitoring.',
  },
  {
    icon: Camera,
    title: 'Optional Local Camera',
    description:
      'Keep the camera completely off, or enable optional behavioral estimates where raw video frames never leave the Pi.',
  },
  {
    icon: Sparkles,
    title: 'Transparent Insights',
    description:
      'Review clear, rule-based pattern findings and pacing recommendations with plain-language explanations of how each is calculated.',
  },
  {
    icon: History,
    title: 'Searchable Session History',
    description:
      'Inspect every session in table, card, or monthly calendar view with subject filtering, notes, and CSV export.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Sit down & start a block',
    description:
      'Choose a focus duration on the BeyondTime touchscreen clock while your phone stays out of reach.',
  },
  {
    step: '02',
    title: 'Presence sensed passively',
    description:
      'The LD2410C radar checks only for human presence and movement at your desk—never app or phone activity.',
  },
  {
    step: '03',
    title: 'Optional local AI signal',
    description:
      'If switched on, the Raspberry Pi 5 estimates behavioral study cues locally without uploading raw video.',
  },
  {
    step: '04',
    title: 'Secure sync pipeline',
    description:
      'Finished session metadata is structured as JSON for a secure API into Supabase (currently simulated locally in demo mode).',
  },
  {
    step: '05',
    title: 'Review & refine habits',
    description:
      'Open the dashboard to compare streaks, completion rates, peak hours, and weekly consistency.',
  },
];

const HARDWARE_SPECS = [
  {
    name: 'Raspberry Pi 5 (4GB RAM)',
    role: 'Main computer running the timer, local data collection, dashboard sync contract, and optional on-device AI processing.',
  },
  {
    name: 'Raspberry Pi Active Cooler',
    role: 'Low-profile fan and heatsink keeping the Pi 5 cool and quiet during multi-hour study sessions.',
  },
  {
    name: '32GB microSD Card',
    role: 'Stores the operating system, clock interface, and local session cache inside the enclosure.',
  },
  {
    name: 'Arduino Board',
    role: 'Currently supplies stable 5V power to the radar sensor, leaving expansion headroom for future hardware features.',
  },
  {
    name: '5-Inch Touchscreen',
    role: 'Primary physical clock interface displaying the countdown ring, break prompts, and quick controls.',
  },
  {
    name: 'LD2410C Millimeter-Wave Radar',
    role: 'Detects human presence and subtle movement only—does not identify people, phones, or screen activity.',
  },
  {
    name: 'Optional Camera Module',
    role: 'Supports opt-in behavioral study signal estimation processed locally on the Raspberry Pi.',
  },
  {
    name: 'Custom 3D-Printed Enclosure',
    role: 'Compact matte desk housing engineered around airflow, angled touchscreen ergonomics, and clean cable routing.',
  },
];

export function LandingPage({
  onNavigate,
  isDark,
  onToggleTheme,
}: LandingPageProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    if (id === 'home') {
      window.scrollTo({top: 0, behavior: 'smooth'});
      return;
    }
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({behavior: 'smooth', block: 'start'});
  };

  return (
    <div className="min-h-screen bg-[var(--bt-bg)] text-[var(--bt-text)]">
      {/* Navigation */}
      <header className="sticky top-0 z-40 h-16 border-b border-[var(--bt-border)] bg-[var(--bt-bg)]/88 backdrop-blur-md">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => scrollTo('home')}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--bt-accent)] rounded-md"
          >
            <BrandMark showIcon />
          </button>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            <button
              type="button"
              onClick={() => scrollTo('home')}
              className="text-[13px] font-medium text-[var(--bt-muted)] hover:text-[var(--bt-text)] transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => scrollTo('features')}
              className="text-[13px] font-medium text-[var(--bt-muted)] hover:text-[var(--bt-text)] transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollTo('how-it-works')}
              className="text-[13px] font-medium text-[var(--bt-muted)] hover:text-[var(--bt-text)] transition-colors whitespace-nowrap shrink-0"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollTo('privacy')}
              className="text-[13px] font-medium text-[var(--bt-muted)] hover:text-[var(--bt-text)] transition-colors whitespace-nowrap shrink-0"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="text-[13px] font-medium text-[var(--bt-muted)] hover:text-[var(--bt-text)] transition-colors whitespace-nowrap shrink-0"
            >
              Dashboard
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-lg bt-btn-secondary"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#8CE4E8]" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-semibold bt-btn-primary whitespace-nowrap shrink-0"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-2 rounded-lg bt-btn-secondary"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-b border-[var(--bt-border)] bg-[var(--bt-bg-secondary)] px-4 py-4 space-y-2">
            {[
              {label: 'Home', id: 'home'},
              {label: 'Features', id: 'features'},
              {label: 'How It Works', id: 'how-it-works'},
              {label: 'Hardware', id: 'hardware'},
              {label: 'Privacy', id: 'privacy'},
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollTo(item.id)}
                className="block w-full text-left px-3 py-2 rounded-lg text-[14px] font-medium text-[var(--bt-text)] hover:bg-white/5"
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('dashboard');
              }}
              className="w-full mt-2 px-4 py-2.5 rounded-lg text-[14px] font-semibold bt-btn-primary"
            >
              Get Started — Open Dashboard
            </button>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden bt-glow-accent">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[var(--bt-accent)]">
                AI-Powered Productivity Clock
              </p>
              <h1 className="text-[40px] sm:text-[52px] lg:text-[56px] font-semibold tracking-[-0.035em] leading-[1.06] text-balance">
                Make Every Minute Count.
              </h1>
              <p className="text-[16px] sm:text-[17px] leading-[1.65] text-[var(--bt-muted)] max-w-xl">
                BeyondTime combines a dedicated 5-inch desk clock, Pomodoro timer,
                millimeter-wave presence radar, and optional local AI signals with a
                student analytics dashboard designed to build lasting study habits.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-[14px] font-semibold bt-btn-primary whitespace-nowrap"
                >
                  <span>Explore Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTo('how-it-works')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-[14px] font-medium bt-btn-secondary whitespace-nowrap"
                >
                  <span>Discover How It Works</span>
                </button>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] text-[var(--bt-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[var(--bt-success)]" />
                  Privacy-first local processing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Cpu className="w-4 h-4 text-[var(--bt-accent)]" />
                  Raspberry Pi 5 prototype
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-[var(--bt-coral)]" />
                  Interactive demo dashboard
                </span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative rounded-2xl overflow-hidden border border-[var(--bt-border)] bg-[#0B1220] shadow-2xl">
                <SafeImage
                  src={ASSETS.navyHero}
                  alt="BeyondTime physical productivity desk clock with glowing ice-blue Pomodoro ring on a 5-inch display"
                  fallbackLabel="BeyondTime Clock Mockup"
                  className="w-full aspect-[16/10] object-cover"
                />
                <div className="px-5 py-3.5 bg-[#0B1220]/90 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[12px]">
                  <span className="text-[#F5F8FC] font-medium">
                    Concept Hardware Preview
                  </span>
                  <span className="text-[#9AAAC0] font-mono tabular-nums">
                    5&quot; Display · Pi 5 · LD2410C
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem & Solution */}
      <section className="py-16 lg:py-24 bg-[var(--bt-bg-secondary)] border-y border-[var(--bt-border)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          <div className="space-y-6">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--bt-coral)] mb-2">
                The Problem
              </p>
              <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-tight">
                Studying hard without seeing what actually works
              </h2>
            </div>
            <div className="space-y-4">
              {PROBLEMS.map((item) => (
                <div
                  key={item.title}
                  className="p-5 rounded-2xl bt-surface"
                >
                  <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
                    {item.title}
                  </h3>
                  <p className="text-[14px] text-[var(--bt-muted)] mt-1.5 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--bt-accent)] mb-2">
                The BeyondTime Solution
              </p>
              <h2 className="text-[28px] sm:text-[32px] font-semibold tracking-[-0.025em] leading-tight">
                Calm desk hardware paired with honest analytics
              </h2>
              <p className="text-[15px] text-[var(--bt-muted)] mt-3 leading-relaxed">
                Think of it like Apple Health or WHOOP, built specifically for student
                study habits—without forcing a phone or cloud webcam into your workspace.
              </p>
            </div>
            <div className="p-6 sm:p-7 rounded-2xl bt-ai-surface space-y-4">
              {SOLUTIONS.map((line) => (
                <div key={line} className="flex items-start gap-3">
                  <span className="mt-0.5 w-5 h-5 rounded-full bg-[#66D6A5]/15 text-[var(--bt-success)] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  </span>
                  <span className="text-[14px] text-[var(--bt-text)] leading-relaxed">
                    {line}
                  </span>
                </div>
              ))}
              <div className="pt-3 border-t border-[var(--bt-border)] flex items-center justify-between gap-4">
                <span className="text-[12px] text-[var(--bt-muted)]">
                  Currently running with simulated sample data
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="text-[13px] font-semibold text-[var(--bt-accent)] hover:underline whitespace-nowrap"
                >
                  Open demo →
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--bt-accent)] mb-2">
              Platform Features
            </p>
            <h2 className="text-[30px] sm:text-[36px] font-semibold tracking-[-0.025em] leading-tight">
              Everything students need to understand their study rhythm
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="p-6 rounded-2xl bt-surface bt-surface-interactive space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#56C8F5]/12 text-[var(--bt-accent)] flex items-center justify-center">
                    <Icon className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-[16px] font-semibold text-[var(--bt-text)]">
                    {feature.title}
                  </h3>
                  <p className="text-[14px] leading-relaxed text-[var(--bt-muted)]">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="py-16 lg:py-24 bg-[var(--bt-bg-secondary)] border-y border-[var(--bt-border)]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--bt-accent)] mb-2">
              How It Works
            </p>
            <h2 className="text-[30px] sm:text-[36px] font-semibold tracking-[-0.025em] leading-tight">
              From desk timer to weekly insight in five clear steps
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="p-5 rounded-2xl bt-surface flex flex-col justify-between gap-4"
              >
                <span className="font-mono text-[13px] font-semibold text-[var(--bt-accent)]">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-[15px] font-semibold text-[var(--bt-text)] mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[var(--bt-muted)]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 p-5 rounded-2xl bt-surface flex flex-wrap items-center justify-between gap-4 text-[13px]">
            <div className="font-mono text-[var(--bt-muted)] flex flex-wrap items-center gap-2">
              <span className="text-[var(--bt-text)] font-medium">Timer</span>
              <span>+</span>
              <span className="text-[var(--bt-text)] font-medium">LD2410C Radar</span>
              <span>+</span>
              <span className="text-[var(--bt-text)] font-medium">Optional Camera</span>
              <span className="text-[var(--bt-accent)]">→</span>
              <span className="text-[var(--bt-accent)] font-medium">Raspberry Pi 5</span>
              <span className="text-[var(--bt-accent)]">→</span>
              <span className="text-[var(--bt-text)] font-medium">Secure API</span>
              <span className="text-[var(--bt-accent)]">→</span>
              <span className="text-[var(--bt-success)] font-medium">Dashboard</span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('device')}
              className="text-[13px] font-semibold text-[var(--bt-accent)] hover:underline whitespace-nowrap"
            >
              Inspect API contract →
            </button>
          </div>
        </div>
      </section>

      {/* Hardware Breakdown */}
      <section id="hardware" className="py-16 lg:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-24">
              <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--bt-accent)]">
                Hardware Architecture
              </p>
              <h2 className="text-[30px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-tight">
                Built around accessible student-maker components
              </h2>
              <p className="text-[14px] leading-relaxed text-[var(--bt-muted)]">
                Every part has a clear, honest role inside the 3D-printed enclosure—no
                black-box hardware claims.
              </p>
              <div className="rounded-2xl overflow-hidden border border-[var(--bt-border)] bg-[#0B1220]">
                <SafeImage
                  src={ASSETS.navyInternals}
                  alt="BeyondTime internal hardware components including Raspberry Pi 5 with active cooler, Arduino board, LD2410C radar, 32GB microSD card, 5-inch touchscreen, optional camera, and 3D-printed enclosure"
                  fallbackLabel="Hardware Teardown"
                  className="w-full aspect-[4/3] object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {HARDWARE_SPECS.map((part) => (
                <div key={part.name} className="p-5 rounded-2xl bt-surface">
                  <h3 className="text-[14px] font-semibold text-[var(--bt-text)]">
                    {part.name}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-[var(--bt-muted)] mt-1.5">
                    {part.role}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Section */}
      <section
        id="privacy"
        className="py-16 lg:py-24 bg-[var(--bt-bg-secondary)] border-y border-[var(--bt-border)]"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[var(--bt-success)] mb-2">
              Privacy By Design
            </p>
            <h2 className="text-[30px] sm:text-[36px] font-semibold tracking-[-0.025em] leading-tight">
              Your study desk stays yours
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="p-6 rounded-2xl bt-surface space-y-2.5">
              <Camera className="w-5 h-5 text-[var(--bt-accent)]" />
              <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
                Optional camera, local only
              </h3>
              <p className="text-[13px] leading-relaxed text-[var(--bt-muted)]">
                Camera analysis is disabled by default. If turned on, raw frames stay
                on the Raspberry Pi and are never claimed to directly measure concentration.
              </p>
            </div>
            <div className="p-6 rounded-2xl bt-surface space-y-2.5">
              <Radar className="w-5 h-5 text-[var(--bt-teal)]" />
              <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
                Presence, not surveillance
              </h3>
              <p className="text-[13px] leading-relaxed text-[var(--bt-muted)]">
                The LD2410C millimeter-wave sensor detects human presence and movement
                only. It cannot see your phone, open apps, or identity.
              </p>
            </div>
            <div className="p-6 rounded-2xl bt-surface space-y-2.5">
              <ShieldCheck className="w-5 h-5 text-[var(--bt-success)]" />
              <h3 className="text-[15px] font-semibold text-[var(--bt-text)]">
                Honest demo boundaries
              </h3>
              <p className="text-[13px] leading-relaxed text-[var(--bt-muted)]">
                This web app runs entirely on local browser sample data with zero hidden
                trackers, zero exposed secret keys, and explicit labels on simulated metrics.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16 lg:py-24">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="p-8 sm:p-12 rounded-3xl bt-ai-surface space-y-5">
            <h2 className="text-[30px] sm:text-[40px] font-semibold tracking-[-0.03em] leading-tight">
              Ready to explore your study analytics?
            </h2>
            <p className="text-[15px] sm:text-[16px] text-[var(--bt-muted)] max-w-xl mx-auto">
              Inspect 30 days of realistic sample sessions, test the Pomodoro timer,
              explore transparent insights, and review the hardware architecture.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-[14px] font-semibold bt-btn-primary"
              >
                <span>Open Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('device')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl text-[14px] font-medium bt-btn-secondary"
              >
                <span>View Device &amp; Hardware</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--bt-border)] bg-[var(--bt-bg-secondary)] py-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <BrandMark showIcon />
            <p className="text-[12px] text-[var(--bt-muted)] mt-2">
              BeyondTime — Make Every Minute Count. Hackathon Prototype Website.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-[var(--bt-muted)]">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="hover:text-[var(--bt-text)]"
            >
              Dashboard
            </button>
            <button
              type="button"
              onClick={() => onNavigate('history')}
              className="hover:text-[var(--bt-text)]"
            >
              History
            </button>
            <button
              type="button"
              onClick={() => onNavigate('insights')}
              className="hover:text-[var(--bt-text)]"
            >
              Insights
            </button>
            <button
              type="button"
              onClick={() => onNavigate('device')}
              className="hover:text-[var(--bt-text)]"
            >
              Device
            </button>
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="hover:text-[var(--bt-text)]"
            >
              Settings
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
