import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import {
  ArrowDown,
  ArrowUp,
  Calculator,
  ChevronRight,
  CornerDownLeft,
  Search,
} from 'lucide-react'
import { commands } from './model'

type Props = { onClose: () => void; runCommand: (id: string) => void }

export function CommandPalette({ onClose, runCommand }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const input = useRef<HTMLInputElement>(null)
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const normalized = query.trim().toLowerCase()
  const results = commands
    .filter((command) =>
      normalized
        .split(/\s+/)
        .every((word) =>
          `${command.label} ${command.detail} ${command.id}`
            .toLowerCase()
            .includes(word),
        ),
    )
    .slice(0, 12)
  const calculation = simpleCalculation(normalized)
  const active = results[Math.min(index, results.length - 1)]

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    element.showModal()
    input.current?.focus()
    return () => {
      element.close()
    }
  }, [])

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      const direction = event.key === 'ArrowDown' ? 1 : -1
      const next = Math.min(Math.max(index + direction, 0), results.length - 1)
      if (next < 0) return
      setIndex(next)
      requestAnimationFrame(() =>
        dialog.current
          ?.querySelector('[data-selected="true"]')
          ?.scrollIntoView({ block: 'nearest' }),
      )
    }
    if (event.key === 'Enter' && active) {
      event.preventDefault()
      runCommand(active.id)
    }
  }

  return (
    <dialog
      className="command-dialog"
      ref={dialog}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
      aria-label="Command palette"
      onClick={(event) => {
        if (event.target === dialog.current) onClose()
      }}
    >
      <div className="command-inner">
        <div className="command-input">
          <Search size={20} />
          <input
            ref={input}
            placeholder="Search commands or calculate…"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setIndex(0)
            }}
            onKeyDown={onKeyDown}
            aria-label="Search commands"
          />
          <button
            className="keycap"
            onClick={onClose}
            aria-label="Close command palette"
          >
            Esc
          </button>
        </div>
        <div className="command-results">
          {results.length > 0 && (
            <p className="command-results-label">
              {normalized ? 'Matching commands' : 'Workspace commands'}
            </p>
          )}
          {calculation !== null && (
            <div className="calculation-result">
              <Calculator size={18} />
              <span>Result</span>
              <strong>{calculation}</strong>
            </div>
          )}
          {!results.length && calculation === null && (
            <p className="command-empty">No commands match “{query}”.</p>
          )}
          {results.map((command) => (
            <button
              className="command-result"
              key={command.id}
              data-selected={command === active}
              onClick={() => runCommand(command.id)}
            >
              <span className="command-icon">
                <command.icon size={17} />
              </span>
              <span>
                <strong>{command.label}</strong>
                <small>{command.detail}</small>
              </span>
              {command === active ? (
                <CornerDownLeft size={15} />
              ) : (
                <ChevronRight size={15} />
              )}
            </button>
          ))}
        </div>
        <div className="command-footer">
          <span>
            <kbd>
              <ArrowUp size={11} />
            </kbd>
            <kbd>
              <ArrowDown size={11} />
            </kbd>{' '}
            Navigate
          </span>
          <span>
            <kbd>
              <CornerDownLeft size={11} />
            </kbd>{' '}
            Run command
          </span>
        </div>
      </div>
    </dialog>
  )
}

function simpleCalculation(input: string): string | null {
  const match = input.match(
    /^(-?\d+(?:\.\d+)?)\s*([+*/-])\s*(-?\d+(?:\.\d+)?)$/,
  )
  if (!match) return null
  const a = Number(match[1])
  const b = Number(match[3])
  const op = match[2]
  const value =
    op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b
  return Number.isFinite(value)
    ? value.toLocaleString(undefined, { maximumFractionDigits: 10 })
    : 'Undefined'
}
