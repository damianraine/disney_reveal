export type StepId =
  | 'welcome'
  | 'password'
  | 'q1'
  | 'q2'
  | 'q3'
  | 'wait'
  | 'video'

export const STEP_ORDER: StepId[] = [
  'welcome',
  'password',
  'q1',
  'q2',
  'q3',
  'wait',
  'video',
]

export const STORAGE_KEY = 'secret-surprise-progress-v1'

export const LOCKOUT_SECONDS = 10

export const PASSWORD_NORMALIZED = 'MICKEY'

export type Question = {
  id: StepId
  prompt: string
  options: { id: string; label: string }[]
  correctId: string
}

export const QUESTIONS: Question[] = [
  {
    id: 'q1',
    prompt: "Joey's middle name also belongs to someone else. Who?",
    options: [
      { id: 'granddad', label: 'Granddad' },
      { id: 'teacher', label: 'His school teacher' },
      { id: 'binman', label: 'The bin man' },
    ],
    correctId: 'granddad',
  },
  {
    id: 'q2',
    prompt: 'Indie-Rose likes putting her hands in the air, and then...',
    options: [
      { id: 'tickets', label: 'Tickets in the middle' },
      { id: 'scratch', label: 'Scratch her feet' },
      { id: 'fart', label: 'Fart' },
    ],
    correctId: 'tickets',
  },
  {
    id: 'q3',
    prompt: "Jasmine's piano teacher is called...",
    options: [
      { id: 'ed', label: 'Ed' },
      { id: 'bill', label: 'Bill' },
      { id: 'bob', label: 'Bob' },
    ],
    correctId: 'ed',
  },
]

export const LETTER_ROWS = [
  ['A', 'B', 'C', 'D', 'E', 'F'],
  ['G', 'H', 'I', 'J', 'K', 'L'],
  ['M', 'N', 'O', 'P', 'Q', 'R'],
  ['S', 'T', 'U', 'V', 'W', 'X'],
  ['Y', 'Z'],
]