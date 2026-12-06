import { isTauri, invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import {
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BatteryCharging,
  BatteryMedium,
  Bell,
  BellOff,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  Command,
  Cpu,
  GraduationCap,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Minus,
  Orbit,
  ListTodo,
  Pause,
  Pin,
  Play,
  Search,
  SkipForward,
  Sun,
  Timer,
  Volume2,
  X,
} from 'lucide-react'
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { CommandPalette } from './CommandPalette'
import {
  commands,
  formatTime,
  loadPreferences,
  readLocal,
  tabs,
  tracks,
  writeLocal,
  type Preferences,
  type ShellMode,
  type Tab,
} from './model'
import { Overview } from './Overview'

const TutorView = lazy(() =>
  import('./modules/Study').then((module) => ({ default: module.TutorView })),
)
const AcademicsView = lazy(() =>
  import('./modules/Study').then((module) => ({
    default: module.AcademicsView,
  })),
)
const LegionView = lazy(() =>
  import('./modules/System').then((module) => ({ default: module.LegionView })),
)
const SettingsView = lazy(() =>
  import('./modules/System').then((module) => ({
    default: module.SettingsView,
  })),
)
const DeckView = lazy(() =>
  import('./modules/Workflows').then((module) => ({
    default: module.DeckView,
  })),
)
const AutomationView = lazy(() =>
  import('./modules/Workflows').then((module) => ({
    default: module.AutomationView,
  })),
)
const AppsView = lazy(() =>
  import('./modules/Workflows').then((module) => ({
    default: module.AppsView,
  })),
)

type Battery = { percent: number; charging: boolean; pluggedIn: boolean }
type SystemStatus = {
  battery: Battery | null
  volume: number | null
  platform: string
}
type AcademicSection = 'Today' | 'Assignments' | 'Schedule' | 'Courses'
type Notice = { key: string; title: string; detail: string; priority: number }
const demoBattery: Battery = { percent: 84, charging: true, pluggedIn: true }
const native = isTauri()
const sessionSeconds = 25 * 60
const profiles = ['College', 'Balanced', 'Engineering', 'Gaming', 'Focus']

function initialTab(): Tab {
  const saved = readLocal('omnios.tab')
  return tabs.find((tab) => tab.name === saved)?.name ?? 'Overview'
}

export function App() {
  const [mode, setMode] = useState<ShellMode>(
    native ? 'collapsed' : 'dashboard',
  )
  const [tab, setTab] = useState<Tab>(initialTab)
  const [academicDestination, setAcademicDestination] = useState<{
    section: AcademicSection
    revision: number
  }>({ section: 'Today', revision: 0 })
  const [preferences, setPreferences] = useState(loadPreferences)
  const [profile, setProfile] = useState(() => {
    const saved = readLocal('omnios.profile')
    return typeof saved === 'string' && profiles.includes(saved)
      ? saved
      : 'Balanced'
  })
  const [palette, setPalette] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)
  const [toast, setToast] = useState('')
  const [fullscreen, setFullscreen] = useState(false)
  const [focusTime, setFocusTime] = useState(sessionSeconds)
  const [focusEnd, setFocusEnd] = useState<number | null>(null)
  const [trackIndex, setTrackIndex] = useState(0)
  const [trackTime, setTrackTime] = useState(72)
  const [playing, setPlaying] = useState(false)
  const [status, setStatus] = useState<SystemStatus | null>(null)
  const [volume, setVolume] = useState(62)
  const [brightness, setBrightness] = useState(80)
  const hasNativeSnapshot = useRef(false)
  const stage = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLElement>(null)
  const island = useRef<HTMLButtonElement>(null)
  const toastTimer = useRef<number>(0)
  const volumeTimer = useRef<number>(0)
  const volumeChangeId = useRef(0)
  const shellMode =
    (notice && mode === 'collapsed') || (palette && mode !== 'dashboard')
      ? 'quick'
      : mode
  const battery = native ? (status?.battery ?? null) : demoBattery

  useEffect(() => {
    writeLocal('omnios.preferences', preferences)
  }, [preferences])
  useEffect(() => {
    writeLocal('omnios.tab', tab)
  }, [tab])
  useEffect(() => {
    writeLocal('omnios.profile', profile)
  }, [profile])
  useEffect(() => {
    content.current?.scrollTo(0, 0)
  }, [tab])
  useEffect(
    () => () => {
      clearTimeout(toastTimer.current)
      clearTimeout(volumeTimer.current)
    },
    [],
  )

  useEffect(() => {
    if (!native) return
    const unlisten = listen<string>('tray-action', (event) => {
      if (event.payload === 'hide') {
        setPalette(false)
        setMode('collapsed')
      }
    })
    void unlisten.catch(() => {})
    return () => {
      void unlisten.then((stop) => stop()).catch(() => {})
    }
  }, [])

  useEffect(() => {
    if (!native) return
    let active = true
    void invoke('set_island_state', {
      state: shellMode,
      width: preferences.width,
    }).catch(() => {})
    if (shellMode !== 'collapsed' || !hasNativeSnapshot.current) {
      void invoke<SystemStatus>('get_system_status')
        .then((data) => {
          if (!active) return
          hasNativeSnapshot.current = true
          setStatus(data)
          if (data.volume !== null) setVolume(Math.round(data.volume * 100))
        })
        .catch(() => {})
    }
    return () => {
      active = false
    }
    // Window transitions refresh the native snapshot without idle polling.
  }, [shellMode, preferences.width])

  useEffect(() => {
    const onFullscreen = () =>
      setFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFullscreen)
    const onOutside = (event: PointerEvent) => {
      if (
        preferences.clickOutside &&
        !preferences.pinned &&
        !palette &&
        !stage.current?.contains(event.target as Node)
      ) {
        setMode('collapsed')
        setNotice(null)
      }
    }
    document.addEventListener('pointerdown', onOutside)
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreen)
      document.removeEventListener('pointerdown', onOutside)
    }
  }, [palette, preferences.clickOutside, preferences.pinned])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPalette((open) => !open)
      }
      if (event.key === 'Escape') {
        if (palette) return
        if (notice) {
          setNotice(null)
          return
        }
        if (mode !== 'collapsed') {
          setMode('collapsed')
          island.current?.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mode, notice, palette])

  useEffect(() => {
    if (!notice) return
    const timeout = window.setTimeout(() => setNotice(null), 6500)
    return () => clearTimeout(timeout)
  }, [notice])

  useEffect(() => {
    if (focusEnd === null) return
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((focusEnd - Date.now()) / 1000))
      setFocusTime(remaining)
      if (remaining === 0) {
        setFocusEnd(null)
        if (!preferences.dnd)
          setNotice({
            key: 'focus',
            title: 'Focus session complete',
            detail: 'Take a short break.',
            priority: 2,
          })
      }
    }, 250)
    return () => clearInterval(interval)
  }, [focusEnd, preferences.dnd])

  useEffect(() => {
    if (!playing) return
    const interval = window.setInterval(
      () => setTrackTime((previous) => previous + 1),
      1000,
    )
    return () => clearInterval(interval)
  }, [playing])

  useEffect(() => {
    if (trackTime >= tracks[trackIndex].duration) {
      setTrackIndex((previous) => (previous + 1) % tracks.length)
      setTrackTime(0)
    }
  }, [trackIndex, trackTime])

  function notify(message: string) {
    setToast(message)
    clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(''), 3500)
  }

  function navigate(next: string) {
    const destination = tabs.find((item) => item.name === next)
    if (!destination) return
    setTab(destination.name)
    setMode('dashboard')
  }

  function openAcademics(section: AcademicSection) {
    setAcademicDestination((previous) => ({
      section,
      revision: previous.revision + 1,
    }))
    navigate('Academics')
  }

  function updatePreferences(next: Partial<Preferences>) {
    setPreferences((previous) => ({ ...previous, ...next }))
    if (next.dnd) setNotice(null)
  }

  function previewNotification() {
    if (preferences.dnd) {
      notify('Do Not Disturb is enabled.')
      return
    }
    const reminder: Notice = {
      key: 'next-class',
      title: 'ECE 252 starts in 36 minutes',
      detail: '11:00 AM · Engineering Hall 1800',
      priority: 1,
    }
    setNotice((previous) =>
      previous &&
      (previous.key === reminder.key || previous.priority > reminder.priority)
        ? previous
        : reminder,
    )
  }

  function toggleFocus() {
    if (focusEnd !== null) {
      setFocusTime(Math.max(0, Math.ceil((focusEnd - Date.now()) / 1000)))
      setFocusEnd(null)
    } else {
      const starting = focusTime || sessionSeconds
      setFocusTime(starting)
      setFocusEnd(Date.now() + starting * 1000)
    }
  }

  function skipMedia(direction: number) {
    setTrackIndex(
      (previous) => (previous + direction + tracks.length) % tracks.length,
    )
    setTrackTime(0)
  }

  function changeVolume(next: number) {
    setVolume(next)
    if (!native) return
    const changeId = ++volumeChangeId.current
    clearTimeout(volumeTimer.current)
    volumeTimer.current = window.setTimeout(() => {
      void invoke<number>('set_master_volume', { volume: next / 100 })
        .then((confirmed) => {
          if (changeId !== volumeChangeId.current) return
          setVolume(Math.round(confirmed * 100))
          setStatus((previous) =>
            previous ? { ...previous, volume: confirmed } : previous,
          )
        })
        .catch(() => {
          if (changeId !== volumeChangeId.current) return
          notify('Windows could not change the volume.')
          void invoke<SystemStatus>('get_system_status')
            .then((data) => {
              if (changeId !== volumeChangeId.current) return
              setStatus(data)
              if (data.volume !== null) setVolume(Math.round(data.volume * 100))
            })
            .catch(() => {})
        })
    }, 120)
  }

  function runCommand(id: string) {
    setPalette(false)
    if (id === 'academics' || id === 'assignments') {
      openAcademics(id === 'academics' ? 'Schedule' : 'Assignments')
      return
    }
    const command = commands.find((item) => item.id === id)
    if (command && 'tab' in command && command.tab) {
      navigate(command.tab)
      return
    }
    if (id === 'controls') setMode('quick')
    if (id === 'focus') toggleFocus()
    if (id === 'media') setPlaying((previous) => !previous)
    if (id === 'notification') previewNotification()
  }

  function collapse() {
    setMode('collapsed')
    setNotice(null)
    island.current?.focus()
  }

  const scope = { notify, navigate }
  const focusRunning = focusEnd !== null
  const track = tracks[trackIndex]
  const BatteryIcon = battery?.charging ? BatteryCharging : BatteryMedium
  const appHidden = fullscreen && preferences.fullscreen && !palette

  return (
    <div
      className={`desktop ${native ? 'native-desktop' : ''}`}
      data-theme={preferences.theme}
      data-motion={preferences.reducedMotion ? 'reduced' : 'normal'}
      data-width={preferences.width}
      style={{ '--accent': preferences.accent } as CSSProperties}
    >
      {appHidden ? (
        <div className="fullscreen-hint">
          OmniOS is hidden in fullscreen. <kbd>Ctrl</kbd>
          <kbd>K</kbd> to open.
        </div>
      ) : (
        <div className={`shell-stage stage-${mode}`} ref={stage}>
          <button
            className="island"
            ref={island}
            aria-label={
              mode === 'quick' ? 'Collapse island' : 'Open quick controls'
            }
            aria-expanded={mode === 'quick'}
            onClick={() => {
              setNotice(null)
              setMode(mode === 'quick' ? 'collapsed' : 'quick')
            }}
          >
            <span className="island-brand">
              <Orbit size={16} strokeWidth={2.1} /> <span>OmniOS</span>
            </span>
            <span className="island-divider" />
            <span className="island-status">
              {preferences.dnd ? (
                <>
                  <BellOff size={14} />
                  <span>DND</span>
                </>
              ) : focusRunning ? (
                <>
                  <Timer size={14} />
                  <span>{formatTime(focusTime)}</span>
                </>
              ) : playing ? (
                <>
                  <AudioLines size={14} />
                  <span>Playing</span>
                </>
              ) : (
                <>
                  <BatteryIcon size={17} />
                  <span>{battery ? `${battery.percent}%` : '—'}</span>
                </>
              )}
              <ChevronDown size={12} className="island-chevron" />
            </span>
          </button>

          <div
            className={`shell-surface ${mode === 'dashboard' ? 'dashboard' : mode === 'quick' ? 'quick-panel' : 'surface-hidden'}`}
            aria-hidden={mode === 'collapsed' || undefined}
          >
            {mode === 'dashboard' ? (
              <>
                <header className="shell-header">
                  <div className="shell-brand">
                    <span className="app-mark">
                      <Orbit size={20} strokeWidth={2.05} />
                    </span>
                    <strong>OmniOS</strong>
                    <span className="header-divider" />
                    <span className="workspace-title">Personal workspace</span>
                  </div>
                  <div className="shell-actions">
                    <button
                      className="search-trigger"
                      onClick={() => setPalette(true)}
                      aria-label="Open command palette"
                    >
                      <Search size={15} />
                      <span>Search commands</span>
                      <kbd>Ctrl K</kbd>
                    </button>
                    <span className="header-divider action-divider" />
                    <button
                      className="icon-button pin-button"
                      aria-label={
                        preferences.pinned ? 'Unpin dashboard' : 'Pin dashboard'
                      }
                      title={
                        preferences.pinned ? 'Unpin dashboard' : 'Pin dashboard'
                      }
                      aria-pressed={preferences.pinned}
                      onClick={() =>
                        updatePreferences({ pinned: !preferences.pinned })
                      }
                    >
                      <Pin size={16} />
                    </button>
                    <button
                      className="icon-button quick-button"
                      aria-label="Switch to quick controls"
                      title="Quick controls"
                      onClick={() => setMode('quick')}
                    >
                      <Minimize2 size={16} />
                    </button>
                    <button
                      className="icon-button"
                      aria-label="Collapse dashboard"
                      title="Collapse dashboard"
                      onClick={collapse}
                    >
                      <Minus size={19} />
                    </button>
                  </div>
                </header>
                <div className="dashboard-layout">
                  <aside className="sidebar">
                    <nav aria-label="Dashboard navigation">
                      {['Workspace', 'System'].map((group) => (
                        <div className="nav-group" key={group}>
                          <span className="nav-heading">{group}</span>
                          {tabs
                            .filter((item) => item.group === group)
                            .map((item) => (
                              <button
                                key={item.name}
                                className="nav-item"
                                aria-current={
                                  tab === item.name ? 'page' : undefined
                                }
                                onClick={() => navigate(item.name)}
                              >
                                <item.icon size={17} strokeWidth={1.72} />
                                <span>{item.name}</span>
                                {tab === item.name && (
                                  <ChevronRight
                                    className="nav-arrow"
                                    size={13}
                                  />
                                )}
                              </button>
                            ))}
                        </div>
                      ))}
                    </nav>
                    <div className="sidebar-bottom">
                      <button
                        className="sidebar-help"
                        onClick={() => setPalette(true)}
                      >
                        <CircleHelp size={15} />
                        <span>Quick commands</span>
                      </button>
                      <div className="account">
                        <span className="avatar">A</span>
                        <span>
                          <strong>Akshath</strong>
                          <small>Personal workspace</small>
                        </span>
                      </div>
                    </div>
                  </aside>
                  <main
                    className={`dashboard-content ${tab === 'Overview' ? 'dashboard-overview' : 'module-content'}`}
                    ref={content}
                    aria-label={tab}
                  >
                    <Suspense
                      fallback={
                        <p className="loading-module">Loading {tab}…</p>
                      }
                    >
                      {tab === 'Overview' && (
                        <Overview
                          navigate={navigate}
                          openAcademics={openAcademics}
                          profile={profile}
                          battery={battery}
                          native={native}
                          focusTime={focusTime}
                          focusRunning={focusRunning}
                          toggleFocus={toggleFocus}
                          trackIndex={trackIndex}
                          trackTime={trackTime}
                          playing={playing}
                          toggleMedia={() =>
                            setPlaying((previous) => !previous)
                          }
                          skipMedia={skipMedia}
                        />
                      )}
                      {tab === 'OmniTutor' && <TutorView {...scope} />}
                      {tab === 'Academics' && (
                        <AcademicsView
                          {...scope}
                          key={academicDestination.revision}
                          initialSection={academicDestination.section}
                        />
                      )}
                      {tab === 'Legion' && (
                        <LegionView
                          notify={notify}
                          profile={profile}
                          setProfile={setProfile}
                        />
                      )}
                      {tab === 'Deck' && (
                        <DeckView {...scope} runCommand={runCommand} />
                      )}
                      {tab === 'Automation' && (
                        <AutomationView {...scope} runCommand={runCommand} />
                      )}
                      {tab === 'Apps' && (
                        <AppsView {...scope} runCommand={runCommand} />
                      )}
                      {tab === 'Settings' && (
                        <SettingsView
                          notify={notify}
                          preferences={preferences}
                          updatePreferences={updatePreferences}
                          previewNotification={previewNotification}
                        />
                      )}
                    </Suspense>
                  </main>
                </div>
              </>
            ) : mode === 'quick' ? (
              <>
                <header className="quick-header">
                  <div>
                    <span className="app-mark">
                      <Orbit size={17} />
                    </span>
                    <strong>Quick controls</strong>
                    <span className="quick-live-label">
                      {native ? 'Desktop' : 'Demo'}
                    </span>
                  </div>
                  <span className="quick-battery">
                    <BatteryIcon size={16} />
                    {battery ? `${battery.percent}%` : '—'}
                  </span>
                  <button
                    className="icon-button"
                    aria-label="Open full dashboard"
                    title="Open dashboard"
                    onClick={() => setMode('dashboard')}
                  >
                    <Maximize2 size={16} />
                  </button>
                </header>
                <div className="quick-content">
                  <div className="quick-shortcuts">
                    <button onClick={() => navigate('OmniTutor')}>
                      <BookOpen size={18} /> <span>OmniTutor</span>
                    </button>
                    <button onClick={() => navigate('Deck')}>
                      <LayoutGrid size={18} /> <span>Deck</span>
                    </button>
                    <button onClick={() => navigate('Legion')}>
                      <Cpu size={18} /> <span>{profile}</span>
                    </button>
                    <button aria-pressed={focusRunning} onClick={toggleFocus}>
                      <Timer size={18} />{' '}
                      <span>
                        {focusRunning ? formatTime(focusTime) : 'Focus'}
                      </span>
                    </button>
                  </div>
                  <div className="quick-grid">
                    <div className="quick-slider-group">
                      <label>
                        <Volume2 size={16} />
                        <input
                          type="range"
                          aria-label={native ? 'Windows volume' : 'Demo volume'}
                          value={volume}
                          disabled={native && status?.volume == null}
                          onChange={(event) =>
                            changeVolume(Number(event.target.value))
                          }
                          style={{ '--fill': `${volume}%` } as CSSProperties}
                        />
                        <span>
                          {native && status?.volume == null
                            ? '—'
                            : `${volume}%`}
                        </span>
                      </label>
                      <label>
                        <Sun size={16} />
                        <input
                          type="range"
                          aria-label="Demo brightness"
                          value={brightness}
                          disabled={native}
                          onChange={(event) =>
                            setBrightness(Number(event.target.value))
                          }
                          style={
                            { '--fill': `${brightness}%` } as CSSProperties
                          }
                        />
                        <span>{native ? '—' : `${brightness}%`}</span>
                      </label>
                    </div>
                    <div className="quick-media">
                      <span
                        className={`subject-icon album-icon ${track.color}`}
                      >
                        <AudioLines size={17} />
                      </span>
                      <div>
                        <strong>{track.name}</strong>
                        <small>Demo media</small>
                      </div>
                      <button
                        className="icon-button"
                        onClick={() => setPlaying((previous) => !previous)}
                        aria-label={
                          playing ? 'Pause demo track' : 'Play demo track'
                        }
                      >
                        {playing ? <Pause size={14} /> : <Play size={14} />}
                      </button>
                      <button
                        className="icon-button quick-skip"
                        onClick={() => skipMedia(1)}
                        aria-label="Next demo track"
                      >
                        <SkipForward size={14} />
                      </button>
                    </div>
                  </div>
                  <button
                    className="quick-class"
                    onClick={() => openAcademics('Schedule')}
                  >
                    <span className="subject-icon purple">
                      <GraduationCap size={19} />
                    </span>
                    <span>
                      <strong>ECE 252 · Next class</strong>
                      <small>11:00 AM · Engineering Hall 1800 · Demo</small>
                    </span>
                    <ArrowUpRight size={15} />
                  </button>
                </div>
                <footer className="quick-footer">
                  <button onClick={() => setPalette(true)}>
                    <Command size={14} /> Commands
                  </button>
                  <button onClick={() => openAcademics('Assignments')}>
                    <ListTodo size={14} /> Assignments
                  </button>
                  <button onClick={() => setMode('dashboard')}>
                    Dashboard <ArrowRight size={14} />
                  </button>
                </footer>
              </>
            ) : null}
          </div>

          {notice && (
            <div className={`island-notice notice-${mode}`} role="status">
              <span className="app-mark">
                <Bell size={18} />
              </span>
              <div>
                <strong>{notice.title}</strong>
                <span>
                  <Clock3 size={12} /> {notice.detail}
                </span>
              </div>
              <button
                className="icon-button"
                aria-label="Dismiss island notification"
                onClick={() => setNotice(null)}
              >
                <X size={16} />
              </button>
            </div>
          )}
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <span>
            <Check size={16} />
          </span>
          {toast}
          <button
            className="icon-button"
            onClick={() => setToast('')}
            aria-label="Dismiss message"
          >
            <X size={15} />
          </button>
        </div>
      )}
      {palette && (
        <CommandPalette
          onClose={() => setPalette(false)}
          runCommand={runCommand}
        />
      )}
    </div>
  )
}
