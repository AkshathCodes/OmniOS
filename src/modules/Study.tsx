import { useMemo, useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Bot,
  CalendarDays,
  Check,
  ChevronDown,
  CircleHelp,
  Clock3,
  FileText,
  GraduationCap,
  MessageSquare,
  Info,
  Play,
  Plus,
  Send,
  Sparkles,
  Target,
} from 'lucide-react'
import {
  demoTutor,
  tutorModes,
  type TutorMode,
} from '../integrations/omniTutor'
import './study.css'
import './tutor.css'
import './academics.css'

type ViewProps = {
  notify: (message: string) => void
  navigate: (tab: string) => void
}
type AcademicSection = 'Today' | 'Assignments' | 'Schedule' | 'Courses'
type AcademicProps = ViewProps & { initialSection?: AcademicSection }

const lessons = [
  {
    title: 'Kirchhoff’s laws',
    course: 'ECE 230',
    time: 'Today · 24 min',
    color: 'violet',
  },
  {
    title: 'Pointers & memory',
    course: 'CS 300',
    time: 'Yesterday · 18 min',
    color: 'blue',
  },
  {
    title: 'Linear algebra review',
    course: 'MATH 234',
    time: 'Nov 29 · 31 min',
    color: 'amber',
  },
]

export function TutorView({ notify, navigate }: ViewProps) {
  const [mode, setMode] = useState<TutorMode>('Concept lesson')
  const [topic, setTopic] = useState('')
  const [question, setQuestion] = useState('')
  const [session, setSession] = useState<ReturnType<
    typeof demoTutor.start
  > | null>(null)
  const messages = session?.questions ?? []

  const start = (subject = topic) => {
    const next = demoTutor.start(subject, mode)
    setTopic(next.topic)
    setSession((previous) =>
      previous?.topic === next.topic && previous.mode === next.mode
        ? previous
        : next,
    )
    notify('Demo tutoring session ready')
  }

  const ask = () => {
    if (!question.trim()) return
    setSession((previous) =>
      demoTutor.addQuestion(previous ?? demoTutor.start(topic, mode), question),
    )
    setQuestion('')
    notify('Question added to the local demo session')
  }

  return (
    <section className="study-view tutor-view">
      <header className="study-heading">
        <div className="study-heading-copy">
          <div className="study-eyebrow">
            <span className="study-live-dot" /> LEARNING STUDIO
          </div>
          <h1>OmniTutor</h1>
          <p>Your space to understand, practice, and make ideas stick.</p>
        </div>
        <button
          className="study-button study-button-quiet"
          onClick={() => navigate('Academics')}
        >
          <GraduationCap size={16} /> Course materials{' '}
          <ArrowUpRight size={14} />
        </button>
      </header>

      <div className="tutor-grid">
        <article className="study-panel tutor-start-panel">
          <div className="panel-topline">
            <span className="panel-icon purple">
              <Sparkles size={17} />
            </span>
            <span className="study-kicker">NEW SESSION</span>
            <span className="demo-tag">LOCAL DEMO</span>
          </div>
          <h2>{session ? 'Session ready' : 'What are you working on?'}</h2>
          <p className="panel-description">
            {session
              ? 'Add a question to your demo session.'
              : 'Choose a topic and a teaching style to preview a session.'}
          </p>
          <label className="study-label" htmlFor="tutor-topic">
            TOPIC OR QUESTION
          </label>
          <div className="study-input-wrap">
            <BookOpen size={16} />
            <input
              id="tutor-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="e.g. Kirchhoff’s current law"
              onKeyDown={(e) => e.key === 'Enter' && start()}
            />
          </div>
          <label className="study-label">LEARNING MODE</label>
          <div className="mode-options">
            {tutorModes.map((item) => (
              <button
                key={item}
                className={`mode-option ${mode === item ? 'selected' : ''}`}
                aria-pressed={mode === item}
                onClick={() => setMode(item)}
              >
                {item === 'Concept lesson' ? (
                  <Sparkles size={15} />
                ) : item === 'Practice problems' ? (
                  <Target size={15} />
                ) : (
                  <Clock3 size={15} />
                )}
                <span>{item}</span>
                {mode === item && <Check size={14} />}
              </button>
            ))}
          </div>
          <button
            className="study-button study-button-primary start-session"
            onClick={() => start()}
          >
            <Play size={16} fill="currentColor" />{' '}
            {session ? 'Continue session' : 'Start learning'} <span>↗</span>
          </button>
          <div className="study-footnote">
            <Info size={14} /> Screen capture is unavailable in this
            preview.
          </div>
        </article>

        <article className="study-panel tutor-side-panel">
          <div className="panel-topline">
            <span className="panel-icon slate">
              <Clock3 size={16} />
            </span>
            <span className="study-kicker">PICK UP WHERE YOU LEFT OFF</span>
            <span className="demo-tag">SAMPLE</span>
          </div>
          <div className="concept-preview">
            <div className="concept-preview-head">
              <div><span className="study-kicker">GUIDED DRAWING · PREVIEW</span><h3>Cache address breakdown</h3></div>
              <span className="concept-chip">Address fields</span>
            </div>
            <div className="address-map" aria-label="Address fields: tag, set index, and offset">
              <span>Tag</span><i /><span>Set index</span><i /><span>Offset</span>
            </div>
            <div className="concept-caption"><Sparkles size={13} /> Illustrative learning visual</div>
          </div>
          <div className="recent-sessions-title"><span className="study-kicker">RECENT SESSIONS</span><span>3 samples</span></div>
          {lessons.map((lesson, index) => (
            <button
              className="lesson-row"
              key={lesson.title}
              onClick={() => start(lesson.title)}
            >
              <span className={`lesson-mark ${lesson.color}`}>
                {index === 0 ? (
                  <BookOpen size={16} />
                ) : index === 1 ? (
                  <FileText size={16} />
                ) : (
                  <GraduationCap size={16} />
                )}
              </span>
              <span className="lesson-info">
                <strong>{lesson.title}</strong>
                <small>
                  {lesson.course} <i>·</i> {lesson.time}
                </small>
              </span>
              <ArrowUpRight size={15} className="row-arrow" />
            </button>
          ))}
        </article>

        <article className="study-panel tutor-chat-panel">
          <div className="chat-context">
            <span className="panel-icon purple">
              <Bot size={17} />
            </span>
            <div>
              <strong>{session?.topic ?? 'Ask a quick question'}</strong>
              <small>
                {session
                  ? `${session.mode} · local demo session`
                  : 'Start with a question, then choose a session when you’re ready.'}
              </small>
            </div>
            <span className="demo-tag">DEMO</span>
          </div>
          {messages.length > 0 && (
            <div className="chat-messages">
              {messages.map((m, i) => (
                <div className="chat-bubble" key={`${m}-${i}`}>
                  {m}
                </div>
              ))}
              <div className="tutor-placeholder-answer">
                <Sparkles size={14} /> Questions stay in this session. Tutor
                responses are unavailable in the demo.
              </div>
            </div>
          )}
          <div className="chat-composer">
            <MessageSquare size={16} />
            <input
              aria-label="Tutor question"
              maxLength={1500}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about a concept…"
              onKeyDown={(e) => e.key === 'Enter' && ask()}
            />
            <button
              onClick={ask}
              aria-label="Add question"
              disabled={!question.trim()}
            >
              <Send size={16} />
            </button>
          </div>
        </article>
      </div>
    </section>
  )
}

