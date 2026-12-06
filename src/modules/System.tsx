import { useState } from 'react'
import {
  Activity,
  BatteryCharging,
  Bell,
  Check,
  ChevronDown,
  CircleHelp,
  Cpu,
  Fan,
  Gamepad2,
  Gauge,
  Laptop,
  Monitor,
  Moon,
  Palette,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Wifi,
  Zap,
} from 'lucide-react'
import type { Preferences as PreferenceSet } from '../model'
import './system.css'

type Profile = 'College' | 'Balanced' | 'Engineering' | 'Gaming' | 'Focus'
type Props = { notify: (message: string) => void }

const profiles: {
  name: Profile
  detail: string
  icon: typeof Gauge
  tint: string
  mode: string
  fan: string
  battery: string
}[] = [
  {
    name: 'College',
    detail: 'Quiet, efficient, ready for class',
    icon: Laptop,
    tint: 'mint',
    mode: 'Quiet',
    fan: 'Low',
    battery: 'Up to 8h',
  },
  {
    name: 'Balanced',
    detail: 'A smart mix for everyday work',
    icon: Gauge,
    tint: 'violet',
    mode: 'Balanced',
    fan: 'Auto',
    battery: 'Up to 6h',
  },
  {
    name: 'Engineering',
    detail: 'More headroom for demanding tools',
    icon: Cpu,
    tint: 'blue',
    mode: 'Performance',
    fan: 'Elevated',
    battery: 'Up to 4h',
  },
  {
    name: 'Gaming',
    detail: 'Maximum demo performance',
    icon: Gamepad2,
    tint: 'orange',
    mode: 'Extreme',
    fan: 'High',
    battery: 'Plugged in',
  },
  {
    name: 'Focus',
    detail: 'Stay quiet and keep distractions down',
    icon: Moon,
    tint: 'pink',
    mode: 'Quiet',
    fan: 'Low',
    battery: 'Up to 7h',
  },
]

function SectionHeading({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string
  title: string
  children?: React.ReactNode
}) {
  return (
    <div className="sys-section-heading">
      <div>
        <span className="sys-eyebrow">{eyebrow}</span>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  )
}

