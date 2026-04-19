import { useState } from 'react'
import type { GameSettings } from '../types/battlecats'
import type { Toast } from '../App'

interface Props {
  settings: GameSettings
  onChange: (settings: GameSettings) => void
  onToast: (msg: string, type?: Toast['type']) => void
}

const UPGRADE_MAX = 30

interface StatRowProps {
  label: string
  value: number
  max: number
  onChange: (v: number) => void
  color?: string
}

function StatRow({ label, value, max, onChange, color = 'var(--gold)' }: StatRowProps) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <label className="form-label" style={{ margin: 0 }}>{label}</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <input
            className="form-input"
            type="number"
            min={0}
            max={max}
            value={value}
            onChange={e => onChange(Math.min(max, Math.max(0, Number(e.target.value))))}
            style={{ width: 70, textAlign: 'center', padding: '4px 8px' }}
          />
          <span style={{ fontSize: 11, color: 'var(--text-muted)', minWidth: 40 }}>/ {max}</span>
        </div>
      </div>
      <div className="progress-bar">
        <div className="progress-bar__fill" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  )
}

export default function GameSettingsEditor({ settings, onChange, onToast }: Props) {
  const [draft, setDraft] = useState<GameSettings>({ ...settings })
  const [isDirty, setIsDirty] = useState(false)

  const upd = <K extends keyof GameSettings>(key: K, val: GameSettings[K]) => {
    setDraft(prev => ({ ...prev, [key]: val }))
    setIsDirty(true)
  }

  const updTicket = (key: keyof GameSettings['tickets'], val: number) => {
    setDraft(prev => ({ ...prev, tickets: { ...prev.tickets, [key]: val } }))
    setIsDirty(true)
  }

  const save = () => {
    onChange(draft)
    setIsDirty(false)
    onToast('Game settings saved!')
  }

  const reset = () => {
    setDraft({ ...settings })
    setIsDirty(false)
  }

  const maxAll = () => {
    setDraft(prev => ({
      ...prev,
      catPowerLevel: UPGRADE_MAX,
      workerCatLevel: UPGRADE_MAX,
      researchLevel: UPGRADE_MAX,
      accountingLevel: UPGRADE_MAX,
      upgradeStorageLevel: UPGRADE_MAX,
    }))
    setIsDirty(true)
    onToast('All upgrades maxed!')
  }

  return (
    <div className="section">
      <div className="section__header">
        <div>
          <div className="section__title">⚙️ Game Settings</div>
          <div className="section__subtitle">Player profile, resources, and upgrade levels</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {isDirty && (
            <button className="btn btn--secondary" onClick={reset}>Discard</button>
          )}
          <button className="btn btn--primary" onClick={save} disabled={!isDirty} style={{ opacity: isDirty ? 1 : 0.5 }}>
            💾 Save Settings
          </button>
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: 24 }}>
        <div className="settings-grid">
          {/* Player Profile */}
          <div className="card">
            <div className="card__title">👤 Player Profile</div>
            <div className="form-group">
              <label className="form-label">Player Name</label>
              <input
                className="form-input"
                value={draft.playerName}
                onChange={e => upd('playerName', e.target.value)}
                placeholder="Cat Commander"
              />
            </div>
            <div className="form-row form-row--2">
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Player Level</label>
                <input
                  className="form-input"
                  type="number"
                  min={1}
                  max={9999}
                  value={draft.playerLevel}
                  onChange={e => upd('playerLevel', Number(e.target.value))}
                />
              </div>
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Battles Won</label>
                <input
                  className="form-input"
                  type="number"
                  min={0}
                  value={draft.totalBattlesWon}
                  onChange={e => upd('totalBattlesWon', Number(e.target.value))}
                />
              </div>
            </div>
            <div className="form-group" style={{ marginTop: 12 }}>
              <label className="form-label">Monuments Collected</label>
              <input
                className="form-input"
                type="number"
                min={0}
                max={999}
                value={draft.monumentsCollected}
                onChange={e => upd('monumentsCollected', Number(e.target.value))}
              />
            </div>
          </div>

          {/* Currency */}
          <div className="card">
            <div className="card__title">💰 Currency & Resources</div>
            <div className="form-group">
              <label className="form-label">Cat Food</label>
              <input
                className="form-input"
                type="number"
                min={0}
                max={99999}
                value={draft.catFood}
                onChange={e => upd('catFood', Number(e.target.value))}
              />
            </div>
            <div className="form-group">
              <label className="form-label">XP</label>
              <input
                className="form-input"
                type="number"
                min={0}
                value={draft.xp}
                onChange={e => upd('xp', Number(e.target.value))}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {(Object.entries(draft.tickets) as [keyof GameSettings['tickets'], number][]).map(([key, val]) => (
                <div key={key}>
                  <label className="form-label" style={{ textTransform: 'capitalize' }}>{key} Ticket</label>
                  <input
                    className="form-input"
                    type="number"
                    min={0}
                    max={999}
                    value={val}
                    onChange={e => updTicket(key, Number(e.target.value))}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Cat Base Upgrades */}
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div className="card__title" style={{ justifyContent: 'space-between' }}>
              <span>🏠 Cat Base Upgrades</span>
              <button className="btn btn--secondary btn--sm" onClick={maxAll}>Max All</button>
            </div>
            <StatRow
              label="Cat Power"
              value={draft.catPowerLevel}
              max={UPGRADE_MAX}
              onChange={v => upd('catPowerLevel', v)}
              color="#ffd700"
            />
            <StatRow
              label="Worker Cat"
              value={draft.workerCatLevel}
              max={UPGRADE_MAX}
              onChange={v => upd('workerCatLevel', v)}
              color="#ff9800"
            />
            <StatRow
              label="Research"
              value={draft.researchLevel}
              max={UPGRADE_MAX}
              onChange={v => upd('researchLevel', v)}
              color="#42a5f5"
            />
            <StatRow
              label="Accounting"
              value={draft.accountingLevel}
              max={UPGRADE_MAX}
              onChange={v => upd('accountingLevel', v)}
              color="#66bb6a"
            />
            <StatRow
              label="Upgrade Storage"
              value={draft.upgradeStorageLevel}
              max={UPGRADE_MAX}
              onChange={v => upd('upgradeStorageLevel', v)}
              color="#ab47bc"
            />
          </div>

          {/* Summary card */}
          <div className="card" style={{ gridColumn: '1 / -1' }}>
            <div className="card__title">📊 Current Summary</div>
            <div className="stat-grid">
              {[
                ['Player', draft.playerName],
                ['Level', draft.playerLevel],
                ['Cat Food', `🍖 ${draft.catFood.toLocaleString()}`],
                ['XP', `⭐ ${draft.xp.toLocaleString()}`],
                ['Normal Tickets', `🎫 ${draft.tickets.normal}`],
                ['Rare Tickets', `🎫 ${draft.tickets.rare}`],
                ['Platinum Tickets', `🥈 ${draft.tickets.platinum}`],
                ['Legend Tickets', `🔥 ${draft.tickets.legend}`],
                ['Battles Won', draft.totalBattlesWon.toLocaleString()],
                ['Monuments', draft.monumentsCollected],
              ].map(([label, value]) => (
                <div key={label as string} className="stat-box">
                  <div className="stat-box__label">{label as string}</div>
                  <div className="stat-box__value" style={{ fontSize: 13 }}>{String(value)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ height: 40 }} />
      </div>
    </div>
  )
}