const assignments = [
  {
    id: 'ece252-ps8',
    name: 'Problem Set 8',
    course: 'ECE 252 · Introduction to Computer Engineering',
    due: 'Today, 11:59 PM',
    days: 'Due today',
    urgency: 'urgent',
    type: 'Problem set',
  },
  {
    id: 'cs400-hash-lab',
    name: 'Hash Tables Lab',
    course: 'COMP SCI 400 · Programming III',
    due: 'Tue, Dec 8 · 5:00 PM',
    days: '1 day left',
    urgency: 'soon',
    type: 'Lab',
  },
  {
    id: 'math340-midterm-review',
    name: 'Midterm Review',
    course: 'MATH 340 · Elementary Matrix & Linear Algebra',
    due: 'Thu, Dec 10 · 9:00 AM',
    days: '3 days left',
    urgency: '',
    type: 'Study task',
  },
]

const schedule = [
  {
    id: 'ece252-mon',
    day: 'Mon',
    start: 11,
    time: '11:00 AM',
    end: '11:50 AM',
    title: 'Introduction to Computer Engineering',
    code: 'ECE 252',
    kind: 'Lecture',
    room: 'Engineering Hall 1800',
    color: 'purple',
  },
  {
    id: 'cs400-tue',
    day: 'Tue',
    start: 13,
    time: '1:20 PM',
    end: '2:10 PM',
    title: 'Programming III',
    code: 'COMP SCI 400',
    kind: 'Lecture',
    room: 'Computer Sciences 1240',
    color: 'blue',
  },
  {
    id: 'math340-mon',
    day: 'Mon',
    start: 15,
    time: '3:30 PM',
    end: '4:20 PM',
    title: 'Elementary Matrix & Linear Algebra',
    code: 'MATH 340',
    kind: 'Lecture',
    room: 'Van Vleck B130',
    color: 'amber',
  },
  {
    id: 'ece252-wed', day: 'Wed', start: 11, time: '11:00 AM', end: '11:50 AM',
    title: 'Introduction to Computer Engineering', code: 'ECE 252', kind: 'Lecture',
    room: 'Engineering Hall 1800', color: 'purple',
  },
  {
    id: 'cs400-thu', day: 'Thu', start: 13, time: '1:20 PM', end: '2:10 PM',
    title: 'Programming III', code: 'COMP SCI 400', kind: 'Lecture',
    room: 'Computer Sciences 1240', color: 'blue',
  },
  {
    id: 'math340-wed', day: 'Wed', start: 15, time: '3:30 PM', end: '4:20 PM',
    title: 'Elementary Matrix & Linear Algebra', code: 'MATH 340', kind: 'Lecture',
    room: 'Van Vleck B130', color: 'amber',
  },
  {
    id: 'ece252-fri', day: 'Fri', start: 11, time: '11:00 AM', end: '11:50 AM',
    title: 'Introduction to Computer Engineering', code: 'ECE 252', kind: 'Lecture',
    room: 'Engineering Hall 1800', color: 'purple',
  },
]

