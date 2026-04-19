import { useState } from 'react'
import type { Enemy, EnemyTrait } from '../types/battlecats'
import { ALL_TRAITS } from '../types/battlecats'
import type { Toast } from '../App'

interface Props {
  enemies: Enemy[]
  onChange: (enemies: Enemy[]) => void
  onToast: (msg: string, type?: Toast['type']) => void
}

const ENEMY_ABILITIES = [
  'Area Attack',
  'Wave Attack',
  'Surge Attack',
  'Long Distance',
  'Multi-Hit',
  'Barrier',
  'Shield',
  'Warp',
  'Curse',
  'Toxic',
  'Kamikaze',
  'Zombie Resurrection',
  'Metal',
  'Boss',
]

function blankEnemy(id: string, enemyId: number): Enemy {
  return {
    id,
    enemyId,
    name: 'New Enemy',
    hp: 500,
    attack: 200,
    range: 140,
    speed: 8,
    knockbackCount: 3,
    traits: [],
    abilities: [],
    isBoss: false,
    description: '',
  }
}

interface TraitPickerProps {
  selected: EnemyTrait[]
  onChange: (v: EnemyTrait[]) => void
}

function TraitPicker({ selected, onChange }: TraitPickerProps) {
  const toggle = (t: EnemyTrait) =>
    onChange(selected.includes(t) ? selected.filter(x => x !== t) : [...selected, t])
  return (
    <div className="checkbox-grid">
      {ALL_TRAITS.map(t => (
        <label key={t} className={`checkbox-pill ${selected.includes(t) ? 'checked' : ''}`}>
          <input type="checkbox" checked={selected.includes(t)} onChange={() => toggle(t)} />
          {t}
        </label>
      ))}
    </div>
  )
}

interface AbilityPickerProps {
  selected: string[]
  onChange: (v: string[]) => void
}

function AbilityPicker({ selected, onChange }: AbilityPickerProps) {
  const toggle = (a: string) =>
    onChange(selected.includes(a) ? selected.filter(x => x !== a) : [...selected, a])
  return (
    <div className="checkbox-grid">
      {ENEMY_ABILITIES.map(a => (
        <label key={a} className={`checkbox-pill ${selected.includes(a) ? 'checked' : ''}`}>
          <input type="checkbox" checked={selected.includes(a)} onChange={() => toggle(a)} />
          {a}
        </label>
      ))}
    </div>
  )
}

