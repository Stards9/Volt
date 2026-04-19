import { useState, useCallback } from 'react'
import type { GameData, Cat, Enemy, Stage, Item, GameSettings } from './types/battlecats'
import { DEFAULT_GAME_DATA } from './data/defaults'
import EditorMenu from './components/EditorMenu'
import CatEditor from './components/CatEditor'
import EnemyEditor from './components/EnemyEditor'
import StageEditor from './components/StageEditor'
import ItemEditor from './components/ItemEditor'
import GameSettingsEditor from './components/GameSettingsEditor'

export type Section = 'cats' | 'enemies' | 'stages' | 'items' | 'settings'

const STORAGE_KEY = 'volt-battlecats-data'

function loadData(): GameData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored) as GameData
  } catch {
    // fall through to default
  }
  return DEFAULT_GAME_DATA
}

function saveData(data: GameData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export interface Toast {
  id: number
  message: string
  type: 'success' | 'error'
}

export default function App() {
  const [section, setSection] = useState<Section>('cats')
  const [data, setData] = useState<GameData>(loadData)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [nextToastId, setNextToastId] = useState(1)

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    const id = nextToastId
    setNextToastId(n => n + 1)
    setToasts(t => [...t, { id, message, type }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3000)
  }, [nextToastId])

  const updateData = useCallback((updates: Partial<GameData>) => {
    setData(prev => {
      const next = { ...prev, ...updates }
      saveData(next)
      return next
    })
  }, [])

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'battlecats-save.json'
    a.click()
    URL.revokeObjectURL(url)
    showToast('Data exported successfully!')
  }

  const handleImport = () => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      const reader = new FileReader()
      reader.onload = (ev) => {
        try {
          const imported = JSON.parse(ev.target?.result as string) as GameData
          updateData(imported)
          showToast('Data imported successfully!')
        } catch {
          showToast('Invalid JSON file', 'error')
        }
      }
      reader.readAsText(file)
    }
    input.click()
  }

  const handleResetData = () => {
    if (window.confirm('Reset all data to defaults? This cannot be undone.')) {
      updateData(DEFAULT_GAME_DATA)
      showToast('Data reset to defaults')
    }
  }

  const handleCatsChange = (cats: Cat[]) => updateData({ cats })
  const handleEnemiesChange = (enemies: Enemy[]) => updateData({ enemies })
  const handleStagesChange = (stages: Stage[]) => updateData({ stages })
  const handleItemsChange = (items: Item[]) => updateData({ items })
  const handleSettingsChange = (settings: GameSettings) => updateData({ settings })

  return (
    <div id="root" style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Header */}
      <header className="app-header">
        <div className="app-header__logo">
          ⚡ VOLT
          <span>Battle Cats Editor</span>
        </div>
        <div className="app-header__actions">
          <button className="btn btn--secondary btn--sm" onClick={handleImport}>
            ↑ Import
          </button>
          <button className="btn btn--secondary btn--sm" onClick={handleExport}>
            ↓ Export
          </button>
          <button className="btn btn--ghost btn--sm" onClick={handleResetData} title="Reset to defaults">
            ↺
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="app-body">
        <EditorMenu
          section={section}
          onSelect={setSection}
          counts={{
            cats: data.cats.length,
            enemies: data.enemies.length,
            stages: data.stages.length,
            items: data.items.length,
          }}
        />

        <main className="main-content">
          {section === 'cats' && (
            <CatEditor cats={data.cats} enemies={data.enemies} onChange={handleCatsChange} onToast={showToast} />
          )}
          {section === 'enemies' && (
            <EnemyEditor enemies={data.enemies} onChange={handleEnemiesChange} onToast={showToast} />
          )}
          {section === 'stages' && (
            <StageEditor stages={data.stages} enemies={data.enemies} onChange={handleStagesChange} onToast={showToast} />
          )}
          {section === 'items' && (
            <ItemEditor items={data.items} onChange={handleItemsChange} onToast={showToast} />
          )}
          {section === 'settings' && (
            <GameSettingsEditor settings={data.settings} onChange={handleSettingsChange} onToast={showToast} />
          )}
        </main>
      </div>

      {/* Toasts */}
      <div className="toast-container">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast--${t.type}`}>
            {t.type === 'success' ? '✓' : '✕'} {t.message}
          </div>
        ))}
      </div>
    </div>
  )
}
