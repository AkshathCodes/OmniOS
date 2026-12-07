import { useState, type FormEvent, type ReactNode } from 'react'
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  Clock3,
  Command,
  Cpu,
  Gamepad2,
  Layers3,
  ListPlus,
  MoreHorizontal,
  Play,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Workflow,
  X,
  Zap,
} from 'lucide-react'
import { commands, readLocal, writeLocal } from '../model'
import './workflows.css'

type ViewProps = {
  notify: (message: string) => void
  navigate: (tab: string) => void
  runCommand: (id: string) => void
}
type CommandId = (typeof commands)[number]['id']
const DECK_KEY = 'omnios.deck.commands'
const DEFAULT_DECK: CommandId[] = [
  'focus',
  'academics',
  'legion',
  'notification',
]
const deckCommands = commands.filter((command) => command.id !== 'deck')
function loadDeck(): CommandId[] {
  const value = readLocal(DECK_KEY)
  if (!Array.isArray(value)) return DEFAULT_DECK
  return [
    ...new Set(
      value.filter(
        (id): id is CommandId =>
          typeof id === 'string' &&
          deckCommands.some((command) => command.id === id),
      ),
    ),
  ]
}

function SectionHeading({
  eyebrow,
  title,
  detail,
  action,
  primary = false,
}: {
  eyebrow: string
  title: string
  detail?: string
  action?: ReactNode
  primary?: boolean
}) {
  const Title = primary ? 'h1' : 'h2'
  return (
    <div className="wf-heading">
      <div>
        <div className="wf-eyebrow">{eyebrow}</div>
        <Title>{title}</Title>
        {detail && <p>{detail}</p>}
      </div>
      {action}
    </div>
  )
}

