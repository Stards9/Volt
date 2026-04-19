import { useState } from 'react'
import type { Item, ItemType } from '../types/battlecats'
import { ALL_ITEM_TYPES } from '../types/battlecats'
import type { Toast } from '../App'

interface Props {
  items: Item[]
  onChange: (items: Item[]) => void
  onToast: (msg: string, type?: Toast['type']) => void
}

const ITEM_TYPE_ICONS: Record<ItemType, string> = {
  'Currency': '💰',
  'Upgrade Material': '🔧',
  'Capsule': '🎲',
  'Ticket': '🎫',
  'Battle Item': '⚔️',
  'Special': '⭐',
}

const PRESET_ITEMS = [
  { name: 'Cat Food', type: 'Currency' as ItemType, iconColor: '#ffd700', description: 'Premium currency used for capsules, continues, and more.' },
  { name: 'XP', type: 'Currency' as ItemType, iconColor: '#4caf50', description: 'Used to level up your cats.' },
  { name: 'Normal Cat Capsule', type: 'Capsule' as ItemType, iconColor: '#90caf9', description: 'Rolls from the Normal/Special pool.' },
  { name: 'Rare Cat Capsule', type: 'Capsule' as ItemType, iconColor: '#ce93d8', description: 'Rolls from Rare, Super Rare, Uber, and Legend pool.' },
  { name: 'Platinum Ticket', type: 'Ticket' as ItemType, iconColor: '#b0bec5', description: 'Guarantees an Uber Super Rare or better.' },
  { name: 'Legend Ticket', type: 'Ticket' as ItemType, iconColor: '#ff6b35', description: 'Rolls from the Legend Rare pool.' },
  { name: 'Speed Up (Sm)', type: 'Battle Item' as ItemType, iconColor: '#ff9800', description: 'Small speed-up for worker cat.' },
  { name: 'Sniper the Cat', type: 'Battle Item' as ItemType, iconColor: '#e91e63', description: 'Pushes back all enemies on screen.' },
  { name: 'Rich Cat', type: 'Battle Item' as ItemType, iconColor: '#ffd54f', description: 'Start battle with max money.' },
  { name: 'Cat CPU', type: 'Battle Item' as ItemType, iconColor: '#42a5f5', description: 'Auto-deploys cats.' },
  { name: 'Catseye', type: 'Upgrade Material' as ItemType, iconColor: '#26c6da', description: 'Used to upgrade cats beyond level 20.' },
  { name: 'Catfruit', type: 'Upgrade Material' as ItemType, iconColor: '#66bb6a', description: 'Required to evolve cats to True Form.' },
]

function blankItem(id: string): Item {
  return {
    id,
    name: 'New Item',
    type: 'Currency',
    amount: 0,
    maxStack: 999,
    description: '',
    iconColor: '#ffd700',
  }
}