export default function EnemyEditor({ enemies, onChange, onToast }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(enemies[0]?.id ?? null)
  const [search, setSearch] = useState('')
  const [traitFilter, setTraitFilter] = useState<EnemyTrait | 'All'>('All')
  const [editing, setEditing] = useState<Enemy | null>(null)

  const filtered = enemies.filter(e => {
    const matchSearch = e.name.toLowerCase().includes(search.toLowerCase())
    const matchTrait = traitFilter === 'All' || e.traits.includes(traitFilter)
    return matchSearch && matchTrait
  })

  const selected = editing ?? enemies.find(e => e.id === selectedId) ?? null
  const isEditing = editing !== null && editing.id === selectedId

  const startEdit = (enemy: Enemy) => {
    setEditing(JSON.parse(JSON.stringify(enemy)) as Enemy)
    setSelectedId(enemy.id)
  }

  const cancelEdit = () => setEditing(null)

  const saveEdit = () => {
    if (!editing) return
    onChange(enemies.map(e => e.id === editing.id ? editing : e))
    setEditing(null)
    onToast(`${editing.name} saved!`)
  }

  const addEnemy = () => {
    const id = `enemy-${Date.now()}`
    const enemyId = Math.max(0, ...enemies.map(e => e.enemyId)) + 1
    const newEnemy = blankEnemy(id, enemyId)
    onChange([...enemies, newEnemy])
    setSelectedId(id)
    setEditing(JSON.parse(JSON.stringify(newEnemy)) as Enemy)
  }

  const deleteEnemy = (id: string) => {
    const enemy = enemies.find(e => e.id === id)
    if (!enemy) return
    if (!window.confirm(`Delete "${enemy.name}"?`)) return
    onChange(enemies.filter(e => e.id !== id))
    if (selectedId === id) {
      const remaining = enemies.filter(e => e.id !== id)
      setSelectedId(remaining[0]?.id ?? null)
      setEditing(null)
    }
    onToast(`${enemy.name} deleted`)
  }

  const upd = <K extends keyof Enemy>(key: K, val: Enemy[K]) => {
    if (!editing) return
    setEditing({ ...editing, [key]: val })
  }

  return (
    <div className="section">
      <div className="section__header">
        <div>
          <div className="section__title">👾 Enemies</div>
          <div className="section__subtitle">{enemies.length} enemies · Select to view or edit</div>
        </div>
        <button className="btn btn--primary" onClick={addEnemy}>+ Add Enemy</button>
      </div>

      <div className="section__body">
        {/* List */}
        <div className="panel-list">
          <div className="panel-list__search">
            <input
              className="form-input"
              placeholder="Search enemies..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ marginBottom: 8 }}
            />
            <select
              className="form-select"
              value={traitFilter}
              onChange={e => setTraitFilter(e.target.value as EnemyTrait | 'All')}
            >
              <option value="All">All Traits</option>
              {ALL_TRAITS.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="panel-list__items">
            {filtered.length === 0 && <div className="panel-list__empty">No enemies found</div>}
            {filtered.map(enemy => (
              <div
                key={enemy.id}
                className={`list-item ${selectedId === enemy.id ? 'active' : ''}`}
                onClick={() => { setSelectedId(enemy.id); setEditing(null) }}
              >
                <div className="list-item__icon" style={{ background: enemy.isBoss ? 'rgba(255,107,53,0.15)' : 'rgba(244,67,54,0.1)' }}>
                  {enemy.isBoss ? '💀' : '👾'}
                </div>
                <div className="list-item__body">
                  <div className="list-item__name">{enemy.name}</div>
                  <div className="list-item__meta">
                    #{enemy.enemyId} · HP {enemy.hp.toLocaleString()} · {enemy.traits.join(', ') || 'No trait'}
                  </div>
                </div>
                <div className="list-item__actions">
                  <button className="btn btn--ghost btn--icon" onClick={e => { e.stopPropagation(); startEdit(enemy) }}>✏️</button>
                  <button className="btn btn--ghost btn--icon" onClick={e => { e.stopPropagation(); deleteEnemy(enemy.id) }}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail */}
        <div className="panel-detail">
          {!selected ? (
            <div className="panel-detail__placeholder">
              <div className="panel-detail__placeholder-icon">👾</div>
              <p>Select an enemy to view details</p>
              <button className="btn btn--primary" onClick={addEnemy}>+ Add First Enemy</button>
            </div>
          ) : (
            <div>
              <div className="detail-header">
                <div>
                  <div className="detail-header__title">
                    {isEditing ? (
                      <input
                        className="form-input"
                        style={{ fontSize: 20, fontWeight: 700, width: 280 }}
                        value={editing.name}
                        onChange={e => upd('name', e.target.value)}
                      />
                    ) : selected.name}
                  </div>
                  <div className="detail-header__meta">
                    {(isEditing ? editing : selected).isBoss && (
                      <span style={{ background: 'rgba(255,107,53,0.2)', color: 'var(--orange)', padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 700 }}>BOSS</span>
                    )}
                    {(isEditing ? editing : selected).traits.map(t => (
                      <span key={t} className={`trait-badge trait-badge--${t}`}>{t}</span>
                    ))}
                  </div>
                </div>
                <div className="detail-header__actions">
                  {isEditing ? (
                    <>
                      <button className="btn btn--secondary" onClick={cancelEdit}>Cancel</button>
                      <button className="btn btn--primary" onClick={saveEdit}>Save</button>
                    </>
                  ) : (
                    <button className="btn btn--primary" onClick={() => startEdit(selected)}>✏️ Edit</button>
                  )}
                </div>
              </div>

              {isEditing ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div className="card">
                    <div className="card__title">📋 Basic Info</div>
                    <div className="form-row form-row--3">
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Enemy ID</label>
                        <input className="form-input" type="number" value={editing.enemyId} onChange={e => upd('enemyId', Number(e.target.value))} />
                      </div>
                      <div className="form-group" style={{ margin: 0, gridColumn: '2 / span 2' }}>
                        <label className="form-label">Is Boss</label>
                        <label className="checkbox-pill" style={{ marginTop: 4 }}>
                          <input type="checkbox" checked={editing.isBoss} onChange={e => upd('isBoss', e.target.checked)} />
                          {editing.isBoss ? '✓ Boss Enemy' : 'Regular Enemy'}
                        </label>
                      </div>
                    </div>
                    <div className="form-group" style={{ marginTop: 12 }}>
                      <label className="form-label">Description</label>
                      <textarea className="form-textarea" value={editing.description} onChange={e => upd('description', e.target.value)} />
                    </div>
                  </div>

                  <div className="card">
                    <div className="card__title">📊 Stats</div>
                    <div className="form-row form-row--3">
                      {([
                        ['hp', 'HP', 1, 99999999],
                        ['attack', 'Attack', 1, 999999],
                        ['range', 'Range', 1, 800],
                        ['speed', 'Speed', 1, 100],
                        ['knockbackCount', 'Knockback Count', 0, 99],
                      ] as [keyof Enemy, string, number, number][]).map(([key, label, min, max]) => (
                        <div className="form-group" key={key} style={{ margin: 0 }}>
                          <label className="form-label">{label}</label>
                          <input
                            className="form-input"
                            type="number"
                            min={min}
                            max={max}
                            value={editing[key] as number}
                            onChange={e => upd(key, Number(e.target.value))}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card">
                    <div className="card__title">🏷️ Traits</div>
                    <TraitPicker selected={editing.traits} onChange={v => upd('traits', v)} />
                  </div>

                  <div className="card">
                    <div className="card__title">⚡ Abilities</div>
                    <AbilityPicker selected={editing.abilities} onChange={v => upd('abilities', v)} />
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div className="card">
                    <div className="card__title">📊 Stats</div>
                    <div className="stat-grid">
                      {[
                        ['HP', selected.hp.toLocaleString()],
                        ['Attack', selected.attack.toLocaleString()],
                        ['Range', selected.range],
                        ['Speed', selected.speed],
                        ['Knockbacks', selected.knockbackCount],
                      ].map(([label, value]) => (
                        <div key={label as string} className="stat-box">
                          <div className="stat-box__label">{label as string}</div>
                          <div className="stat-box__value">{String(value)}</div>
                        </div>
                      ))}
                    </div>
                    {selected.description && (
                      <p style={{ marginTop: 12, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                        {selected.description}
                      </p>
                    )}
                  </div>

                  <div className="card">
                    <div className="card__title">🏷️ Traits</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {selected.traits.length === 0
                        ? <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>Traitless</span>
                        : selected.traits.map(t => (
                          <span key={t} className={`trait-badge trait-badge--${t}`}>{t}</span>
                        ))}
                    </div>
                  </div>

                  <div className="card">
                    <div className="card__title">⚡ Abilities</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {selected.abilities.length === 0
                        ? <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>None</span>
                        : selected.abilities.map(a => (
                          <span key={a} style={{ background: 'rgba(244,67,54,0.12)', color: '#ef9a9a', padding: '3px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600 }}>{a}</span>
                        ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
