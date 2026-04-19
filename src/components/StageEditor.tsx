import { useState } from 'react'
import type { Stage, StageType, StageEnemy, StageReward, Enemy } from '../types/battlecats'
import { ALL_STAGE_TYPES } from '../types/battlecats'
import type { Toast } from '../App'

interface Props {
  stages: Stage[]
  enemies: Enemy[]
  onChange: (stages: Stage[]) => void
  onToast: (msg: string, type?: Toast['type']) => void
}

const STAGE_TYPE_COLORS: Record<StageType, string> = {
  'Empire of Cats': '#42a5f5',
  'Into the Future': '#66bb6a',
  'Cats of the Cosmos': '#ab47bc',
  'Stories of Legend': '#ffd700',
  'Uncanny Legends': '#ff7043',
  'Zero Legends': '#78909c',
  'Event': '#ef5350',
  'Collaboration': '#ec407a',
  'Advent': '#ff6b35',
  'Catclaw Dojo': '#26c6da',
}

function blankStage(id: string, stageId: number): Stage {
  return {
    id,
    stageId,
    name: 'New Stage',
    chapter: 'Chapter 1',
    stageType: 'Empire of Cats',
    energyCost: 20,
    maxCatCost: 300,
    startingMoney: 500,
    castleHp: 50000,
    enemies: [],
    rewards: [{ item: 'XP', amount: 1000, dropRate: 100 }],
    isTicketStage: false,
    isXpStage: false,
  }
}

function blankStageEnemy(): StageEnemy {
  return { enemyId: '', count: 5, startFrame: 200, spawnInterval: 100, isBoss: false }
}

function blankReward(): StageReward {
  return { item: '', amount: 1, dropRate: 20 }
}

