import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  AudioLines,
  BatteryCharging,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Clock3,
  Cpu,
  Gamepad2,
  GraduationCap,
  MapPin,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Timer,
  Zap,
} from 'lucide-react'
import { formatTime, tracks, type Tab } from './model'

type OverviewProps = {
  navigate: (tab: Tab) => void
  openAcademics: (section: 'Schedule' | 'Assignments') => void
  profile: string
  battery: { percent: number; charging: boolean; pluggedIn: boolean } | null
  native: boolean
  focusTime: number
  focusRunning: boolean
  toggleFocus: () => void
  trackIndex: number
  trackTime: number
  playing: boolean
  toggleMedia: () => void
  skipMedia: (direction: number) => void
}

const assignments = [
  {
    title: 'Problem Set 8',
    course: 'ECE 252',
    kind: 'Assignment',
    deadline: 'Today',
    color: 'purple',
  },
  {
    title: 'Hash Tables Lab',
    course: 'COMP SCI 400',
    kind: 'Lab',
    deadline: 'Tue, Dec 8',
    color: 'blue',
  },
  {
    title: 'Midterm Review',
    course: 'MATH 340',
    kind: 'Study task',
    deadline: 'Thu, Dec 10',
    color: 'green',
  },
]

function SectionLink({
  onClick,
  children,
}: {
  onClick: () => void
  children: string
}) {
  return (
    <button className="section-link" onClick={onClick}>
      {children}
      <ArrowUpRight size={13} />
    </button>
  )
}

