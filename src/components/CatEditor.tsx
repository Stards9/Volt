import { useState } from 'react'
import type { Cat, CatForm, CatRarity, EnemyTrait, CatAbility, Enemy } from '../types/battlecats'
import { ALL_CAT_ABILITIES, ALL_RARITIES, ALL_TRAITS } from '../types/battlecats'
import type { Toast } from '../App'

interface Props {
  cats: Cat[]
  enemies: Enemy[]
  onChange: (cats: Cat[]) => void
  onToast: (msg: string, type?: Toast['type']) => void
}

const RARITY_BADGE_CLASS: Record<CatRarity, string> = {
  'Normal': 'rarity-badge--normal',
  'Special': 'rarity-badge--special',
  'Rare': 'rarity-badge--rare',
  'Super Rare': 'rarity-badge--super-rare',
  'Uber Super Rare': 'rarity-badge--uber',
  'Legend Rare': 'rarity-badge--legend',
}

const CAT_EMOJIS: Record<CatRarity, string> = {
  'Normal': '🐱',
  'Special': '🟢',
  'Rare': '🔵',
  'Super Rare': '🟣',
  'Uber Super Rare': '⭐',
  'Legend Rare': '🔥',
}

function blankForm(formName: string): CatForm {
  return { formName, hp: 100, attack: 50, range: 140, speed: 8, cost: 75, rechargeTime: 60, attackFrequency: 60, abilities: [] }
}

function blankCat(id: string, catId: number): Cat {
  return {
    id,
    catId,
    name: 'New Cat',
    rarity: 'Normal',
    maxLevel: 20,
    targetTraits: [],
    forms: [blankForm('Normal Form'), blankForm('Evolved Form')],
    unlockMethod: '',
    description: '',
  }
}

function rarityBadge(rarity: CatRarity) {
  return (
    <span className={`rarity-badge ${RARITY_BADGE_CLASS[rarity]}`}>
      {rarity}
    </span>
  )
}

interface AbilityPickerProps {
  selected: CatAbility[]
  onChange: (v: CatAbility[]) => void
}

function AbilityPicker({ selected, onChange }: AbilityPickerProps) {
  const toggle = (a: CatAbility) => {
    onChange(selected.includes(a) ? selected.filter(x => x !== a) : [...selected, a])
  }
  return (
    <div className="checkbox-grid">
      {ALL_CAT_ABILITIES.map(a => (
        <label key={a} className={`checkbox-pill ${selected.includes(a) ? 'checked' : ''}`}>
          <input type="checkbox" checked={selected.includes(a)} onChange={() => toggle(a)} />
          {a}
        </label>
      ))}
    </div>
  )
}

interface TraitPickerProps {
  selected: EnemyTrait[]
  onChange: (v: EnemyTrait[]) => void
  label: string
}

function TraitPicker({ selected, onChange, label }: TraitPickerProps) {
  const toggle = (t: EnemyTrait) => {
    onChange(selected.includes(t) ? selected.filter(x => x !== t) : [...selected, t])
  }
  return (
    <div className="form-group">
      <label className="form-label">{label}</label>
      <div className="checkbox-grid">
        {ALL_TRAITS.map(t => (
          <label key={t} className={`checkbox-pill ${selected.includes(t) ? 'checked' : ''}`}>
            <input type="checkbox" checked={selected.includes(t)} onChange={() => toggle(t)} />
            {t}
          </label>
        ))}
      </div>
    </div>
  )
}

interface FormEditorProps {
  form: CatForm
  onChange: (f: CatForm) => void
}

