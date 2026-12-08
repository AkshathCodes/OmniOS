import type { CSSProperties } from 'react'
import {
  ArrowDownRight,
  ArrowRight,
  BatteryCharging,
  BatteryMedium,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Clock3,
  Headphones,
  LayoutGrid,
  ListTodo,
  MapPin,
  Moon,
  Pause,
  Play,
} from 'lucide-react'
import { formatTime, type Tab } from './model'

type OverviewProps = {
  navigate: (tab: Tab) => void
  openAcademics: (section: 'Schedule' | 'Assignments') => void
  profile: string
  battery: { percent: number; charging: boolean; pluggedIn: boolean } | null
  native: boolean
  focusTime: number
  focusRunning: boolean
  toggleFocus: () => void
  openQuick: () => void
}

const classes = [
  {
    title: 'Introduction to Computer Engineering',
    course: 'ECE 252',
    time: '11:00 AM',
    room: 'Engineering Hall 1800',
    tone: 'violet',
  },
  {
    title: 'Programming III',
    course: 'COMP SCI 400',
    time: '1:20 PM',
    room: 'Computer Sciences 1240',
    tone: 'blue',
  },
  {
    title: 'Elementary Matrix & Linear Algebra',
    course: 'MATH 340',
    time: '3:30 PM',
    room: 'Van Vleck B130',
    tone: 'green',
  },
]
const assignments = [
  {
    title: 'Problem Set 8',
    course: 'ECE 252',
    deadline: 'Due today',
    tone: 'amber',
  },
  {
    title: 'Hash Tables Lab',
    course: 'COMP SCI 400',
    deadline: 'Dec 8',
    tone: 'violet',
  },
  {
    title: 'Midterm Review',
    course: 'MATH 340',
    deadline: 'Dec 10',
    tone: 'blue',
  },
]

