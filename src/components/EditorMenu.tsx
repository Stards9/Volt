import type { Section } from '../App'

interface Props {
  section: Section
  onSelect: (s: Section) => void
  counts: { cats: number; enemies: number; stages: number; items: number }
}

const NAV_ITEMS: { id: Section; icon: string; label: string; key: keyof Props['counts'] | null }[] = [
  { id: 'cats', icon: '🐱', label: 'Cat Units', key: 'cats' },
  { id: 'enemies', icon: '👾', label: 'Enemies', key: 'enemies' },
  { id: 'stages', icon: '🗺️', label: 'Stages', key: 'stages' },
  { id: 'items', icon: '🎒', label: 'Items', key: 'items' },
  { id: 'settings', icon: '⚙️', label: 'Game Settings', key: null },
]

export default function EditorMenu({ section, onSelect, counts }: Props) {
  return (
    <nav className="sidebar">
      <div className="sidebar__section-label">Game Data</div>
      {NAV_ITEMS.slice(0, 4).map(item => (
        <button
          key={item.id}
          className={`sidebar__item ${section === item.id ? 'active' : ''}`}
          onClick={() => onSelect(item.id)}
          style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
        >
          <span className="sidebar__item-icon">{item.icon}</span>
          {item.label}
          {item.key && (
            <span className="sidebar__item-count">{counts[item.key]}</span>
          )}
        </button>
      ))}

      <div className="sidebar__section-label" style={{ marginTop: 8 }}>Configuration</div>
      <button
        className={`sidebar__item ${section === 'settings' ? 'active' : ''}`}
        onClick={() => onSelect('settings')}
        style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}
      >
        <span className="sidebar__item-icon">⚙️</span>
        Game Settings
      </button>

      <div style={{ flex: 1 }} />

      <div style={{ padding: '16px', borderTop: '1px solid var(--border)', marginTop: 'auto' }}>
        <div style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'center', lineHeight: 1.6 }}>
          Battle Cats Editor<br />
          <span style={{ color: 'var(--text-muted)', fontSize: 10 }}>
            © Ponos Corporation<br />Unofficial Fan Tool
          </span>
        </div>
      </div>
    </nav>
  )
}