export function Overview(props: OverviewProps) {
  const {
    navigate,
    openAcademics,
    profile,
    battery,
    native,
    focusTime,
    focusRunning,
    toggleFocus,
    trackIndex,
    trackTime,
    playing,
    toggleMedia,
    skipMedia,
  } = props
  const track = tracks[trackIndex]

  return (
    <div className="overview">
      <section className="welcome" aria-label="Daily overview">
        <div className="welcome-body">
          <div className="welcome-date">
            <CalendarDays size={14} />{' '}
            <time dateTime="2026-12-07">Monday, December 7</time>
          </div>
          <h1>Good morning, Akshath.</h1>
          <p>Your next class is in 36 minutes.</p>
          <div className="welcome-actions">
            <button className="primary-button" onClick={toggleFocus}>
              {focusRunning ? <Pause size={15} /> : <Timer size={15} />}
              {focusRunning ? 'Pause focus' : 'Start focus'}
            </button>
            <button
              className="welcome-secondary"
              onClick={() => openAcademics('Schedule')}
            >
              View schedule <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      <div className="overview-grid">
        <section
          className="overview-card next-class"
          aria-labelledby="next-class-title"
        >
          <div className="overview-card-top">
            <h2 id="next-class-title">
              <CalendarDays size={16} /> Next class
            </h2>
            <SectionLink onClick={() => openAcademics('Schedule')}>
              Schedule
            </SectionLink>
          </div>
          <button
            className="class-entry"
            onClick={() => openAcademics('Schedule')}
          >
            <span className="subject-icon purple">
              <GraduationCap size={22} strokeWidth={1.6} />
            </span>
            <span className="class-name">
              <span className="class-code">
                ECE 252 <span /> LECTURE
              </span>
              <strong>Introduction to Computer Engineering</strong>
            </span>
            <span className="class-countdown">In 36 min</span>
          </button>
          <div className="class-meta">
            <span>
              <Clock3 size={14} /> 11:00 AM – 11:50 AM
            </span>
            <span>
              <MapPin size={14} /> Engineering Hall 1800
            </span>
          </div>
        </section>

        <section
          className="overview-card legion-overview"
          aria-labelledby="legion-status-title"
        >
          <div className="overview-card-top">
            <h2 id="legion-status-title">
              <Activity size={16} /> Legion status
            </h2>
            <SectionLink onClick={() => navigate('Legion')}>
              Controls
            </SectionLink>
          </div>
          <div className="legion-metrics">
            <div className="metric">
              <span>
                <Cpu size={13} /> CPU
              </span>
              <strong>
                {native ? '—' : '42°'}
                {!native && <small>C</small>}
              </strong>
              <div className="metric-track">
                <i style={{ width: native ? 0 : '42%' }} />
              </div>
            </div>
            <div className="metric">
              <span>
                <Gamepad2 size={13} /> GPU
              </span>
              <strong>
                {native ? '—' : '39°'}
                {!native && <small>C</small>}
              </strong>
              <div className="metric-track">
                <i style={{ width: native ? 0 : '39%' }} />
              </div>
            </div>
            <div className="metric">
              <span>
                <BatteryCharging size={13} /> Battery
              </span>
              <strong>
                {battery?.percent ?? '—'}
                {battery && <small>%</small>}
              </strong>
              <div className="metric-track battery-track">
                <i style={{ width: `${battery?.percent ?? 0}%` }} />
              </div>
            </div>
          </div>
          <div className="legion-meta">
            <span>
              <i /> {profile} profile
            </span>
            <span>
              <Zap size={13} />{' '}
              {battery
                ? battery.pluggedIn
                  ? 'Plugged in'
                  : 'On battery'
                : 'Battery unavailable'}
            </span>
          </div>
        </section>

        <section
          className="overview-card assignment-card"
          aria-labelledby="assignments-title"
        >
          <div className="overview-card-top">
            <h2 id="assignments-title">
              <BookOpen size={16} /> Upcoming assignments
            </h2>
            <SectionLink onClick={() => openAcademics('Assignments')}>
              View all
            </SectionLink>
          </div>
          <div className="assignment-list">
            {assignments.map((assignment) => (
              <button
                className="assignment-row"
                key={assignment.title}
                onClick={() => openAcademics('Assignments')}
              >
                <span className={`assignment-mark ${assignment.color}`} />
                <span className="assignment-title">
                  <strong>{assignment.title}</strong>
                  <span>
                    {assignment.course} <i /> {assignment.kind}
                  </span>
                </span>
                <span
                  className={`assignment-date ${assignment.deadline === 'Today' ? 'due-today' : ''}`}
                >
                  {assignment.deadline}
                </span>
                <ChevronRight className="assignment-arrow" size={14} />
              </button>
            ))}
          </div>
        </section>

        <div className="overview-stack">
          <section
            className="overview-card focus-overview"
            aria-labelledby="focus-title"
          >
            <div className="small-widget-main">
              <span className="subject-icon purple">
                <Timer size={21} strokeWidth={1.7} />
              </span>
              <div>
                <h2 id="focus-title">Focus timer</h2>
                <p>
                  {focusRunning ? 'Session in progress' : '25-minute session'}
                </p>
              </div>
            </div>
            <div className="widget-side">
              <strong>{formatTime(focusTime)}</strong>
              <button
                className="round-action"
                onClick={toggleFocus}
                aria-label={focusRunning ? 'Pause timer' : 'Start timer'}
              >
                {focusRunning ? <Pause size={14} /> : <Play size={14} />}
              </button>
            </div>
          </section>

          <section
            className="overview-card media-overview"
            aria-labelledby="media-title"
          >
            <div className="small-widget-main">
              <span className={`subject-icon album-icon ${track.color}`}>
                <AudioLines size={22} strokeWidth={1.6} />
              </span>
              <div>
                <h2 id="media-title">{track.name}</h2>
                <p>
                  {track.artist} <span className="track-demo">· Demo</span>
                </p>
              </div>
            </div>
            <div className="media-controls">
              <button
                onClick={() => skipMedia(-1)}
                aria-label="Previous demo track"
              >
                <SkipBack size={15} />
              </button>
              <button
                className="round-action media-play"
                onClick={toggleMedia}
                aria-label={playing ? 'Pause demo track' : 'Play demo track'}
              >
                {playing ? <Pause size={15} /> : <Play size={15} />}
              </button>
              <button onClick={() => skipMedia(1)} aria-label="Next demo track">
                <SkipForward size={15} />
              </button>
            </div>
            <div
              className="media-progress"
              role="progressbar"
              aria-label="Demo track progress"
              aria-valuenow={trackTime}
              aria-valuemax={track.duration}
              aria-valuemin={0}
            >
              <i style={{ width: `${(trackTime / track.duration) * 100}%` }} />
            </div>
          </section>
        </div>
      </div>

      <footer className="overview-footer">
        <span>
          <span className="footer-dot" />{' '}
          {native
            ? 'Desktop host · Demo workspace'
            : 'Demo workspace · Sample data'}
        </span>
        <button onClick={() => navigate('Settings')}>
          Workspace preferences <ArrowDownRight size={12} />
        </button>
      </footer>
    </div>
  )
}