function FormEditor({ form, onChange }: FormEditorProps) {
  const set = <K extends keyof CatForm>(key: K, val: CatForm[K]) => onChange({ ...form, [key]: val })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="form-group">
        <label className="form-label">Form Name</label>
        <input className="form-input" value={form.formName} onChange={e => set('formName', e.target.value)} />
      </div>

      <div className="card">
        <div className="card__title">📊 Base Stats</div>
        <div className="form-row form-row--3">
          {([
            ['hp', 'HP', 1, 9999999],
            ['attack', 'Attack Power', 1, 9999999],
            ['range', 'Range', 1, 800],
            ['speed', 'Speed', 1, 100],
            ['cost', 'Deploy Cost', 25, 9999],
            ['rechargeTime', 'Recharge (f)', 1, 9999],
            ['attackFrequency', 'Atk Freq (f)', 1, 9999],
          ] as [keyof CatForm, string, number, number][]).map(([key, label, min, max]) => (
            <div className="form-group" key={key} style={{ margin: 0 }}>
              <label className="form-label">{label}</label>
              <input
                className="form-input"
                type="number"
                min={min}
                max={max}
                value={form[key] as number}
                onChange={e => set(key, Number(e.target.value))}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="card__title">✨ Abilities</div>
        <AbilityPicker selected={form.abilities} onChange={v => set('abilities', v)} />
      </div>
    </div>
  )
}

export default function CatEditor({ cats, onChange, onToast }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(cats[0]?.id ?? null)
  const [search, setSearch] = useState('')
  const [rarityFilter, setRarityFilter] = useState<CatRarity | 'All'>('All')
  const [activeFormIndex, setActiveFormIndex] = useState(0)
  const [editing, setEditing] = useState<Cat | null>(null)

  const filtered = cats.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase())
    const matchRarity = rarityFilter === 'All' || c.rarity === rarityFilter
    return matchSearch && matchRarity
  })

  const selected = editing ?? cats.find(c => c.id === selectedId) ?? null

  const startEdit = (cat: Cat) => {
    setEditing(JSON.parse(JSON.stringify(cat)) as Cat)
    setSelectedId(cat.id)
    setActiveFormIndex(0)
  }

  const cancelEdit = () => setEditing(null)

  const saveEdit = () => {
    if (!editing) return
    onChange(cats.map(c => c.id === editing.id ? editing : c))
    setEditing(null)
    onToast(`${editing.name} saved!`)
  }

  const addCat = () => {
    const id = `cat-${Date.now()}`
    const catId = Math.max(0, ...cats.map(c => c.catId)) + 1
    const newCat = blankCat(id, catId)
    onChange([...cats, newCat])
    setSelectedId(id)
    setEditing(JSON.parse(JSON.stringify(newCat)) as Cat)
    setActiveFormIndex(0)
  }

  const deleteCat = (id: string) => {
    const cat = cats.find(c => c.id === id)
    if (!cat) return
    if (!window.confirm(`Delete "${cat.name}"?`)) return
    onChange(cats.filter(c => c.id !== id))
    if (selectedId === id) {
      const remaining = cats.filter(c => c.id !== id)
      setSelectedId(remaining[0]?.id ?? null)
      setEditing(null)
    }
    onToast(`${cat.name} deleted`)
  }

  const updateEditing = (updates: Partial<Cat>) => {
    if (!editing) return
    setEditing({ ...editing, ...updates })
  }

  const updateForm = (idx: number, form: CatForm) => {
    if (!editing) return
    const forms = [...editing.forms]
    forms[idx] = form
    setEditing({ ...editing, forms })
  }

  const addForm = () => {
    if (!editing) return
    const forms = [...editing.forms, blankForm(`Form ${editing.forms.length + 1}`)]
    setEditing({ ...editing, forms })
    setActiveFormIndex(forms.length - 1)
  }

  const removeForm = (idx: number) => {
    if (!editing || editing.forms.length <= 1) return
    const forms = editing.forms.filter((_, i) => i !== idx)
    setEditing({ ...editing, forms })
    setActiveFormIndex(Math.min(activeFormIndex, forms.length - 1))
  }

  const isEditing = editing !== null && editing.id === selectedId

  return (
    <div className="section">
      <div className="section__header">
        <div>
          <div className="section__title">🐱 Cat Units</div>
          <div className="section__subtitle">{cats.length} cats · Select a cat to edit, or add a new one</div>
        </div>
        <button className="btn btn--primary" onClick={addCat}>+ Add Cat</button>
      </div>

      <div className="section__body">
        {/* List panel */}
        <div className="panel-list">
          <div className="panel-list__search">
            <input
              className="form-input"
              placeholder="Search cats..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ marginBottom: 8 }}
            />
            <select
              className="form-select"
              value={rarityFilter}
              onChange={e => setRarityFilter(e.target.value as CatRarity | 'All')}
            >
              <option value="All">All Rarities</option>
              {ALL_RARITIES.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <div className="panel-list__items">
            {filtered.length === 0 && (
              <div className="panel-list__empty">No cats found</div>
            )}
            {filtered.map(cat => (
              <div
                key={cat.id}
                className={`list-item ${selectedId === cat.id ? 'active' : ''}`}
                onClick={() => { setSelectedId(cat.id); setEditing(null) }}
              >
                <div className="list-item__icon" style={{ background: 'rgba(255,215,0,0.1)' }}>
                  {CAT_EMOJIS[cat.rarity]}
                </div>
                <div className="list-item__body">
                  <div className="list-item__name">{cat.name}</div>
                  <div className="list-item__meta">
                    #{cat.catId} · {cat.forms.length} forms · Lv.{cat.maxLevel}
                  </div>
                </div>
                <div className="list-item__actions">
                  <button className="btn btn--ghost btn--icon" onClick={e => { e.stopPropagation(); startEdit(cat) }} title="Edit">✏️</button>
                  <button className="btn btn--ghost btn--icon" onClick={e => { e.stopPropagation(); deleteCat(cat.id) }} title="Delete">🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail panel */}
        <div className="panel-detail">
          {!selected ? (
            <div className="panel-detail__placeholder">
              <div className="panel-detail__placeholder-icon">🐱</div>
              <p>Select a cat to view details</p>
              <button className="btn btn--primary" onClick={addCat}>+ Add First Cat</button>
            </div>
          ) : (
            <div>
              {/* Header */}
              <div className="detail-header">
                <div>
                  <div className="detail-header__title">
                    {isEditing ? (
                      <input
                        className="form-input"
                        style={{ fontSize: 20, fontWeight: 700, width: 280 }}
                        value={editing.name}
                        onChange={e => updateEditing({ name: e.target.value })}
                      />
                    ) : selected.name}
                  </div>
                  <div className="detail-header__meta">
                    {rarityBadge(isEditing ? editing.rarity : selected.rarity)}
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      Cat #{isEditing ? editing.catId : selected.catId}
                    </span>
                    {(isEditing ? editing : selected).targetTraits.map(t => (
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
                /* Edit mode */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  {/* Basic info */}
                  <div className="card">
                    <div className="card__title">📋 Basic Info</div>
                    <div className="form-row form-row--3">
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Cat ID</label>
                        <input className="form-input" type="number" value={editing.catId} onChange={e => updateEditing({ catId: Number(e.target.value) })} />
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Rarity</label>
                        <select className="form-select" value={editing.rarity} onChange={e => updateEditing({ rarity: e.target.value as CatRarity })}>
                          {ALL_RARITIES.map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Max Level</label>
                        <input className="form-input" type="number" min={1} max={60} value={editing.maxLevel} onChange={e => updateEditing({ maxLevel: Number(e.target.value) })} />
                      </div>
                    </div>
                    <div className="form-group" style={{ marginTop: 12 }}>
                      <label className="form-label">Unlock Method</label>
                      <input className="form-input" value={editing.unlockMethod} onChange={e => updateEditing({ unlockMethod: e.target.value })} placeholder="e.g. Rare Capsule, Event, Default..." />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description</label>
                      <textarea className="form-textarea" value={editing.description} onChange={e => updateEditing({ description: e.target.value })} />
                    </div>
                  </div>

                  {/* Target traits */}
                  <div className="card">
                    <TraitPicker
                      label="Target Traits (specializes against)"
                      selected={editing.targetTraits}
                      onChange={v => updateEditing({ targetTraits: v })}
                    />
                  </div>

                  {/* Forms */}
                  <div className="card">
                    <div className="card__title" style={{ justifyContent: 'space-between' }}>
                      <span>🔄 Cat Forms</span>
                      <button className="btn btn--secondary btn--sm" onClick={addForm}>+ Add Form</button>
                    </div>

                    <div className="form-tabs">
                      {editing.forms.map((f, i) => (
                        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <div
                            className={`form-tab ${activeFormIndex === i ? 'active' : ''}`}
                            onClick={() => setActiveFormIndex(i)}
                          >
                            {f.formName || `Form ${i + 1}`}
                          </div>
                          {editing.forms.length > 1 && (
                            <button
                              className="btn btn--ghost btn--icon"
                              style={{ padding: '2px 4px', fontSize: 10 }}
                              onClick={() => removeForm(i)}
                              title="Remove form"
                            >✕</button>
                          )}
                        </div>
                      ))}
                    </div>

                    {editing.forms[activeFormIndex] && (
                      <FormEditor
                        form={editing.forms[activeFormIndex]}
                        onChange={f => updateForm(activeFormIndex, f)}
                      />
                    )}
                  </div>
                </div>
              ) : (
                /* View mode */
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div className="card">
                    <div className="card__title">📋 Basic Info</div>
                    <div className="form-row form-row--3">
                      {[
                        ['Cat ID', `#${selected.catId}`],
                        ['Rarity', selected.rarity],
                        ['Max Level', `${selected.maxLevel}`],
                        ['Forms', `${selected.forms.length}`],
                        ['Unlock', selected.unlockMethod || '—'],
                      ].map(([label, value]) => (
                        <div key={label} className="stat-box">
                          <div className="stat-box__label">{label}</div>
                          <div className="stat-box__value" style={{ fontSize: 14 }}>{value}</div>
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
                    <div className="card__title">🎯 Target Traits</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {selected.targetTraits.length === 0
                        ? <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>None specified</span>
                        : selected.targetTraits.map(t => (
                          <span key={t} className={`trait-badge trait-badge--${t}`}>{t}</span>
                        ))
                      }
                    </div>
                  </div>

                  <div className="form-tabs">
                    {selected.forms.map((f, i) => (
                      <div
                        key={i}
                        className={`form-tab ${activeFormIndex === i ? 'active' : ''}`}
                        onClick={() => setActiveFormIndex(i)}
                      >
                        {f.formName || `Form ${i + 1}`}
                      </div>
                    ))}
                  </div>

                  {selected.forms[activeFormIndex] && (() => {
                    const form = selected.forms[activeFormIndex]
                    return (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                        <div className="card">
                          <div className="card__title">📊 Stats</div>
                          <div className="stat-grid">
                            {[
                              ['HP', form.hp],
                              ['Attack', form.attack],
                              ['Range', form.range],
                              ['Speed', form.speed],
                              ['Cost', `¥${form.cost}`],
                              ['Recharge', `${form.rechargeTime}f`],
                              ['Atk Freq', `${form.attackFrequency}f`],
                            ].map(([label, value]) => (
                              <div key={label as string} className="stat-box">
                                <div className="stat-box__label">{label as string}</div>
                                <div className="stat-box__value">{String(value)}</div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="card">
                          <div className="card__title">✨ Abilities</div>
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                            {form.abilities.length === 0
                              ? <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>No special abilities</span>
                              : form.abilities.map(a => (
                                <span key={a} style={{ background: 'rgba(255,215,0,0.12)', color: 'var(--gold)', padding: '3px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600 }}>{a}</span>
                              ))
                            }
                          </div>
                        </div>
                      </div>
                    )
                  })()}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
