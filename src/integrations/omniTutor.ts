export const tutorModes = [
  'Concept lesson',
  'Practice problems',
  'Quick review',
] as const
export type TutorMode = (typeof tutorModes)[number]

type TutorSession = {
  topic: string
  mode: TutorMode
  questions: readonly string[]
}

type TutorAdapter = {
  connection: 'local-demo'
  start: (topic: string, mode: TutorMode) => TutorSession
  addQuestion: (session: TutorSession, question: string) => TutorSession
}

// A local boundary for the prototype. The existing OmniTutor app has no
// connection configured here, and this adapter sends or persists no content.
export const demoTutor: TutorAdapter = {
  connection: 'local-demo',
  start: (topic, mode) => ({
    topic: topic.trim() || 'Kirchhoff’s laws',
    mode,
    questions: [],
  }),
  addQuestion: (session, question) => {
    const trimmed = question.trim()
    return trimmed
      ? { ...session, questions: [...session.questions, trimmed] }
      : session
  },
}