export function DeckView({ notify, navigate, runCommand }: ViewProps) {
  const [pinned, setPinned] = useState(loadDeck)
  const [selected, setSelected] = useState<CommandId | null>(() => pinned[0] ?? null)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [lastRun, setLastRun] = useState('No command run this session')
  const registry = deckCommands
  const update = (next: CommandId[]) => {
    setPinned(next)
    writeLocal(DECK_KEY, next)
  }
  const launch = (id: CommandId) => {
    const command = commands.find((item) => item.id === id)
    if (!command) return
    runCommand(id)
    setLastRun(`Ran “${command.label}”`)
    notify(`OmniDeck: ${command.label}`)
  }
  const remove = (id: CommandId) => {
    const next = pinned.filter((item) => item !== id)
    update(next)
    if (selected === id) setSelected(next[0] ?? null)
  }
  const selectedCommand = commands.find((command) => command.id === selected)
  return (
    <section className="wf-page" data-testid="deck-view">
      <SectionHeading
        primary
        eyebrow="OMNIDECK · COMMANDS"
        title="OmniDeck"
        detail="Pin commands from the local OmniOS registry. Changes are saved on this device."
        action={
          <button
            className="wf-button wf-button--primary"
            data-testid="deck-add-command"
            onClick={() => setPickerOpen((value) => !value)}
          >
            <Plus size={15} />
            {pickerOpen ? 'Close picker' : 'Add command'}
          </button>
        }
      />
      <section className="wf-deck-hero">
        <div className="wf-deck-copy">
          <div className="wf-eyebrow">PERSONAL COMMAND SURFACE</div>
          <h3>Command registry</h3>
          <p>Each tile runs a registered OmniOS action.</p>
          <button
            className="wf-button wf-button--quiet"
            onClick={() => navigate('Automation')}
          >
            <Workflow size={15} /> View automations <ArrowRight size={14} />
          </button>
        </div>
        <div className="wf-deck-summary">
          <div className="wf-summary-icon">
            <Command size={23} />
          </div>
          <strong>{pinned.length} pinned</strong>
          <span>{lastRun}</span>
        </div>
      </section>
      {pickerOpen && (
        <section className="wf-picker" aria-label="Command picker">
          <div className="wf-picker-title">
            <div>
              <strong>Command registry</strong>
              <p>Choose a command to pin to your deck.</p>
            </div>
            <button
              className="wf-icon-button"
              aria-label="Close command picker"
              onClick={() => setPickerOpen(false)}
            >
              <X size={16} />
            </button>
          </div>
          <div className="wf-picker-grid">
            {registry
              .filter((command) => !pinned.includes(command.id))
              .map((command) => {
                const Icon = command.icon
                return (
                  <button
                    className="wf-picker-option"
                    key={command.id}
                    data-testid={`deck-pick-${command.id}`}
                    onClick={() => {
                      update([...pinned, command.id])
                      setSelected(command.id)
                    }}
                  >
                    <Icon size={17} />
                    <span>
                      <strong>{command.label}</strong>
                      <small>{command.detail}</small>
                    </span>
                    <Plus size={14} />
                  </button>
                )
              })}
            {registry.every((command) => pinned.includes(command.id)) && (
              <p className="wf-empty">All available commands are pinned.</p>
            )}
          </div>
        </section>
      )}
      <SectionHeading
        eyebrow="PINNED COMMANDS"
        title="Quick launch"
        action={
          <span className="wf-muted-count">{pinned.length} commands</span>
        }
      />
      {pinned.length ? (
        <div className="wf-deck-layout">
        <section className="wf-deck-panel">
          <div className="wf-panel-head"><h2>Study desk</h2><span>{pinned.length} pinned</span></div>
          <div className="wf-command-grid">
          {pinned.map((id, i) => {
            const command = commands.find((item) => item.id === id)
            if (!command) return null
            const Icon = command.icon
            return (
              <article
                className="wf-command-card"
                key={id}
                data-testid={`deck-command-${id}`}
              >
                <button
                  className={`wf-command-select ${selected === id ? 'is-selected' : ''}`}
                  aria-pressed={selected === id}
                  onClick={() => setSelected(id)}
                >
                  <div
                    className={`wf-command-icon tone-${['violet', 'blue', 'amber', 'mint'][i % 4]}`}
                  >
                    <Icon size={19} />
                  </div>
                  <div className="wf-command-title">{command.label}</div>
                  <div className="wf-command-detail">{command.detail}</div>
                </button>
                <button
                  className="wf-remove-command"
                  aria-label={`Unpin ${command.label}`}
                  title="Unpin command"
                  onClick={() => remove(id)}
                >
                  <X size={13} />
                </button>
                <button className="wf-command-run" onClick={() => launch(id)}>
                  <Play size={12} /> Run <ChevronRight size={14} />
                </button>
              </article>
            )
          })}
          </div>
        </section>
        <aside className="wf-detail-panel" aria-live="polite">
          <div className="wf-panel-head"><h2>Selected key</h2><span className="wf-status-pill">Local action</span></div>
          {selectedCommand ? <>
            <div className="wf-selected-command"><div className="wf-command-icon tone-violet"><selectedCommand.icon size={19}/></div><div><strong>{selectedCommand.label}</strong><span>{selectedCommand.detail}</span></div></div>
            <div className="wf-detail-line"><span>Action</span><strong>{selectedCommand.tab ? `Open ${selectedCommand.tab}` : selectedCommand.label}</strong></div>
            <div className="wf-detail-line"><span>Behavior</span><strong>Runs from local command registry</strong></div>
            <button className="wf-button wf-button--primary wf-detail-run" onClick={() => launch(selectedCommand.id)}><Play size={13}/> Run selected command</button>
          </> : <div className="wf-empty"><Command size={18}/> Select a pinned key to inspect it.</div>}
          <p className="wf-detail-footnote">Commands are local demo actions. No shell or external app launch is configured.</p>
        </aside>
        </div>
      ) : (
        <div className="wf-empty-panel">
          <ListPlus size={20} />
          <strong>Your deck is empty</strong>
          <span>Add commands from the registry to get started.</span>
        </div>
      )}
    </section>
  )
}

type Rule = {
  id: string
  name: string
  trigger: string
  action: string
  enabled: boolean
}
const RULE_KEY = 'omnios.automation.rules'
const DEFAULT_RULES: Rule[] = [
  {
    id: 'focus-reminder',
    name: 'Study block reminder',
    trigger: 'When I choose to run it',
    action: 'Show a local preview message',
    enabled: true,
  },
  {
    id: 'class-reminder',
    name: 'Class reminder preview',
    trigger: 'When I choose to run it',
    action: 'Show a local preview message',
    enabled: false,
  },
]
function loadRules(): Rule[] {
  const value = readLocal(RULE_KEY)
  if (!Array.isArray(value)) return DEFAULT_RULES
  return value.filter(
    (item): item is Rule =>
      !!item &&
      typeof item.id === 'string' &&
      typeof item.name === 'string' &&
      typeof item.trigger === 'string' &&
      typeof item.action === 'string' &&
      typeof item.enabled === 'boolean',
  )
}