const courses = [
  {
    code: 'ECE 252',
    name: 'Introduction to Computer Engineering',
    instructor: 'Electrical & Computer Engineering',
    color: 'purple-stripe',
  },
  {
    code: 'COMP SCI 400',
    name: 'Programming III',
    instructor: 'Computer Sciences',
    color: 'blue-stripe',
  },
  {
    code: 'MATH 340',
    name: 'Elementary Matrix & Linear Algebra',
    instructor: 'Mathematics',
    color: 'amber-stripe',
  },
]

const completionKey = 'omnios-academics-completed-v1'
const validAssignmentIds = new Set(assignments.map((item) => item.id))

function readCompletedAssignments(): string[] {
  try {
    const value: unknown = JSON.parse(
      localStorage.getItem(completionKey) ?? '[]',
    )
    if (!Array.isArray(value)) return []
    return [
      ...new Set(
        value.filter(
          (id): id is string =>
            typeof id === 'string' && validAssignmentIds.has(id),
        ),
      ),
    ]
  } catch {
    return []
  }
}

export function AcademicsView({
  notify,
  navigate,
  initialSection = 'Today',
}: AcademicProps) {
  const [filter, setFilter] = useState('Upcoming')
  const [done, setDone] = useState<string[]>(readCompletedAssignments)
  const [tab, setTab] = useState<AcademicSection>(initialSection)
  const [selectedMeetingId, setSelectedMeetingId] = useState(schedule[0].id)
  const selectedMeeting =
    schedule.find((meeting) => meeting.id === selectedMeetingId) ?? schedule[0]
  const visible = useMemo(() => {
    const rows =
      filter === 'Upcoming'
        ? assignments.filter((x) => !done.includes(x.id))
        : filter === 'Completed'
          ? assignments.filter((x) => done.includes(x.id))
          : assignments
    return tab === 'Today' ? rows.slice(0, 2) : rows
  }, [filter, done, tab])

  const changeSection = (section: AcademicSection) => {
    setTab(section)
    setFilter('Upcoming')
  }

  const markDone = (id: string) => {
    const next = done.includes(id)
      ? done.filter((item) => item !== id)
      : [...done, id]
    setDone(next)
    try {
      localStorage.setItem(
        completionKey,
        JSON.stringify(next.filter((item) => validAssignmentIds.has(item))),
      )
      notify('Saved this demo task status on this device')
    } catch {
      notify(
        'Updated task status for this visit; browser storage is unavailable',
      )
    }
  }

  const assignmentRows = (rows: typeof assignments) =>
    rows.length ? (
      rows.map((item) => (
        <div className="assignment-row" key={item.id}>
          <button
            className={`task-check ${done.includes(item.id) ? 'checked' : ''}`}
            aria-label={`Mark ${item.name} ${done.includes(item.id) ? 'incomplete' : 'complete'}`}
            onClick={() => markDone(item.id)}
          >
            {done.includes(item.id) && <Check size={13} />}
          </button>
          <div className="assignment-info">
            <strong className={done.includes(item.id) ? 'struck' : ''}>
              {item.name}
            </strong>
            <small>{item.course}</small>
          </div>
          <span className="assignment-type">{item.type}</span>
          <div className={`assignment-due ${item.urgency}`}>
            <strong>{done.includes(item.id) ? 'Completed' : item.days}</strong>
            <small>{item.due}</small>
          </div>
          <button
            className="assignment-open"
            aria-label={`Open ${item.name}`}
            onClick={() => notify('Canvas links are unavailable in this demo')}
          >
            <ArrowUpRight size={15} />
          </button>
        </div>
      ))
    ) : (
      <div className="empty-state">
        <Check size={18} /> No assignments in this view.
      </div>
    )

  return (
    <section className="study-view academics-view">
      <header className="study-heading academics-heading">
        <div className="study-heading-copy">
          <div className="study-eyebrow">
            <span className="study-live-dot gold" /> UW–MADISON · MONDAY,
            DECEMBER 7
          </div>
          <h1>Academics</h1>
          <p>
            A clear view of what’s next, so you can focus on the work that
            matters.
          </p>
        </div>
        <div className="data-source-pill">
          <span className="source-dot" /> Demo data{' '}
          <span className="source-divider" /> Canvas unavailable
        </div>
      </header>

      <nav className="academics-tabs" aria-label="Academic views">
        {(['Today', 'Assignments', 'Schedule', 'Courses'] as const).map(
          (section) => (
            <button
              key={section}
              className={tab === section ? 'active' : ''}
              onClick={() => changeSection(section)}
            >
              {section}
              {section === 'Assignments' && (
                <span className="tab-count">
                  {assignments.length - done.length}
                </span>
              )}
            </button>
          ),
        )}
      </nav>

      {tab === 'Today' && (
        <div className="academics-main-grid">
          <div className="academics-primary-column">
            <article className="study-panel next-class-card">
              <div className="next-class-meta">
                <span className="study-kicker">NEXT CLASS · TODAY</span>
                <span className="live-label">
                  <span /> IN 36 MIN
                </span>
              </div>
              <div className="class-main">
                <div className="class-time-block">
                  <strong>11:00</strong>
                  <span>AM</span>
                </div>
                <div className="class-details">
                  <h2>Introduction to Computer Engineering</h2>
                  <p>
                    <span className="course-code">ECE 252</span>
                    <i>·</i> Lecture <i>·</i> In person
                  </p>
                </div>
                <button
                  className="calendar-chip"
                  onClick={() => changeSection('Schedule')}
                >
                  <CalendarDays size={16} /> Mon, Dec 7{' '}
                  <ChevronDown size={14} />
                </button>
              </div>
              <div className="class-footer">
                <span>
                  <Clock3 size={14} /> 11:00–11:50 AM
                </span>
                <span>
                  <span className="location-pin">⌖</span> Engineering Hall 1800
                </span>
                <button onClick={() => changeSection('Schedule')}>
                  View schedule <ArrowUpRight size={13} />
                </button>
              </div>
              <div className="class-timeline">
                <span className="timeline-fill" />
              </div>
            </article>
            <article className="study-panel assignments-panel">
              <div className="section-title-row">
                <div>
                  <div className="study-kicker">YOUR COURSEWORK</div>
                  <h2>Coming up</h2>
                </div>
                <button
                  className="study-button study-button-quiet compact"
                  onClick={() => changeSection('Assignments')}
                >
                  All assignments <ArrowUpRight size={14} />
                </button>
              </div>
              <div className="assignment-list">{assignmentRows(visible)}</div>
              <div className="assignment-note">
                <CircleHelp size={14} /> Local demo tasks · Completion is saved
                in this browser.
              </div>
            </article>
          </div>
          <aside className="academics-side-column">
            <article className="study-panel focus-card">
              <div className="panel-topline">
                <span className="panel-icon purple">
                  <Target size={17} />
                </span>
                <span className="study-kicker">STUDY PRIORITY</span>
              </div>
              <h3>
                Start ECE 252
                <br />
                Problem Set 8
              </h3>
              <p>Due tonight · Suggested focus: 45 min</p>
              <div className="priority-meter">
                <i />
                <i />
                <i />
                <i />
                <i className="empty" />
                <i className="empty" />
                <i className="empty" />
                <i className="empty" />
              </div>
              <div className="priority-label">
                <span>HIGH PRIORITY</span>
                <span>1 OF 3</span>
              </div>
              <button
                className="study-button study-button-primary priority-button"
                onClick={() => navigate('OmniTutor')}
              >
                <Sparkles size={15} /> Study with OmniTutor{' '}
                <ArrowUpRight size={14} />
              </button>
            </article>
            <article className="study-panel week-card">
              <div className="section-title-row week-head">
                <div>
                  <div className="study-kicker">THIS WEEK</div>
                  <h3>Dec 7 — 13</h3>
                </div>
                <button
                  className="icon-button"
                  aria-label="Open schedule"
                  onClick={() => changeSection('Schedule')}
                >
                  <ArrowUpRight size={15} />
                </button>
              </div>
              <div className="week-days">
                {[
                  { d: 'M', n: '7' },
                  { d: 'T', n: '8', dot: true },
                  { d: 'W', n: '9' },
                  { d: 'T', n: '10', dot: true },
                  { d: 'F', n: '11' },
                  { d: 'S', n: '12' },
                  { d: 'S', n: '13' },
                ].map((day, i) => (
                  <button
                    key={i}
                    className={`${i === 0 ? 'today' : ''} ${i === 3 ? 'selected' : ''}`}
                    onClick={() => changeSection('Schedule')}
                  >
                    <small>{day.d}</small>
                    <strong>{day.n}</strong>
                    {day.dot && <i />}
                  </button>
                ))}
              </div>
              <div className="week-summary">
                <span className="week-legend" /> 2 deadlines this week{' '}
                <span>·</span> 3 classes today
              </div>
            </article>
            <article className="study-panel course-card">
              <div className="section-title-row course-head">
                <div>
                  <div className="study-kicker">YOUR COURSES</div>
                  <h3>Fall 2026</h3>
                </div>
                <button
                  className="icon-button"
                  aria-label="View courses"
                  onClick={() => changeSection('Courses')}
                >
                  <ArrowUpRight size={15} />
                </button>
              </div>
              {courses.map((course) => (
                <button
                  className="course-row"
                  key={course.code}
                  onClick={() => changeSection('Courses')}
                >
                  <span className={`course-stripe ${course.color}`} />
                  <span>
                    <strong>{course.code}</strong>
                    <small>{course.name}</small>
                  </span>
                  <span className="course-grade">—</span>
                </button>
              ))}
            </article>
          </aside>
        </div>
      )}

      {tab === 'Assignments' && (
        <div className="study-panel assignments-panel section-panel">
          <div className="section-title-row">
            <div>
              <div className="study-kicker">DECEMBER 7–10</div>
              <h2>Assignments & study tasks</h2>
            </div>
            <span className="data-source-pill">
              <span className="source-dot" /> Local demo
            </span>
          </div>
          <div className="assignment-toolbar">
            <div className="assignment-filters">
              {['Upcoming', 'All', 'Completed'].map((item) => (
                <button
                  key={item}
                  className={filter === item ? 'active' : ''}
                  onClick={() => setFilter(item)}
                >
                  {item}
                </button>
              ))}
            </div>
            <span className="assignment-storage-note">
              Status stays on this device
            </span>
          </div>
          <div className="assignment-list">{assignmentRows(visible)}</div>
          <div className="assignment-note">
            <CircleHelp size={14} /> Demo assignments only. Original Canvas
            pages and submissions are unavailable.
          </div>
        </div>
      )}

      {tab === 'Schedule' && (
        <div className="study-panel section-panel schedule-panel">
          <div className="schedule-view-heading">
            <div>
              <div className="study-kicker">WEEK OF DECEMBER 7, 2026</div>
              <h2>Weekly timetable</h2>
            </div>
            <span className="schedule-source-label"><span className="source-dot" /> SAMPLE SCHEDULE</span>
          </div>
          <div className="schedule-layout">
            <div className="weekly-timetable" aria-label="Sample weekly class timetable">
              <div className="timetable-corner"><CalendarDays size={14} /></div>
              {['Mon 7', 'Tue 8', 'Wed 9', 'Thu 10', 'Fri 11'].map((day) => (
                <div className="timetable-day" key={day}><strong>{day.split(' ')[0]}</strong><span>DEC {day.split(' ')[1]}</span></div>
              ))}
              {Array.from({ length: 9 }, (_, i) => {
                const hour = i + 8
                return <div className="timetable-hour" style={{ gridColumn: 1, gridRow: i + 2 }} key={hour}>{hour <= 12 ? hour : hour - 12}{hour < 12 ? ' AM' : ' PM'}</div>
              })}
              {schedule.map((meeting) => {
                const dayColumn = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].indexOf(meeting.day) + 2
                const row = meeting.start - 8 + 2
                return <button
                  key={meeting.id}
                  className={`timetable-event ${meeting.color} ${selectedMeetingId === meeting.id ? 'selected' : ''}`}
                  style={{ gridColumn: dayColumn, gridRow: `${row} / span 1` }}
                  onClick={() => setSelectedMeetingId(meeting.id)}
                  aria-pressed={selectedMeetingId === meeting.id}
                  aria-label={`${meeting.code}, ${meeting.day}, ${meeting.time}`}
                ><strong>{meeting.code}</strong><span>{meeting.time}</span></button>
              })}
            </div>
            <aside className="schedule-detail-column">
              <article className="schedule-detail-card">
                <div className="detail-card-heading"><span className="study-kicker">SELECTED CLASS</span><span className={`schedule-marker ${selectedMeeting.color}`} /></div>
                <h3>{selectedMeeting.code} · {selectedMeeting.title}</h3>
                <p>{selectedMeeting.day}, Dec {selectedMeeting.day === 'Mon' ? '7' : selectedMeeting.day === 'Tue' ? '8' : selectedMeeting.day === 'Wed' ? '9' : selectedMeeting.day === 'Thu' ? '10' : '11'} · {selectedMeeting.time}–{selectedMeeting.end}</p>
                <p className="detail-room">⌖ {selectedMeeting.room}</p>
                <span className="class-type-chip">{selectedMeeting.kind} · Sample schedule</span>
              </article>
              <article className="schedule-detail-card assignment-detail-card">
                <div className="detail-card-heading"><span className="study-kicker">ASSIGNMENT DETAIL</span><span className="deadline-chip">DUE TODAY</span></div>
                <h3>Problem Set 8</h3>
                <p>Today, 11:59 PM · ECE 252</p>
                <p>Sample task · Not submitted</p>
                <div className="detail-actions"><button className="study-button study-button-quiet compact" onClick={() => notify('Canvas links are unavailable in this demo')}><ArrowUpRight size={13} /> Canvas unavailable</button><button className="study-button study-button-primary compact" onClick={() => navigate('OmniTutor')}><BookOpen size={13} /> Plan study</button></div>
              </article>
            </aside>
          </div>
          <div className="assignment-note"><CircleHelp size={14} /> Weekly meetings are illustrative sample content; Canvas and calendar are not connected.</div>
        </div>
      )}

      {tab === 'Courses' && (
        <div className="study-panel section-panel courses-panel">
          <div className="section-title-row">
            <div>
              <div className="study-kicker">UW–MADISON · FALL 2026</div>
              <h2>Your courses</h2>
            </div>
            <span className="data-source-pill">
              <span className="source-dot" /> Sample courses
            </span>
          </div>
          <div className="course-grid">
            {courses.map((course) => (
              <article className="course-detail-card" key={course.code}>
                <span className={`course-stripe ${course.color}`} />
                <span className="course-detail-code">{course.code}</span>
                <h3>{course.name}</h3>
                <p>{course.instructor}</p>
                <div className="course-detail-footer">
                  <span>Grade</span>
                  <strong>Unavailable</strong>
                </div>
                <button
                  onClick={() => notify('Course materials are not connected')}
                >
                  Course materials unavailable <ArrowUpRight size={14} />
                </button>
              </article>
            ))}
          </div>
          <div className="assignment-note">
            <CircleHelp size={14} /> Course roster and grades are illustrative
            sample content.
          </div>
        </div>
      )}
      <div className="study-demo-foot">
        <span>
          <span className="source-dot" /> DEMO WORKSPACE
        </span>
        <span>
          Sample academic information · Canvas and calendar unavailable
        </span>
        <button onClick={() => navigate('Settings')}>
          Integration settings <ArrowUpRight size={13} />
        </button>
      </div>
    </section>
  )
}
