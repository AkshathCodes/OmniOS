import { useId, useState } from 'react'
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
  Wifi,
  Zap,
} from 'lucide-react'
import type { Preferences as PreferenceSet } from '../model'
import './system.css'
import './legion.css'
import './settings.css'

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
    mode: 'Performance',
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

function Trend({ values, tone = 'system' }: { values: number[]; tone?: string }) {
  const width = 150
  const height = 30
  const gradientId = useId()
  const min = Math.min(...values)
  const span = Math.max(...values) - min || 1
  const points = values
    .map((value, index) => `${(index / (values.length - 1)) * width},${height - 3 - ((value - min) / span) * (height - 8)}`)
    .join(' ')
  const id = `trend-${tone}-${gradientId.replaceAll(':', '')}`
  return (
    <svg className={`sys-trend ${tone}`} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity=".26" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient></defs>
      <polygon points={`0,${height} ${points} ${width},${height}`} fill={`url(#${id})`} />
      <polyline points={points} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

export function LegionView({
  notify,
  profile,
  setProfile,
}: Props & { profile: string; setProfile: (profile: string) => void }) {
  const [fanMode, setFanMode] = useState('Balanced')
  const [gpuMode, setGpuMode] = useState('Hybrid')
  const active = profiles.find((item) => item.name === profile) ?? profiles[1]
  const chooseProfile = (name: Profile) => {
    setProfile(name)
    setFanMode(profiles.find((item) => item.name === name)?.mode ?? 'Balanced')
    notify(`${name} profile selected`)
  }
  return (
    <section className="system-view legion-view">
      <div className="sys-page-top">
        <div>
          <div className="sys-kicker"><span className="sys-kicker-dot" /> LEGION CONTROL</div>
          <h1>Legion 7i</h1>
          <p>Hardware controls · Example device capabilities</p>
        </div>
        <div className="sys-header-badges">
          <span className="sys-ac-badge"><i /> On AC</span>
          <span className="sys-live-pill"><span className="sys-pulse" /> Sample telemetry</span>
        </div>
      </div>
      <div className="sys-telemetry-grid" aria-label="Sample hardware telemetry">
        <div className="sys-stat-card">
          <div className="sys-stat-head">
            <span>CPU</span><Cpu size={15} />
          </div>
          <strong>48<span>°C</span></strong>
          <small>18% utilization</small>
          <Trend values={[23, 27, 24, 33, 30, 41, 35, 30, 34, 28, 29]} tone="system" />
        </div>
        <div className="sys-stat-card">
          <div className="sys-stat-head">
            <span>GPU</span><Activity size={15} />
          </div>
          <strong>42<span>°C</span></strong>
          <small>5% utilization</small>
          <Trend values={[24, 32, 19, 24, 28, 39, 31, 40, 32, 28, 35]} tone="system" />
        </div>
        <div className="sys-stat-card">
          <div className="sys-stat-head">
            <span>BATTERY</span><BatteryCharging size={15} />
          </div>
          <strong>84<span>%</span></strong>
          <small>Plugged in · Conservation on</small>
          <Trend values={[60, 60, 60, 72, 72, 72, 72, 72, 72, 72, 72]} tone="calm" />
        </div>
        <div className="sys-stat-card">
          <div className="sys-stat-head">
            <span>MEMORY</span><Monitor size={15} />
          </div>
          <strong>12.4<span> GB</span></strong>
          <small>of 32 GB installed</small>
          <Trend values={[25, 25, 28, 42, 39, 44, 51, 48, 46, 48, 49]} tone="system" />
        </div>
      </div>
      <div className="sys-legion-columns">
        <div className="sys-legion-main-column">
          <section className="sys-control-panel">
            <div className="sys-panel-heading"><div><span className="sys-eyebrow">THERMAL MODE</span><h2>How it should feel</h2></div><span className="sys-mode-pill">{fanMode}</span></div>
            <div className="sys-thermal-options">
              {[
                { label: 'Quiet', detail: 'Lower system noise' },
                { label: 'Balanced', detail: 'Active mode' },
                { label: 'Performance', detail: 'Higher power' },
              ].map(({ label, detail }) => <button key={label} className={`sys-thermal-option ${fanMode === label ? 'selected' : ''}`} onClick={() => { setFanMode(label); notify(`Thermal preview set to ${label}`) }} aria-pressed={fanMode === label}><strong>{label}</strong><span>{detail}</span>{fanMode === label && <Check size={14} />}</button>)}
            </div>
          </section>
          <section className="sys-control-panel sys-activity-panel">
            <div className="sys-panel-heading"><div><span className="sys-eyebrow">ACTIVITY PROFILES</span><h2>Switch your setup</h2></div><span className="sys-section-note"><ShieldCheck size={14} /> Local preview</span></div>
            <div className="sys-profile-grid">
              {profiles.map((item) => {
                const Icon = item.icon
                const selected = item.name === active.name
                return <button key={item.name} className={`sys-profile-card ${selected ? 'is-selected' : ''}`} onClick={() => chooseProfile(item.name)} aria-pressed={selected}>
                  <Icon size={14} /><strong>{item.name}</strong>{selected && <Check className="sys-profile-check" size={13} />}
                </button>
              })}
            </div>
            <p className="sys-profile-description">{active.detail} <span>·</span> Estimated {active.battery}</p>
          </section>
        </div>
        <section className="sys-control-panel sys-device-panel">
          <div className="sys-panel-heading"><div><span className="sys-eyebrow">LEGION 7i</span><h2>Device settings</h2></div><Laptop size={17} /></div>
          <div className="sys-device-row"><BatteryCharging size={15} /><div><strong>Battery conservation</strong><span>Read back from device</span></div><span className="sys-demo-switch"><i /></span></div>
          <div className="sys-device-row"><Monitor size={15} /><div><strong>Display refresh rate</strong><span>Internal display</span></div><span className="sys-value-chip">165 Hz</span></div>
          <div className="sys-device-row"><Zap size={15} /><div><strong>GPU mode</strong><span>{gpuMode} · Changes require reboot</span></div><button className="sys-review-button" onClick={() => { setGpuMode(gpuMode === 'Hybrid' ? 'Discrete' : 'Hybrid'); notify(`Graphics preview set to ${gpuMode === 'Hybrid' ? 'Discrete' : 'Hybrid'}`) }}>Review</button></div>
          <div className="sys-device-row"><Fan size={15} /><div><strong>Fan speed</strong><span>Sensor unavailable on sample device</span></div><span className="sys-value-chip muted">Unavailable</span></div>
        </section>
      </div>
      <div className="sys-hardware-note">
        <CircleHelp size={16} />
        <span>
          <strong>Design prototype · Illustrative data.</strong> These controls and telemetry are sample data; no Legion hardware provider is connected and no device settings are changed.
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
  }[] = [
    { key: 'dark', label: 'Dark' },
    { key: 'light', label: 'Light' },
    { key: 'oled', label: 'OLED' },
    { key: 'system', label: 'System' },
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

      <div className="sys-settings-grid">
      <section className="sys-settings-group">
        <div className="sys-settings-group-heading"><div><span className="sys-eyebrow">APPEARANCE</span><h2>Look and feel</h2></div><Palette size={17} /></div>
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
          {themes.map(({ key, label }) => (
            <button
              key={key}
              className={`sys-theme-choice ${preferences.theme === key ? 'active' : ''}`}
              onClick={() => set('theme', key, `${label} theme`)}
              aria-pressed={preferences.theme === key}
            >
              <span className={`settings-mock settings-mock-${key}`} aria-hidden="true" />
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
      </section>

      <section className="sys-settings-group">
        <div className="sys-settings-group-heading"><div><span className="sys-eyebrow">BEHAVIOR</span><h2>Your workspace</h2></div><Settings2 size={17} /></div>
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
      </section>
      </div>
      <div className="sys-settings-foot">
        <Wifi size={15} />
        <span>
          Appearance and workspace preferences are saved on this device.
        </span>
      </div>
    </section>
  )
}
