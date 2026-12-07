import {
  ArrowRight,
  AudioLines,
  BatteryCharging,
  BatteryMedium,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Cpu,
  LayoutGrid,
  ListTodo,
  Minus,
  Moon,
  Orbit,
  Pause,
  Play,
  Search,
  SkipBack,
  SkipForward,
  Sun,
  Volume2,
  X,
} from 'lucide-react'
import type { CSSProperties } from 'react'
import { formatTime, tracks, type Tab } from './model'

type Props = {
  native: boolean
  battery: { percent: number; charging: boolean; pluggedIn: boolean } | null
  trackIndex: number
  trackTime: number
  playing: boolean
  volume: number
  volumeAvailable: boolean
  brightness: number
  focusTime: number
  focusRunning: boolean
  profile: string
  collapse: () => void
  toggleMedia: () => void
  skipMedia: (direction: number) => void
  changeVolume: (volume: number) => void
  setBrightness: (brightness: number) => void
  toggleFocus: () => void
  navigate: (tab: Tab) => void
  openAcademics: (section: 'Schedule' | 'Assignments') => void
  openPalette: () => void
  openDashboard: () => void
  notice: { title: string; detail: string } | null
  dismissNotice: () => void
}

export function QuickControls(props: Props) {
  const {
    native,
    battery,
    trackIndex,
    trackTime,
    playing,
    volume,
    volumeAvailable,
    brightness,
    focusTime,
    focusRunning,
    profile,
    collapse,
    toggleMedia,
    skipMedia,
    changeVolume,
    setBrightness,
    toggleFocus,
    navigate,
    openAcademics,
    openPalette,
    openDashboard,
    notice,
    dismissNotice,
  } = props
  const track = tracks[trackIndex]
  const BatteryIcon = battery?.charging ? BatteryCharging : BatteryMedium

  return (
    <div className="quick-content">
      <header className="quick-header">
        <div className="shell-brand">
          <Orbit size={20} />
          <strong>OmniOS</strong>
          <span className="quick-title">Quick controls</span>
        </div>
        <div className="quick-header-actions">
          <span className="status-tag quick-sample">
            {native ? 'Sample schedule' : 'Sample data'}
          </span>
          {battery && (
            <span
              className="quick-battery"
              title={battery.pluggedIn ? 'On AC power' : 'On battery'}
            >
              <BatteryIcon size={17} /> {battery.percent}%
            </span>
          )}
          <button
            className="icon-button"
            aria-label="Collapse island"
            onClick={collapse}
          >
            <Minus size={18} />
          </button>
        </div>
      </header>
      {notice && (
        <div className="dashboard-notice quick-notice">
          <span role="status">
            <Bell size={16} />
            <strong>{notice.title}</strong>
          </span>
          <button
            className="icon-button"
            aria-label="Dismiss island notification"
            onClick={dismissNotice}
          >
            <X size={16} />
          </button>
        </div>
      )}
      <div className="quick-grid">
        <section className={`quick-card quick-media ${track.color}`}>
          <h2>Media</h2>
          <div className="quick-track">
            <span className={`quick-art ${track.color}`}>
              <AudioLines size={20} />
            </span>
            <span>
              <strong>{track.name}</strong>
              <small>{track.artist}</small>
            </span>
          </div>
          <div className="quick-media-controls">
            <span>Demo media</span>
            <div>
              <button
                className="icon-button"
                onClick={() => skipMedia(-1)}
                aria-label="Previous demo track"
              >
                <SkipBack size={15} />
              </button>
              <button
                className="icon-button media-toggle"
                onClick={toggleMedia}
                aria-label={playing ? 'Pause demo track' : 'Play demo track'}
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <button
                className="icon-button"
                onClick={() => skipMedia(1)}
                aria-label="Next demo track"
              >
                <SkipForward size={15} />
              </button>
            </div>
          </div>
          <div className="quick-progress" aria-hidden="true">
            <i style={{ width: `${(trackTime / track.duration) * 100}%` }} />
          </div>
          <div className="quick-times" aria-hidden="true">
            <span>{formatTime(trackTime)}</span>
            <span>{formatTime(track.duration)}</span>
          </div>
        </section>
        <section className="quick-card quick-sound">
          <h2>Sound &amp; display</h2>
          <label>
            <Volume2 size={16} />
            <input
              type="range"
              aria-label={native ? 'Windows volume' : 'Demo volume'}
              value={volume}
              disabled={!volumeAvailable}
              onChange={(event) => changeVolume(Number(event.target.value))}
              style={{ '--fill': `${volume}%` } as CSSProperties}
            />
            <span>{volumeAvailable ? `${volume}%` : '—'}</span>
          </label>
          <label>
            <Sun size={16} />
            <input
              type="range"
              aria-label="Demo brightness"
              value={brightness}
              disabled={native}
              onChange={(event) => setBrightness(Number(event.target.value))}
              style={{ '--fill': `${brightness}%` } as CSSProperties}
            />
            <span>{native ? '—' : `${brightness}%`}</span>
          </label>
          <div className="quick-sound-actions">
            <button
              className="surface-button"
              onClick={() => navigate('Legion')}
            >
              <Cpu size={14} /> {profile}
            </button>
            <button
              className="surface-button"
              aria-pressed={focusRunning}
              onClick={toggleFocus}
            >
              <Moon size={14} />{' '}
              {focusRunning ? formatTime(focusTime) : 'Focus off'}
            </button>
          </div>
        </section>
        <button
          className="quick-card quick-summary"
          onClick={() => openAcademics('Schedule')}
        >
          <span className="quick-summary-header">
            <strong>Next class</strong>
            <span className="status-tag accent-tag">36 min</span>
          </span>
          <span className="quick-summary-title">
            <CalendarDays size={16} /> <strong>ECE 252 · 11:00 AM</strong>
          </span>
          <span className="quick-summary-detail">
            Engineering Hall 1800 <ChevronRight size={14} />
          </span>
        </button>
        <button
          className="quick-card quick-summary"
          onClick={() => openAcademics('Assignments')}
        >
          <span className="quick-summary-header">
            <strong>Assignments</strong>
            <span className="status-tag attention-tag">3 upcoming</span>
          </span>
          <span className="quick-summary-title">
            <ListTodo size={16} /> <strong>Problem Set 8</strong>
          </span>
          <span className="quick-summary-detail">
            Due today at 11:59 PM <ChevronRight size={14} />
          </span>
        </button>
      </div>
      <div className="quick-shortcuts">
        <button
          className="surface-button"
          onClick={() => navigate('OmniTutor')}
        >
          <BookOpen size={16} /> OmniTutor
        </button>
        <button className="surface-button" onClick={() => navigate('Deck')}>
          <LayoutGrid size={16} /> OmniDeck
        </button>
        <button className="surface-button" onClick={() => navigate('Legion')}>
          <Cpu size={16} /> Legion
        </button>
      </div>
      <footer className="quick-footer">
        <button className="quick-search" onClick={openPalette}>
          <Search size={15} /> <span>Command palette</span>
          <kbd>Ctrl K</kbd>
        </button>
        <button
          className="surface-button primary-button"
          aria-label="Open full dashboard"
          onClick={openDashboard}
        >
          <ArrowRight size={16} /> Open dashboard
        </button>
      </footer>
    </div>
  )
}
