import { isTauri, invoke } from '@tauri-apps/api/core'
import { listen } from '@tauri-apps/api/event'
import {
  BatteryCharging,
  BatteryMedium,
  Bell,
  BellOff,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Minus,
  Orbit,
  Pin,
  Search,
  Timer,
  X,
} from 'lucide-react'
import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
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
import { QuickControls } from './QuickControls'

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
  const dashboardTabs = useRef<HTMLDivElement>(null)
  const nextFocus = useRef<string | null>(null)
  const toastTimer = useRef<number>(0)
  const volumeTimer = useRef<number>(0)
  const volumeChangeId = useRef(0)
  const presentation = notice && mode === 'collapsed' ? 'contextual' : mode
  const shellMode = palette && mode !== 'dashboard' ? 'palette' : presentation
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
    dashboardTabs.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [tab, mode])

  useEffect(() => {
    if (!nextFocus.current) return
    stage.current?.querySelector<HTMLElement>(nextFocus.current)?.focus()
    nextFocus.current = null
  }, [presentation])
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
      const shortcut = event.key.toLowerCase()
      const paletteShortcut =
        ((event.metaKey || event.ctrlKey) && shortcut === 'k') ||
        (event.ctrlKey && event.altKey && shortcut === ' ')
      if (paletteShortcut) {
        event.preventDefault()
        if (!event.repeat) setPalette((open) => !open)
        return
      }
      if (palette) return
      if (
        event.ctrlKey &&
        event.altKey &&
        (shortcut === 'o' || shortcut === 'd')
      ) {
        event.preventDefault()
        if (event.repeat) return
        setNotice(null)
        const next =
          shortcut === 'd'
            ? 'dashboard'
            : mode === 'collapsed'
              ? 'quick'
              : 'collapsed'
        if (next !== mode) {
          nextFocus.current = focusTarget(next)
          setMode(next)
        }
      }
      if (event.key === 'Escape') {
        if (
          event.defaultPrevented ||
          (event.target instanceof Element &&
            event.target.closest('dialog[open]'))
        )
          return
        if (notice) {
          setNotice(null)
          if (
            mode === 'collapsed' &&
            event.target instanceof Element &&
            stage.current?.contains(event.target)
          ) {
            nextFocus.current = '.compact-trigger'
          }
          return
        }
        if (mode !== 'collapsed') {
          const next = mode === 'dashboard' ? 'quick' : 'collapsed'
          nextFocus.current = focusTarget(next)
          setMode(next)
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

  function setSurface(next: ShellMode, restoreFocus = false) {
    if (restoreFocus) nextFocus.current = focusTarget(next)
    setMode(next)
    setNotice(null)
  }

  function navigateTabs(event: ReactKeyboardEvent<HTMLDivElement>) {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
    if (!keys.includes(event.key) || !(event.target instanceof HTMLElement))
      return
    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    )
    const current = buttons.indexOf(event.target as HTMLButtonElement)
    if (current === -1) return
    event.preventDefault()
    const last = buttons.length - 1
    const next =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? last
          : (current + (event.key === 'ArrowLeft' ? -1 : 1) + buttons.length) %
            buttons.length
    buttons[next]?.focus()
  }

  const scope = { notify, navigate }
  const focusRunning = focusEnd !== null
  const BatteryIcon = battery?.charging ? BatteryCharging : BatteryMedium
  const appHidden = fullscreen && preferences.fullscreen && !palette

  return (
    <div
      className={`desktop ${native ? 'native-desktop' : ''}`}
      data-theme={preferences.theme}
      data-motion={preferences.reducedMotion ? 'reduced' : 'normal'}
      data-width={preferences.width}
      data-presentation={presentation}
      style={{ '--accent': preferences.accent } as CSSProperties}
    >
      {appHidden ? (
        <div className="fullscreen-hint">
          OmniOS is hidden in fullscreen. <kbd>Ctrl</kbd>
          <kbd>K</kbd> to open.
        </div>
      ) : (
        <div className="shell-stage" ref={stage}>
          <div
            className={`shell-surface shell-${presentation}${presentation === 'dashboard' ? ' dashboard' : presentation === 'quick' ? ' quick-panel' : ''}`}
            data-shell-state={presentation}
          >
            {presentation === 'collapsed' && (
              <button
                className="island compact-trigger"
                aria-label="Open quick controls"
                aria-expanded={false}
                onClick={() => setSurface('quick', true)}
              >
                <span className="island-brand">
                  <Orbit size={18} strokeWidth={2} />
                  <strong>OmniOS</strong>
                </span>
                <span className="island-status">
                  {preferences.dnd ? (
                    <>
                      <BellOff size={14} /> DND
                    </>
                  ) : focusRunning ? (
                    <>
                      <Timer size={14} /> {formatTime(focusTime)}
                    </>
                  ) : playing ? (
                    <>
                      <span className="island-eq" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </span>{' '}
                      Playing
                    </>
                  ) : (
                    <>
                      <BatteryIcon size={17} />{' '}
                      {battery ? `${battery.percent}%` : '—'}
                    </>
                  )}
                </span>
              </button>
            )}

            {presentation === 'contextual' && notice && (
              <div className="context-content">
                <button
                  className="context-link"
                  onClick={() => {
                    setNotice(null)
                    if (notice.key === 'next-class') openAcademics('Schedule')
                    else setSurface('quick', true)
                  }}
                >
                  <span
                    className={`subject-icon${notice.key === 'next-class' ? ' is-study' : ''}`}
                  >
                    {notice.key === 'next-class' ? (
                      <CalendarDays size={20} />
                    ) : (
                      <Bell size={20} />
                    )}
                  </span>
                  <span role="status">
                    <small>
                      {notice.key === 'next-class'
                        ? 'Class reminder · Sample'
                        : 'Focus timer'}
                    </small>
                    <strong>{notice.title}</strong>
                    <small>{notice.detail}</small>
                  </span>
                  <ChevronRight size={15} className="context-chevron" />
                </button>
                <button
                  className="icon-button"
                  aria-label="Dismiss island notification"
                  onClick={() => setSurface('collapsed', true)}
                >
                  <X size={16} />
                </button>
                <span className="context-progress" aria-hidden="true" />
              </div>
            )}

            {presentation === 'quick' && (
              <QuickControls
                native={native}
                battery={battery}
                trackIndex={trackIndex}
                trackTime={trackTime}
                playing={playing}
                volume={volume}
                volumeAvailable={!native || status?.volume != null}
                brightness={brightness}
                focusTime={focusTime}
                focusRunning={focusRunning}
                profile={profile}
                collapse={() => setSurface('collapsed', true)}
                toggleMedia={() => setPlaying((previous) => !previous)}
                skipMedia={skipMedia}
                changeVolume={changeVolume}
                setBrightness={setBrightness}
                toggleFocus={toggleFocus}
                navigate={navigate}
                openAcademics={openAcademics}
                openPalette={() => setPalette(true)}
                openDashboard={() => setSurface('dashboard', true)}
                notice={notice}
                dismissNotice={() => setNotice(null)}
              />
            )}

            {presentation === 'dashboard' && (
              <>
                <header className="shell-header">
                  <div className="shell-brand">
                    <button
                      className="icon-button quick-back"
                      aria-label="Switch to quick controls"
                      title="Quick controls"
                      onClick={() => setSurface('quick', true)}
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <Orbit size={23} strokeWidth={2} />
                    <strong>OmniOS</strong>
                  </div>
                  <div className="shell-actions">
                    <button
                      className="search-trigger"
                      onClick={() => setPalette(true)}
                      aria-label="Open command palette"
                    >
                      <Search size={16} />
                      <span>Search commands</span>
                      <kbd>Ctrl K</kbd>
                    </button>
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
                      <Pin size={17} />
                    </button>
                    <button
                      className="icon-button"
                      aria-label="Collapse dashboard"
                      title="Collapse dashboard"
                      onClick={() => setSurface('collapsed', true)}
                    >
                      <Minus size={20} />
                    </button>
                  </div>
                </header>
                <nav className="shell-nav" aria-label="Dashboard navigation">
                  <div
                    role="tablist"
                    aria-label="Workspace views"
                    ref={dashboardTabs}
                    onKeyDown={navigateTabs}
                  >
                    {tabs.map((item) => (
                      <button
                        key={item.name}
                        id={`tab-${item.name}`}
                        className="nav-item"
                        role="tab"
                        aria-selected={tab === item.name}
                        aria-controls="workspace-panel"
                        tabIndex={tab === item.name ? 0 : -1}
                        onClick={() => navigate(item.name)}
                      >
                        <item.icon size={16} strokeWidth={1.8} />
                        <span>{item.name}</span>
                      </button>
                    ))}
                  </div>
                </nav>
                {notice && (
                  <div className="dashboard-notice">
                    <span role="status">
                      <Bell size={17} />
                      <strong>{notice.title}</strong>
                      <small>{notice.detail}</small>
                    </span>
                    <button
                      className="icon-button"
                      aria-label="Dismiss island notification"
                      onClick={() => setNotice(null)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
                <main
                  className={`dashboard-content ${tab === 'Overview' ? 'dashboard-overview' : 'module-content'}`}
                  ref={content}
                  aria-label={tab}
                >
                  <div
                    id="workspace-panel"
                    role="tabpanel"
                    aria-labelledby={`tab-${tab}`}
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
                          openQuick={() => setSurface('quick', true)}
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
                  </div>
                </main>
              </>
            )}
          </div>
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

function focusTarget(mode: ShellMode) {
  if (mode === 'quick') return '.quick-header .icon-button'
  if (mode === 'dashboard') return '.nav-item[aria-selected="true"]'
  return '.compact-trigger'
}