export function AutomationView({ notify }: ViewProps) {
  const [rules, setRules] = useState(loadRules)
  const [editorOpen, setEditorOpen] = useState(false)
  const [draftName, setDraftName] = useState('')
  const [result, setResult] = useState('')
  const save = (next: Rule[]) => {
    setRules(next)
    writeLocal(RULE_KEY, next)
  }
  const run = (rule: Rule) => {
    if (!rule.enabled) return
    const message = `Demo run: “${rule.name}” — ${rule.action}.`
    setResult(message)
    notify(message)
  }
  const addRule = (event: FormEvent) => {
    event.preventDefault()
    const name = draftName.trim()
    if (!name) return
    save([
      ...rules,
      {
        id: `local-${Date.now()}`,
        name,
        trigger: 'When I choose to run it',
        action: 'Show a local preview message',
        enabled: true,
      },
    ])
    setDraftName('')
    setEditorOpen(false)
  }
  return (
    <section className="wf-page" data-testid="automation-view">
      <SectionHeading
        primary
        eyebrow="OMNIAUTOMATION · LOCAL RULES"
        title="Automations"
        detail="Manage sample rules stored in this browser. Runs only show a local preview message."
        action={
          <button
            className="wf-button wf-button--primary"
            data-testid="automation-new-rule"
            onClick={() => setEditorOpen((value) => !value)}
          >
            <Plus size={15} />
            {editorOpen ? 'Close editor' : 'New rule'}
          </button>
        }
      />
      <section className="wf-automation-banner">
        <div className="wf-banner-graphic">
          <span className="wf-node node-one">
            <Zap size={15} />
          </span>
          <span className="wf-connector" />
          <span className="wf-node node-two">
            <Workflow size={17} />
          </span>
          <span className="wf-connector" />
          <span className="wf-node node-three">
            <Check size={16} />
          </span>
        </div>
        <div className="wf-banner-text">
          <div className="wf-eyebrow">DEMO MODE</div>
          <h3>Manual rule preview</h3>
          <p>Run a rule to see its preview result.</p>
        </div>
      </section>
      {editorOpen && (
        <form className="wf-rule-editor" onSubmit={addRule}>
          <label htmlFor="wf-rule-name">Rule name</label>
          <input
            id="wf-rule-name"
            data-testid="automation-rule-name"
            autoFocus
            value={draftName}
            onChange={(event) => setDraftName(event.target.value)}
            placeholder="e.g. Reading break"
            maxLength={48}
          />
          <div className="wf-editor-fixed">
            <span>
              <i>TRIGGER</i>Manual run
            </span>
            <ArrowRight size={14} />
            <span>
              <i>ACTION</i>Show local preview
            </span>
          </div>
          <button
            className="wf-button wf-button--primary"
            type="submit"
            disabled={!draftName.trim()}
          >
            <Plus size={14} /> Save rule
          </button>
        </form>
      )}
      <SectionHeading
        eyebrow="YOUR RULES"
        title="Automation library"
        action={<span className="wf-muted-count">{rules.length} rules</span>}
      />
      <div className="wf-automation-layout">
      <div className="wf-flow-list">
        {rules.map((rule, index) => (
          <article
            className="wf-flow-row"
            key={rule.id}
            data-testid={`automation-rule-${rule.id}`}
          >
            <div className="wf-flow-icon tone-violet">
              <span className="wf-step-number">{String(index + 1).padStart(2, '0')}</span>
            </div>
            <div className="wf-flow-main">
              <strong>{rule.name}</strong>
              <div className="wf-flow-logic">
                <span><i>TRIGGER</i>{rule.trigger}</span>
                <ArrowRight size={13} />
                <span><i>ACTION</i>{rule.action}</span>
              </div>
            </div>
            <span
              className={`wf-flow-status ${rule.enabled ? 'status-on' : ''}`}
            >
              {rule.enabled ? 'Enabled' : 'Paused'}
            </span>
            <button
              className={`wf-switch ${rule.enabled ? 'on' : ''}`}
              role="switch"
              aria-checked={rule.enabled}
              aria-label={`${rule.enabled ? 'Pause' : 'Enable'} ${rule.name}`}
              onClick={() =>
                save(
                  rules.map((item) =>
                    item.id === rule.id
                      ? { ...item, enabled: !item.enabled }
                      : item,
                  ),
                )
              }
            >
              <span />
            </button>
            <button
              className="wf-run-rule"
              disabled={!rule.enabled}
              onClick={() => run(rule)}
            >
              <Play size={12} /> Run
            </button>
            <button
              className="wf-kebab"
              aria-label={`Delete ${rule.name}`}
              title="Delete rule"
              onClick={() => save(rules.filter((item) => item.id !== rule.id))}
            >
              <X size={15} />
            </button>
          </article>
        ))}
      </div>
      <aside className="wf-detail-panel wf-automation-result" aria-live="polite">
        <div className="wf-panel-head"><h2>Dry run result</h2><span className="wf-status-pill">Preview</span></div>
        {result ? <div className="wf-run-result" role="status" data-testid="automation-result"><Check size={15}/><span>{result}</span><button aria-label="Dismiss result" onClick={() => setResult('')}><X size={14}/></button></div> : <div className="wf-dry-run-idle"><div className="wf-dry-run-mark"><Play size={15}/></div><strong>Ready to preview</strong><span>Choose Run on an enabled rule to see its local result here.</span></div>}
        <div className="wf-detail-line"><span>Side effects</span><strong>None</strong></div>
        <div className="wf-detail-line"><span>Trigger mode</span><strong>Manual only</strong></div>
      </aside>
      </div>
      {!rules.length && (
        <div className="wf-empty-panel">
          <Workflow size={20} />
          <strong>No rules yet</strong>
          <span>Create a local rule to see it here.</span>
        </div>
      )}
      <div className="wf-security-note">
        <ShieldCheck size={16} />
        <span>
          <strong>Local preview only.</strong> These rules run when you select
          Run.
        </span>
      </div>
    </section>
  )
}