export default function ItemEditor({ items, onChange, onToast }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id ?? null)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState<ItemType | 'All'>('All')
  const [editing, setEditing] = useState<Item | null>(null)
  const [showPresets, setShowPresets] = useState(false)

  const filtered = items.filter(item => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase())
    const matchType = typeFilter === 'All' || item.type === typeFilter
    return matchSearch && matchType
  })

  const selected = editing ?? items.find(i => i.id === selectedId) ?? null
  const isEditing = editing !== null && editing.id === selectedId

  const startEdit = (item: Item) => {
    setEditing({ ...item })
    setSelectedId(item.id)
  }

  const cancelEdit = () => setEditing(null)

  const saveEdit = () => {
    if (!editing) return
    onChange(items.map(i => i.id === editing.id ? editing : i))
    setEditing(null)
    onToast(`${editing.name} saved!`)
  }

  const addItem = () => {
    const id = `item-${Date.now()}`
    const newItem = blankItem(id)
    onChange([...items, newItem])
    setSelectedId(id)
    setEditing({ ...newItem })
  }

  const addPreset = (preset: typeof PRESET_ITEMS[number]) => {
    const id = `item-${Date.now()}`
    const existing = items.find(i => i.name === preset.name)
    if (existing) {
      onToast(`${preset.name} already exists`, 'error')
      return
    }
    const newItem: Item = {
      id,
      name: preset.name,
      type: preset.type,
      amount: 0,
      maxStack: 999,
      description: preset.description,
      iconColor: preset.iconColor,
    }
    onChange([...items, newItem])
    setSelectedId(id)
    setEditing(null)
    setShowPresets(false)
    onToast(`${preset.name} added!`)
  }

  const deleteItem = (id: string) => {
    const item = items.find(i => i.id === id)
    if (!item) return
    if (!window.confirm(`Delete "${item.name}"?`)) return
    onChange(items.filter(i => i.id !== id))
    if (selectedId === id) {
      const remaining = items.filter(i => i.id !== id)
      setSelectedId(remaining[0]?.id ?? null)
      setEditing(null)
    }
    onToast(`${item.name} deleted`)
  }

  const upd = <K extends keyof Item>(key: K, val: Item[K]) => {
    if (!editing) return
    setEditing({ ...editing, [key]: val })
  }

  return (
    <div className="section">
      <div className="section__header">
        <div>
          <div className="section__title">🎒 Items</div>
          <div className="section__subtitle">{items.length} items in inventory</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn--secondary" onClick={() => setShowPresets(!showPresets)}>
            📦 Presets
          </button>
          <button className="btn btn--primary" onClick={addItem}>+ Add Item</button>
        </div>
      </div>

      {/* Presets panel */}
      {showPresets && (
        <div style={{ padding: '12px 24px', background: 'var(--bg-sidebar)', borderBottom: '1px solid var(--border)' }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.6px', marginBottom: 10 }}>
            Quick Add Common Items
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {PRESET_ITEMS.map(preset => (
              <button
                key={preset.name}
                className="btn btn--secondary btn--sm"
                onClick={() => addPreset(preset)}
                style={{ display: 'flex', alignItems: 'center', gap: 6 }}
              >
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: preset.iconColor, display: 'inline-block', flexShrink: 0 }} />
                {ITEM_TYPE_ICONS[preset.type]} {preset.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="section__body">
        {/* List */}
        <div className="panel-list">
          <div className="panel-list__search">
            <input
              className="form-input"
              placeholder="Search items..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ marginBottom: 8 }}
            />
            <select
              className="form-select"
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value as ItemType | 'All')}
            >
              <option value="All">All Types</option>
              {ALL_ITEM_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="panel-list__items">
            {filtered.length === 0 && <div className="panel-list__empty">No items found</div>}
            {filtered.map(item => (
              <div
                key={item.id}
                className={`list-item ${selectedId === item.id ? 'active' : ''}`}
                onClick={() => { setSelectedId(item.id); setEditing(null) }}
              >
                <div className="list-item__icon" style={{ background: `${item.iconColor}22`, fontSize: 20 }}>
                  {ITEM_TYPE_ICONS[item.type]}
                </div>
                <div className="list-item__body">
                  <div className="list-item__name">{item.name}</div>
                  <div className="list-item__meta">
                    {item.type} · ×{item.amount.toLocaleString()}
                  </div>
                </div>
                <div className="list-item__actions">
                  <button className="btn btn--ghost btn--icon" onClick={e => { e.stopPropagation(); startEdit(item) }}>✏️</button>
                  <button className="btn btn--ghost btn--icon" onClick={e => { e.stopPropagation(); deleteItem(item.id) }}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Detail */}
        <div className="panel-detail">
          {!selected ? (
            <div className="panel-detail__placeholder">
              <div className="panel-detail__placeholder-icon">🎒</div>
              <p>Select an item to view details</p>
              <button className="btn btn--primary" onClick={addItem}>+ Add First Item</button>
            </div>
          ) : (
            <div>
              <div className="detail-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{
                    width: 52, height: 52, borderRadius: 12,
                    background: `${(isEditing ? editing : selected).iconColor}22`,
                    border: `2px solid ${(isEditing ? editing : selected).iconColor}55`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, flexShrink: 0,
                  }}>
                    {ITEM_TYPE_ICONS[(isEditing ? editing : selected).type]}
                  </div>
                  <div>
                    <div className="detail-header__title">
                      {isEditing ? (
                        <input
                          className="form-input"
                          style={{ fontSize: 20, fontWeight: 700, width: 240 }}
                          value={editing.name}
                          onChange={e => upd('name', e.target.value)}
                        />
                      ) : selected.name}
                    </div>
                    <div className="detail-header__meta">
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {ITEM_TYPE_ICONS[(isEditing ? editing : selected).type]} {(isEditing ? editing : selected).type}
                      </span>
                    </div>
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
                    <div className="card__title">📋 Item Info</div>
                    <div className="form-group">
                      <label className="form-label">Item Type</label>
                      <select className="form-select" value={editing.type} onChange={e => upd('type', e.target.value as ItemType)}>
                        {ALL_ITEM_TYPES.map(t => <option key={t} value={t}>{ITEM_TYPE_ICONS[t]} {t}</option>)}
                      </select>
                    </div>
                    <div className="form-row form-row--2">
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Quantity</label>
                        <input className="form-input" type="number" min={0} value={editing.amount} onChange={e => upd('amount', Number(e.target.value))} />
                      </div>
                      <div className="form-group" style={{ margin: 0 }}>
                        <label className="form-label">Max Stack</label>
                        <input className="form-input" type="number" min={1} value={editing.maxStack} onChange={e => upd('maxStack', Number(e.target.value))} />
                      </div>
                    </div>
                    <div className="form-group" style={{ marginTop: 12 }}>
                      <label className="form-label">Description</label>
                      <textarea className="form-textarea" value={editing.description} onChange={e => upd('description', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Icon Color</label>
                      <div className="color-row">
                        <div className="color-swatch" style={{ background: editing.iconColor }} />
                        <input className="form-input" type="color" value={editing.iconColor} onChange={e => upd('iconColor', e.target.value)} style={{ padding: 4, height: 38 }} />
                        <input className="form-input" value={editing.iconColor} onChange={e => upd('iconColor', e.target.value)} style={{ flex: 1 }} placeholder="#ffd700" />
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                  <div className="card">
                    <div className="card__title">📦 Inventory</div>
                    <div className="stat-grid">
                      {[
                        ['Quantity', selected.amount.toLocaleString()],
                        ['Max Stack', selected.maxStack.toLocaleString()],
                        ['Type', selected.type],
                      ].map(([label, value]) => (
                        <div key={label} className="stat-box">
                          <div className="stat-box__label">{label}</div>
                          <div className="stat-box__value" style={{ fontSize: 14 }}>{value}</div>
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop: 12 }}>
                      <div className="form-label" style={{ marginBottom: 6 }}>Stack Fill</div>
                      <div className="progress-bar">
                        <div
                          className="progress-bar__fill"
                          style={{ width: `${Math.min(100, (selected.amount / selected.maxStack) * 100)}%`, background: selected.iconColor }}
                        />
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                        {selected.amount} / {selected.maxStack}
                      </div>
                    </div>
                    {selected.description && (
                      <p style={{ marginTop: 12, fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                        {selected.description}
                      </p>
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