export function Overview({
  navigate,
  openAcademics,
  profile,
  battery,
  native,
  focusTime,
  focusRunning,
  toggleFocus,
  openQuick,
}: OverviewProps) {
  const BatteryIcon = battery?.charging ? BatteryCharging : BatteryMedium

  return (
    <div className="overview">
      <header className="overview-heading">
        <div>
          <h1>Good morning, Akshath.</h1>
          <p>
            <time dateTime="2026-12-07T10:24:00-06:00">
              Monday, December 7 · 10:24 AM
            </time>
          </p>
        </div>
        <span className="status-tag sample-tag">
          <span /> Sample workspace
        </span>
      </header>
      <div className="overview-columns">
        <div className="overview-column">
          <section
            className="overview-panel class-spotlight"
            aria-labelledby="next-class-heading"
          >
            <div className="panel-heading">
              <span className="panel-label">
                <CalendarDays size={15} /> Next class
              </span>
              <span className="status-tag accent-tag">In 36 min</span>
            </div>
            <h2 id="next-class-heading">
              ECE 252 <span>·</span> Computer Engineering
            </h2>
            <div className="spotlight-footer">
              <div className="class-metadata">
                <span>
                  <Clock3 size={14} /> 11:00–11:50 AM
                </span>
                <span>
                  <MapPin size={14} /> Engineering Hall 1800
                </span>
              </div>
              <button
                className="surface-button accented-button"
                onClick={() => openAcademics('Schedule')}
              >
                <ArrowRight size={15} /> View schedule
              </button>
            </div>
          </section>

          <section
            className="overview-panel"
            aria-labelledby="today-schedule-heading"
          >
            <div className="panel-heading">
              <h2 id="today-schedule-heading">Today’s schedule</h2>
              <span className="status-tag">3 classes</span>
            </div>
            <ul className="schedule-preview">
              {classes.map((lesson) => (
                <li key={lesson.course}>
                  <button onClick={() => openAcademics('Schedule')}>
                    <time>{lesson.time}</time>
                    <span className={`overview-stripe tone-${lesson.tone}`} />
                    <span className="lesson-description">
                      <strong>{lesson.course}</strong>
                      <small>{lesson.title}</small>
                    </span>
                    <span className="lesson-room">{lesson.room}</span>
                    <ChevronRight size={14} className="schedule-chevron" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section
            className="overview-panel overview-actions"
            aria-labelledby="quick-actions-heading"
          >
            <div className="panel-heading">
              <h2 id="quick-actions-heading">Quick actions</h2>
              <small className="focus-clock">
                {focusRunning && (
                  <>
                    <span className="status-dot" /> Session in progress
                  </>
                )}{' '}
                <strong>{formatTime(focusTime)}</strong>
              </small>
            </div>
            <div className="overview-action-buttons">
              <button className="surface-button" onClick={toggleFocus}>
                {focusRunning ? <Pause size={15} /> : <Moon size={15} />}
                {focusRunning ? 'Pause focus' : 'Start focus'}
              </button>
              <button
                className="surface-button"
                onClick={() => navigate('Deck')}
              >
                <LayoutGrid size={15} /> Open OmniDeck
              </button>
              <button className="surface-button" onClick={openQuick}>
                <Headphones size={15} /> Media controls
              </button>
            </div>
          </section>
        </div>

        <div className="overview-column">
          <section
            className="overview-panel"
            aria-labelledby="assignments-heading"
          >
            <div className="panel-heading">
              <h2 id="assignments-heading">Assignments</h2>
              <button
                className="status-tag tag-button"
                onClick={() => openAcademics('Assignments')}
              >
                3 upcoming <ChevronRight size={12} />
              </button>
            </div>
            <ul className="overview-assignments">
              {assignments.map((assignment) => (
                <li key={assignment.title}>
                  <button onClick={() => openAcademics('Assignments')}>
                    <ListTodo size={16} className={`tone-${assignment.tone}`} />
                    <span>
                      <strong>{assignment.title}</strong>
                      <small>{assignment.course}</small>
                    </span>
                    <span
                      className={`status-tag ${assignment.tone === 'amber' ? 'attention-tag' : ''}`}
                    >
                      {assignment.deadline}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <section
            className="overview-panel overview-tutor"
            aria-labelledby="tutor-heading"
          >
            <div className="panel-heading">
              <h2 id="tutor-heading">OmniTutor</h2>
            </div>
            <div className="tutor-preview">
              <span className="subject-icon">
                <BookOpen size={20} />
              </span>
              <span>
                <strong>Review a recent topic</strong>
                <small>Open the sample session history</small>
              </span>
            </div>
            <button
              className="surface-button accented-button"
              onClick={() => navigate('OmniTutor')}
            >
              <Play size={14} /> Open OmniTutor
            </button>
          </section>

          <section
            className="overview-panel overview-legion"
            aria-labelledby="legion-heading"
          >
            <div className="panel-heading">
              <h2 id="legion-heading">Legion 7i</h2>
              <button
                className="status-tag positive-tag tag-button"
                onClick={() => navigate('Legion')}
              >
                {profile} <ChevronRight size={12} />
              </button>
            </div>
            <div className="overview-metrics">
              <span>
                <small>CPU</small>
                <strong>{native ? '—' : '48°C'}</strong>
                <i
                  className="overview-meter"
                  aria-hidden="true"
                  style={{ '--level': native ? '0%' : '48%' } as CSSProperties}
                />
              </span>
              <span>
                <small>GPU</small>
                <strong>{native ? '—' : '42°C'}</strong>
                <i
                  className="overview-meter"
                  aria-hidden="true"
                  style={{ '--level': native ? '0%' : '42%' } as CSSProperties}
                />
              </span>
              <span>
                <BatteryIcon size={16} />
                <strong>{battery ? `${battery.percent}%` : '—'}</strong>
              </span>
            </div>
          </section>
        </div>
      </div>
      <footer className="overview-footer">
        <span>
          <span className="status-dot" /> Sample data
        </span>
        <button onClick={() => navigate('Settings')}>
          Workspace preferences <ArrowDownRight size={13} />
        </button>
      </footer>
    </div>
  )
}