const apps = [
  {
    name: 'OmniTutor',
    kind: 'LEARNING',
    desc: 'Study companion workspace',
    icon: BookOpen,
    tone: 'violet',
    tab: 'OmniTutor',
  },
  {
    name: 'Academics',
    kind: 'CAMPUS',
    desc: 'Classes and assignments',
    icon: Layers3,
    tone: 'blue',
    tab: 'Academics',
  },
  {
    name: 'Legion',
    kind: 'SYSTEM',
    desc: 'Hardware status and profiles',
    icon: Cpu,
    tone: 'red',
    tab: 'Legion',
  },
  {
    name: 'OmniDeck',
    kind: 'COMMANDS',
    desc: 'Pinned shortcuts',
    icon: Gamepad2,
    tone: 'mint',
    tab: 'Deck',
  },
  {
    name: 'Automation',
    kind: 'WORKFLOWS',
    desc: 'Local sample rules',
    icon: Workflow,
    tone: 'amber',
    tab: 'Automation',
  },
  {
    name: 'Settings',
    kind: 'PREFERENCES',
    desc: 'Appearance and behavior',
    icon: Sparkles,
    tone: 'blue',
    tab: 'Settings',
  },
]

export function AppsView({ navigate }: ViewProps) {
  const [query, setQuery] = useState('')
  const visible = apps.filter((app) =>
    `${app.name} ${app.kind} ${app.desc}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  )
  return (
    <section className="wf-page" data-testid="apps-view">
      <SectionHeading
        primary
        eyebrow="OMNIAPPS · WORKSPACE"
        title="Your OmniOS modules"
        detail="Open a built-in workspace module. External apps and installs are not available here."
      />
      <div className="wf-apps-toolbar">
        <label className="wf-search">
          <Search size={16} />
          <input
            aria-label="Search modules"
            data-testid="apps-search"
            placeholder="Find a module…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <span className="wf-muted-count">
          {visible.length} of {apps.length}
        </span>
      </div>
      <div className="wf-apps-layout">
      {visible.length ? (
        <div className="wf-app-list">
          {visible.map(({ name, kind, desc, icon: Icon, tone, tab }) => (
            <article
              className="wf-app-card"
              key={name}
              data-testid={`app-card-${tab.toLowerCase()}`}
            >
              <div className="wf-app-row-icon"><div className={`wf-app-icon tone-${tone}`}><Icon size={20}/></div></div>
              <div className="wf-app-row-copy"><div className="wf-app-kind">BUILT-IN · {kind}</div><h3>{name}</h3><p>{desc}</p></div>
              <button className="wf-launch" onClick={() => navigate(tab)}>Open <ArrowRight size={14}/></button>
            </article>
          ))}
        </div>
      ) : (
        <div className="wf-empty-panel" data-testid="apps-empty">
          <Search size={20} />
          <strong>No modules match “{query}”</strong>
          <span>Try another search term.</span>
          <button
            className="wf-button wf-button--quiet"
            onClick={() => setQuery('')}
          >
            Clear search
          </button>
        </div>
      )}
      <aside className="wf-detail-panel wf-apps-info">
        <div className="wf-panel-head"><h2>App catalog</h2><span className="wf-status-pill">Built-in</span></div>
        <p>These entries are dashboard modules in this prototype. Opening one changes the selected workspace tab.</p>
        <div className="wf-detail-line"><span>Modules listed</span><strong>{apps.length}</strong></div>
        <div className="wf-detail-line"><span>External connections</span><strong>Not configured</strong></div>
        <div className="wf-extension-note"><Sparkles size={15}/><span>Extension support is a future concept. There is no plugin installer in this view.</span></div>
      </aside>
      </div>
      <div className="wf-apps-caption">
        <Layers3 size={13} /> These entries open OmniOS dashboard modules; they
        are not separate installed applications.
      </div>
    </section>
  )
}