export default function StageEditor({ stages, enemies, onChange, onToast }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(stages[0]?.id ?? null)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<StageType | 'All'>('All')
  const [editing, setEditing] = useState<Stage | null>(null)

  const filtered = stages.filter(s => {
    const matchSearch = s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.chapter.toLowerCase().includes(search.toLowerCase())
    const matchType = typeFilter === 'All' || s.stageType === typeFilter
    return matchSearch && matchType
  })

  const selected = editing ?? stages.find(s => s.id === selectedId) ?? null
  const isEditing = editing !== null && editing.id === selectedId

  const startEdit = (stage: Stage) => {
    setEditing(JSON.parse(JSON.stringify(stage)) as Stage)
    setSelectedId(stage.id)
  }

  const cancelEdit = () => setEditing(null)

  const saveEdit = () => {
    if (!editing) return
    onChange(stages.map(s => s.id === editing.id ? editing : s))
    setEditing(null)
    onToast(`${editing.name} saved!`)
  }

  const addStage = () => {
    const id = `stage-${Date.now()}`
    const stageId = Math.max(0, ...stages.map(s => s.stageId)) + 1
    const newStage = blankStage(id, stageId)
    onChange([...stages, newStage])
    setSelectedId(id)
    setEditing(JSON.parse(JSON.stringify(newStage)) as Stage)
  }

  const deleteStage = (id: string) => {
    const stage = stages.find(s => s.id === id)
    if (!stage) return
    if (!window.confirm(`Delete "${stage.name}"?`)) return
    onChange(stages.filter(s => s.id !== id))
    if (selectedId === id) {
      const remaining = stages.filter(s => s.id !== id)
      setSelectedId(remaining[0]?.id ?? null)
      setEditing(null)
    }
    onToast(`${stage.name} deleted`)
  }

  const upd = <K extends keyof Stage>(key: K, val: Stage[K]) => {
    if (!editing) return
    setEditing({ ...editing, [key]: val })
  }

  const addEnemyRow = () => {
    if (!editing) return
    setEditing({ ...editing, enemies: [...editing.enemies, blankStageEnemy()] })
  }

  const removeEnemyRow = (idx: number) => {
    if (!editing) return
    setEditing({ ...editing, enemies: editing.enemies.filter((_, i) => i !== idx) })
  }

  const updateEnemyRow = (idx: number, upds: Partial<StageEnemy>) => {
    if (!editing) return
    const updated = editing.enemies.map((e, i) => i === idx ? { ...e, ...upds } : e)
    setEditing({ ...editing, enemies: updated })
  }

  const addRewardRow = () => {
    if (!editing) return
    setEditing({ ...editing, rewards: [...editing.rewards, blankReward()] })
  }

  const removeRewardRow = (idx: number) => {
    if (!editing) return
    setEditing({ ...editing, rewards: editing.rewards.filter((_, i) => i !== idx) })
  }

  const updateRewardRow = (idx: number, upds: Partial<StageReward>) => {
    if (!editing) return
    const updated = editing.rewards.map((r, i) => i === idx ? { ...r, ...upds } : r)
    setEditing({ ...editing, rewards: updated })
  }

  const getEnemyName = (enemyId: string) =>
    enemies.find(e => e.id === enemyId)?.name ?? '— Select Enemy —'

  return (
    <div className="section">
      <div className="section__header">
        <div>
          <div className="section__title">🗺️ Stages</div>
          <div className="section__subtitle">{stages.length} stages · Select to view or edit</div>
        </div>
        <button className="btn btn--primary" onClick={addStage}>+ Add Stage</button>
      </div>

      <div className="section__body">
        {/* List */}
        <div className="panel-list">
          <div className="panel-list__search">
            <input
              className="form-input"
              placeholder="Search stages..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ marginBottom: 8 }}
            />
            <select
              className="form-select"
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value as StageType | 'All')}
            >
              <option value="All">All Types</option>
              {ALL_STAGE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="panel-list__items">
            {filtered.length === 0 && <div className="panel-list__empty">No stages found</div>}
            {filtered.map(stage => (
              <div
                key={stage.id}
                className={`list-item ${selectedId === stage.id ? 'active' : ''}`}
                onClick={() => { setSelectedId(stage.id); setEditing(null) }}
              >
                <div className="list-item__icon" style={{ background: `${STAGE_TYPE_COLORS[stage.stageType]}22` }}>
                  🗺️
                </div>
                <div className="list-item__body">
                  <div className="list-item__name">{stage.name}</div>
                  <div className="list-item__meta">
                    {stage.chapter} · {stage.stageType} · {stage.energyCost}⚡
                  </div>
                </div>
                <div className="list-item__actions">
                  <button className="btn btn--ghost btn--icon" onClick={e => { e.stopPropagation(); startEdit(stage) }}>✏️</button>
                  <button className="btn btn--ghost btn--icon" onClick={e => { e.stopPropagation(); deleteStage(stage.id) }}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail */}
        <div className="panel-detail">
          {!selected ? (
            <div className="panel-detail__placeholder">
              <div className="panel-detail__placeholder-icon">🗺️</div>
              <p>Select a stage to view details</p>
              <button className="btn btn--primary" onClick={addStage}>+ Add First Stage</button>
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
                    <span style={{
                      background: `${STAGE_TYPE_COLORS[isEditing ? editing.stageType : selected.stageType]}22`,
                      color: STAGE_TYPE_COLORS[isEditing ? editing.stageType : selected.stageType],
                      padding: '2px 8px', borderRadius: 4, fontSize: 11, fontWeight: 700
                    }}>
                      {isEditing ? editing.stageType : selected.stageType}
                    </span>
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {isEditing ? editing.chapter : selected.chapter}
                    </span>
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
                  {/* Basic info */}
                  <div className="card">
                    <div className="card__title">📋 Stage Info</div>
                    <div className="form-row form-row--3" style={{ marginBottom: 12 }}>
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Stage ID</label>
                        <input className="form-input" type="number" value={editing.stageId} onChange={e => upd('stageId', Number(e.target.value))} />
                      </div>
                      <div className="form-group" style={{ margin: 0, gridColumn: 'span 2' }}>
                        <label className="form-label">Chapter</label>
                        <input className="form-input" value={editing.chapter} onChange={e => upd('chapter', e.target.value)} placeholder="e.g. Chapter 1" />
                      </div>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Stage Type</label>
                      <select className="form-select" value={editing.stageType} onChange={e => upd('stageType', e.target.value as StageType)}>
                        {ALL_STAGE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                    <div className="form-row form-row--2">
                      <label className="checkbox-pill" style={{ padding: '8px 12px' }}>
                        <input type="checkbox" checked={editing.isTicketStage} onChange={e => upd('isTicketStage', e.target.checked)} />
                        🎫 Ticket Stage
                      </label>
                      <label className="checkbox-pill" style={{ padding: '8px 12px' }}>
                        <input type="checkbox" checked={editing.isXpStage} onChange={e => upd('isXpStage', e.target.checked)} />
                        ⭐ XP Stage
                      </label>
                    </div>
                  </div>

                  {/* Battle params */}
                  <div className="card">
                    <div className="card__title">⚔️ Battle Parameters</div>
                    <div className="form-row form-row--3">
                      {([
                        ['energyCost', 'Energy Cost', 0, 999],
                        ['maxCatCost', 'Max Cat Cost', 1, 9999],
                        ['startingMoney', 'Starting Money', 0, 99999],
                        ['castleHp', 'Enemy Castle HP', 1, 9999999],
                      ] as [keyof Stage, string, number, number][]).map(([key, label, min, max]) => (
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

                  {/* Enemy lineup */}
                  <div className="card">
                    <div className="card__title" style={{ justifyContent: 'space-between' }}>
                      <span>👾 Enemy Lineup</span>
                      <button className="btn btn--secondary btn--sm" onClick={addEnemyRow}>+ Add Enemy</button>
                    </div>

                    {editing.enemies.length === 0 && (
                      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No enemies added yet.</p>
                    )}

                    {editing.enemies.map((row, idx) => (
                      <div key={idx} style={{ marginBottom: 10, padding: '10px', background: 'var(--bg-input)', borderRadius: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <div className="form-row form-row--3">
                          <div style={{ gridColumn: 'span 3' }}>
                            <label className="form-label">Enemy</label>
                            <select
                              className="form-select"
                              value={row.enemyId}
                              onChange={e => updateEnemyRow(idx, { enemyId: e.target.value })}
                            >
                              <option value="">— Select Enemy —</option>
                              {enemies.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                            </select>
                          </div>
                          <div>
                            <label className="form-label">Count</label>
                            <input className="form-input" type="number" min={1} value={row.count} onChange={e => updateEnemyRow(idx, { count: Number(e.target.value) })} />
                          </div>
                          <div>
                            <label className="form-label">Start Frame</label>
                            <input className="form-input" type="number" min={0} value={row.startFrame} onChange={e => updateEnemyRow(idx, { startFrame: Number(e.target.value) })} />
                          </div>
                          <div>
                            <label className="form-label">Interval (f)</label>
                            <input className="form-input" type="number" min={1} value={row.spawnInterval} onChange={e => updateEnemyRow(idx, { spawnInterval: Number(e.target.value) })} />
                          </div>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <label className="checkbox-pill">
                            <input type="checkbox" checked={row.isBoss} onChange={e => updateEnemyRow(idx, { isBoss: e.target.checked })} />
                            Boss Spawn
                          </label>
                          <button className="btn btn--danger btn--sm" onClick={() => removeEnemyRow(idx)}>Remove</button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Rewards */}
                  <div className="card">
                    <div className="card__title" style={{ justifyContent: 'space-between' }}>
                      <span>🎁 Rewards</span>
                      <button className="btn btn--secondary btn--sm" onClick={addRewardRow}>+ Add Reward</button>
                    </div>

                    {editing.rewards.length === 0 && (
                      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No rewards configured.</p>
                    )}

                    {editing.rewards.map((row, idx) => (
                      <div key={idx} style={{ marginBottom: 8, display: 'grid', gridTemplateColumns: '1fr 80px 100px 36px', gap: 8, alignItems: 'end' }}>
                        <div>
                          <label className="form-label">Item</label>
                          <input className="form-input" value={row.item} placeholder="e.g. XP, Cat Capsule..." onChange={e => updateRewardRow(idx, { item: e.target.value })} />
                        </div>
                        <div>
                          <label className="form-label">Amount</label>
                          <input className="form-input" type="number" min={1} value={row.amount} onChange={e => updateRewardRow(idx, { amount: Number(e.target.value) })} />
                        </div>
                        <div>
                          <label className="form-label">Drop % </label>
                          <input className="form-input" type="number" min={0} max={100} value={row.dropRate} onChange={e => updateRewardRow(idx, { dropRate: Number(e.target.value) })} />
                        </div>
                        <button className="btn btn--danger btn--icon" onClick={() => removeRewardRow(idx)}>✕</button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                /* View mode */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div className="card">
                    <div className="card__title">⚔️ Battle Parameters</div>
                    <div className="stat-grid">
                      {[
                        ['Energy', `${selected.energyCost}⚡`],
                        ['Max Cost', `¥${selected.maxCatCost}`],
                        ['Start $', `¥${selected.startingMoney}`],
                        ['Castle HP', selected.castleHp.toLocaleString()],
                        ['Enemies', selected.enemies.length],
                        ['Rewards', selected.rewards.length],
                      ].map(([label, value]) => (
                        <div key={label as string} className="stat-box">
                          <div className="stat-box__label">{label as string}</div>
                          <div className="stat-box__value" style={{ fontSize: 14 }}>{String(value)}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="card">
                    <div className="card__title">👾 Enemy Lineup</div>
                    {selected.enemies.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No enemies configured.</p>
                    ) : (
                      <div>
                        {selected.enemies.map((row, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                            <span style={{ fontWeight: 600 }}>{getEnemyName(row.enemyId)}</span>
                            <span style={{ color: 'var(--text-muted)' }}>
                              ×{row.count} · Start: {row.startFrame}f · Interval: {row.spawnInterval}f
                              {row.isBoss && <span style={{ color: 'var(--orange)', marginLeft: 8, fontWeight: 700 }}>[BOSS]</span>}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="card">
                    <div className="card__title">🎁 Rewards</div>
                    {selected.rewards.length === 0 ? (
                      <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>No rewards.</p>
                    ) : (
                      <div>
                        {selected.rewards.map((r, idx) => (
                          <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                            <span style={{ fontWeight: 600 }}>{r.item}</span>
                            <span style={{ color: 'var(--text-muted)' }}>
                              ×{r.amount} · {r.dropRate}% drop rate
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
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
