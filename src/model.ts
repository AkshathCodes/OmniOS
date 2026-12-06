import {
  AppWindow,
  BookOpen,
  Command,
  Cpu,
  GraduationCap,
  LayoutDashboard,
  LayoutGrid,
  ListTodo,
  Music2,
  Settings2,
  Timer,
  Workflow,
  Zap,
} from 'lucide-react'

export const tabs = [
  { name: 'Overview', icon: LayoutDashboard, group: 'Workspace' },
  { name: 'OmniTutor', icon: BookOpen, group: 'Workspace' },
  { name: 'Academics', icon: GraduationCap, group: 'Workspace' },
  { name: 'Legion', icon: Cpu, group: 'System' },
  { name: 'Deck', icon: LayoutGrid, group: 'System' },
  { name: 'Automation', icon: Workflow, group: 'System' },
  { name: 'Apps', icon: AppWindow, group: 'System' },
  { name: 'Settings', icon: Settings2, group: 'System' },
] as const

export type Tab = (typeof tabs)[number]['name']
export type ShellMode = 'collapsed' | 'quick' | 'dashboard'
export type Preferences = {
  theme: 'dark' | 'light' | 'oled' | 'system'
  accent: string
  reducedMotion: boolean
  pinned: boolean
  dnd: boolean
  width: 'compact' | 'standard' | 'wide'
  clickOutside: boolean
  fullscreen: boolean
}

export const defaultPreferences: Preferences = {
  theme: 'dark',
  accent: '#aa91ff',
  reducedMotion: false,
  pinned: false,
  dnd: false,
  width: 'standard',
  clickOutside: true,
  fullscreen: true,
}

export function loadPreferences(): Preferences {
  const stored = readLocal('omnios.preferences')
  if (!stored || typeof stored !== 'object') return defaultPreferences
  const values = stored as Record<string, unknown>
  return {
    theme:
      values.theme === 'light' ||
      values.theme === 'oled' ||
      values.theme === 'system'
        ? values.theme
        : defaultPreferences.theme,
    accent:
      typeof values.accent === 'string' && /^#[a-f\d]{6}$/i.test(values.accent)
        ? values.accent
        : defaultPreferences.accent,
    reducedMotion: values.reducedMotion === true,
    pinned: values.pinned === true,
    dnd: values.dnd === true,
    width:
      values.width === 'compact' || values.width === 'wide'
        ? values.width
        : defaultPreferences.width,
    clickOutside: values.clickOutside !== false,
    fullscreen: values.fullscreen !== false,
  }
}

export function readLocal(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as unknown
  } catch {
    return null
  }
}

export function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // The current session remains usable when browser storage is unavailable.
  }
}

export const commands = [
  {
    id: 'overview',
    label: 'Open Overview',
    detail: 'Workspace',
    icon: LayoutDashboard,
    tab: 'Overview',
  },
  {
    id: 'tutor',
    label: 'Open OmniTutor',
    detail: 'Workspace',
    icon: BookOpen,
    tab: 'OmniTutor',
  },
  {
    id: 'academics',
    label: 'View class schedule',
    detail: 'Academics',
    icon: GraduationCap,
    tab: 'Academics',
  },
  {
    id: 'assignments',
    label: 'Find assignments',
    detail: 'Academics',
    icon: ListTodo,
    tab: 'Academics',
  },
  {
    id: 'legion',
    label: 'Open Legion controls',
    detail: 'System',
    icon: Cpu,
    tab: 'Legion',
  },
  {
    id: 'deck',
    label: 'Open OmniDeck',
    detail: 'System',
    icon: LayoutGrid,
    tab: 'Deck',
  },
  {
    id: 'automation',
    label: 'Open Automation',
    detail: 'System',
    icon: Workflow,
    tab: 'Automation',
  },
  {
    id: 'apps',
    label: 'Open Apps',
    detail: 'System',
    icon: AppWindow,
    tab: 'Apps',
  },
  {
    id: 'settings',
    label: 'Open Settings',
    detail: 'System',
    icon: Settings2,
    tab: 'Settings',
  },
  { id: 'focus', label: 'Start or pause focus', detail: 'Action', icon: Timer },
  {
    id: 'media',
    label: 'Play or pause demo media',
    detail: 'Action',
    icon: Music2,
  },
  {
    id: 'notification',
    label: 'Preview class reminder',
    detail: 'Action',
    icon: Zap,
  },
  {
    id: 'controls',
    label: 'Open quick controls',
    detail: 'Shell',
    icon: Command,
  },
] satisfies {
  id: string
  label: string
  detail: string
  icon: typeof BookOpen
  tab?: Tab
}[]

export function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`
}

export const tracks = [
  {
    name: 'Weightless',
    artist: 'Ambient Study',
    duration: 213,
    color: 'violet',
  },
  { name: 'Afterglow', artist: 'Focus Sessions', duration: 184, color: 'blue' },
  { name: 'Blue Hour', artist: 'Ambient Study', duration: 242, color: 'green' },
]