export function LegionView({
  notify,
  profile,
  setProfile,
}: Props & { profile: string; setProfile: (profile: string) => void }) {
  const [fanMode, setFanMode] = useState('Auto')
  const [gpuMode, setGpuMode] = useState('Hybrid')
  const active = profiles.find((item) => item.name === profile) ?? profiles[1]
  const ActiveIcon = active.icon
  const chooseProfile = (name: Profile) => {
    setProfile(name)
    notify(`${name} profile selected`)
  }
  return (
    <section className="system-view legion-view">
      <div className="sys-page-top">
        <div>
          <div className="sys-kicker">
            <span className="sys-kicker-dot" /> LEGION CONTROL
          </div>
          <h1>Legion controls</h1>
          <p>Preview performance profiles and hardware controls.</p>
        </div>
        <div className="sys-live-pill">
          <span className="sys-pulse" /> DEMO TELEMETRY
        </div>
      </div>
      <section className="sys-hero-card">
        <div className="sys-hero-glow" />
        <div className="sys-device-mark">
          <Laptop size={23} strokeWidth={1.7} />
        </div>
        <div className="sys-hero-copy">
          <span className="sys-eyebrow">LENOVO LEGION · DEMO DEVICE</span>
          <h2>Legion 7i</h2>
          <p>Profile changes apply to this preview.</p>
        </div>
        <div className="sys-hero-status">
          <span className="sys-status-dot" /> Prototype ready
        </div>
      </section>

      <SectionHeading eyebrow="WORK MODES" title="Choose a profile">
        <span className="sys-section-note">
          <ShieldCheck size={14} /> Local preview only
        </span>
      </SectionHeading>
      <div className="sys-profile-grid">
        {profiles.map((item) => {
          const Icon = item.icon
          const selected = item.name === active.name
          return (
            <button
              key={item.name}
              className={`sys-profile-card ${selected ? 'is-selected' : ''}`}
              onClick={() => chooseProfile(item.name)}
              aria-pressed={selected}
            >
              <div className={`sys-profile-icon ${item.tint}`}>
                <Icon size={19} />
              </div>
              <div className="sys-profile-check">
                {selected && <Check size={14} />}
              </div>
              <strong>{item.name}</strong>
              <span>{item.detail}</span>
              <div className="sys-card-foot">
                <span>{item.mode}</span>
                <span>{item.battery}</span>
              </div>
            </button>
          )
        })}
      </div>

      <SectionHeading eyebrow="SYSTEM SNAPSHOT" title="At a glance">
        <span className="sys-demo-tag">SIMULATED VALUES</span>
      </SectionHeading>
      <div className="sys-telemetry-grid">
        <div className="sys-stat-card">
          <div className="sys-stat-head">
            <span>CPU</span>
            <Cpu size={16} />
          </div>
          <strong>
            42<span>%</span>
          </strong>
          <div className="sys-meter">
            <i style={{ width: '42%' }} />
          </div>
          <small>
            3.8 GHz <em>·</em> 8 cores
          </small>
        </div>
        <div className="sys-stat-card">
          <div className="sys-stat-head">
            <span>GPU</span>
            <Activity size={16} />
          </div>
          <strong>
            18<span>%</span>
          </strong>
          <div className="sys-meter blue">
            <i style={{ width: '18%' }} />
          </div>
          <small>
            1.2 GHz <em>·</em> Hybrid graphics
          </small>
        </div>
        <div className="sys-stat-card">
          <div className="sys-stat-head">
            <span>THERMALS</span>
            <Fan size={16} />
          </div>
          <strong>
            54<span>°C</span>
          </strong>
          <div className="sys-meter green">
            <i style={{ width: '54%' }} />
          </div>
          <small>
            Fan <em>·</em> {fanMode}
          </small>
        </div>
        <div className="sys-stat-card">
          <div className="sys-stat-head">
            <span>BATTERY</span>
            <BatteryCharging size={16} />
          </div>
          <strong>
            84<span>%</span>
          </strong>
          <div className="sys-meter green">
            <i style={{ width: '84%' }} />
          </div>
          <small>
            {active.battery} <em>·</em> Charging
          </small>
        </div>
      </div>

      <SectionHeading eyebrow="QUICK TUNING" title="Fine-tune this session" />
      <div className="sys-tuning-card">
        <div className="sys-tuning-row">
          <div className="sys-tuning-icon violet">
            <Fan size={17} />
          </div>
          <div className="sys-tuning-copy">
            <strong>Thermal mode</strong>
            <span>Fan curve preview</span>
          </div>
          <div className="sys-segmented">
            {['Auto', 'Quiet', 'Cool'].map((mode) => (
              <button
                key={mode}
                className={fanMode === mode ? 'active' : ''}
                onClick={() => {
                  setFanMode(mode)
                  notify(`Thermal preview set to ${mode}`)
                }}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
        <div className="sys-tuning-divider" />
        <div className="sys-tuning-row">
          <div className="sys-tuning-icon blue">
            <Zap size={17} />
          </div>
          <div className="sys-tuning-copy">
            <strong>Graphics mode</strong>
            <span>GPU routing preview</span>
          </div>
          <div className="sys-segmented">
            {['Hybrid', 'Discrete'].map((mode) => (
              <button
                key={mode}
                className={gpuMode === mode ? 'active' : ''}
                onClick={() => {
                  setGpuMode(mode)
                  notify(`Graphics preview set to ${mode}`)
                }}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="sys-hardware-note">
        <CircleHelp size={16} />
        <span>
          <strong>Real hardware access unavailable.</strong> These controls use
          sample data. Lenovo Legion Toolkit is unavailable in this workspace.
        </span>
      </div>
    </section>
  )
}

function Toggle({
  checked,
  onClick,
  label,
}: {
  checked: boolean
  onClick: () => void
  label: string
}) {
  return (
    <button
      className={`sys-toggle ${checked ? 'on' : ''}`}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onClick}
    >
      <i />
    </button>
  )
}

export function SettingsView({
  notify,
  preferences,
  updatePreferences,
  previewNotification,
}: {
  notify: (message: string) => void
  preferences: PreferenceSet
  updatePreferences: (next: Partial<PreferenceSet>) => void
  previewNotification: () => void
}) {
  const set = <K extends keyof PreferenceSet>(
    key: K,
    value: PreferenceSet[K],
    label: string,
  ) => {
    updatePreferences({ [key]: value } as Partial<PreferenceSet>)
    notify(`${label} updated`)
  }
  const themes: {
    key: PreferenceSet['theme']
    label: string
    icon: typeof Moon
  }[] = [
    { key: 'dark', label: 'Dark', icon: Moon },
    { key: 'light', label: 'Light', icon: Sun },
    { key: 'oled', label: 'OLED', icon: Monitor },
    { key: 'system', label: 'System', icon: Laptop },
  ]
  const accents = [
    { name: 'Violet', color: '#aa91ff' },
    { name: 'Blue', color: '#70a9ff' },
    { name: 'Mint', color: '#72d9b5' },
    { name: 'Rose', color: '#f18eb2' },
    { name: 'Amber', color: '#f2b96d' },
  ]

  return (
    <section className="system-view settings-view">
      <div className="sys-page-top">
        <div>
          <div className="sys-kicker">
            <span className="sys-kicker-dot" /> PREFERENCES
          </div>
          <h1>Settings</h1>
          <p>Customize the shell and its behavior.</p>
        </div>
        <button className="sys-preview-button" onClick={previewNotification}>
          <Bell size={15} /> Preview notification
        </button>
      </div>

      <SectionHeading eyebrow="APPEARANCE" title="Look and feel" />
      <section className="sys-settings-card">
        <div className="sys-setting-intro">
          <div className="sys-setting-icon violet">
            <Palette size={18} />
          </div>
          <div>
            <strong>Theme</strong>
            <span>Choose how OmniOS appears</span>
          </div>
        </div>
        <div className="sys-theme-options">
          {themes.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              className={`sys-theme-choice ${preferences.theme === key ? 'active' : ''}`}
              onClick={() => set('theme', key, `${label} theme`)}
              aria-pressed={preferences.theme === key}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          ))}
        </div>
        <div className="sys-setting-divider" />
        <div className="sys-setting-line">
          <div>
            <strong>Accent color</strong>
            <span>Set your highlight color</span>
          </div>
          <div className="sys-accent-options">
            {accents.map((a) => (
              <button
                key={a.name}
                className={`sys-accent-swatch ${preferences.accent.toLowerCase() === a.color ? 'active' : ''}`}
                style={{ '--swatch': a.color } as React.CSSProperties}
                aria-label={`${a.name} accent`}
                title={a.name}
                aria-pressed={preferences.accent.toLowerCase() === a.color}
                onClick={() => set('accent', a.color, `${a.name} accent`)}
              >
                {preferences.accent.toLowerCase() === a.color && (
                  <Check size={13} />
                )}
              </button>
            ))}
          </div>
        </div>
      </section>

      <SectionHeading eyebrow="BEHAVIOR" title="Your workspace" />
      <section className="sys-settings-card sys-behavior-card">
        <div className="sys-setting-line">
          <div className="sys-line-icon">
            <Sparkles size={16} />
          </div>
          <div className="sys-setting-text">
            <strong>Reduced motion</strong>
            <span>Keep transitions calm and subtle</span>
          </div>
          <Toggle
            checked={preferences.reducedMotion}
            label="Reduced motion"
            onClick={() =>
              set('reducedMotion', !preferences.reducedMotion, 'Reduced motion')
            }
          />
        </div>
        <div className="sys-setting-line">
          <div className="sys-line-icon">
            <SlidersHorizontal size={16} />
          </div>
          <div className="sys-setting-text">
            <strong>Dashboard width</strong>
            <span>Choose your preferred layout</span>
          </div>
          <div className="sys-select-wrap">
            <select
              value={preferences.width}
              aria-label="Dashboard width"
              onChange={(e) =>
                set(
                  'width',
                  e.target.value as PreferenceSet['width'],
                  'Dashboard width',
                )
              }
            >
              <option value="compact">Compact</option>
              <option value="standard">Standard</option>
              <option value="wide">Wide</option>
            </select>
            <ChevronDown size={14} />
          </div>
        </div>
        <div className="sys-setting-divider" />
        <div className="sys-setting-line">
          <div className="sys-line-icon">
            <Settings2 size={16} />
          </div>
          <div className="sys-setting-text">
            <strong>Keep dashboard pinned</strong>
            <span>Leave it open while you work</span>
          </div>
          <Toggle
            checked={preferences.pinned}
            label="Keep dashboard pinned"
            onClick={() =>
              set('pinned', !preferences.pinned, 'Pinned dashboard')
            }
          />
        </div>
        <div className="sys-setting-line">
          <div className="sys-line-icon">
            <Moon size={16} />
          </div>
          <div className="sys-setting-text">
            <strong>Do Not Disturb</strong>
            <span>Quiet non-essential notifications</span>
          </div>
          <Toggle
            checked={preferences.dnd}
            label="Do Not Disturb"
            onClick={() => set('dnd', !preferences.dnd, 'Do Not Disturb')}
          />
        </div>
        <div className="sys-setting-line">
          <div className="sys-line-icon">
            <Monitor size={16} />
          </div>
          <div className="sys-setting-text">
            <strong>Hide in fullscreen</strong>
            <span>Hide when this browser workspace enters fullscreen</span>
          </div>
          <Toggle
            checked={preferences.fullscreen}
            label="Hide in fullscreen"
            onClick={() =>
              set('fullscreen', !preferences.fullscreen, 'Fullscreen behavior')
            }
          />
        </div>
        <div className="sys-setting-line">
          <div className="sys-line-icon">
            <CircleHelp size={16} />
          </div>
          <div className="sys-setting-text">
            <strong>Click outside to close</strong>
            <span>Dismiss the dashboard with one click</span>
          </div>
          <Toggle
            checked={preferences.clickOutside}
            label="Click outside to close"
            onClick={() =>
              set(
                'clickOutside',
                !preferences.clickOutside,
                'Click outside behavior',
              )
            }
          />
        </div>
      </section>
      <div className="sys-settings-foot">
        <Wifi size={15} />
        <span>
          Appearance and workspace preferences are saved on this device.
        </span>
      </div>
    </section>
  )
}
