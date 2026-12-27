import { useEffect, useState } from 'react'
import SnowCanvas from './SnowCanvas.jsx'
import { MOODS } from './moods.js'

const MOOD_ICONS = { night: '🌙', dusk: '🌇', day: '☀️' }
const MOOD_KEYS = Object.keys(MOODS)

export default function App() {
  const [intensity, setIntensity] = useState(0.5)
  const [wind, setWind] = useState(0.15)
  const [mood, setMood] = useState('night')
  const [paused, setPaused] = useState(false)
  const [shakeKey, setShakeKey] = useState(0)
  const [clearKey, setClearKey] = useState(0)
  const [snowmanKey, setSnowmanKey] = useState(0)
  const [stats, setStats] = useState({ depth: 0, flakes: 0 })
  const [hintGone, setHintGone] = useState(false)
  const [open, setOpen] = useState(false) // menu starts minimised
  const [hidden, setHidden] = useState(false) // H hides every overlay

  useEffect(() => {
    const id = setTimeout(() => setHintGone(true), 12000)
    return () => clearTimeout(id)
  }, [])

  useEffect(() => {
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const onControl = e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement
      switch (e.key.toLowerCase()) {
        case ' ':
          if (onControl) return
          e.preventDefault()
          setPaused((p) => !p)
          break
        case 's': setShakeKey((k) => k + 1); break
        case 'c': setClearKey((k) => k + 1); break
        case 'n': setSnowmanKey((k) => k + 1); break
        case 'h': setHidden((h) => !h); break
        case 'm': setOpen((o) => !o); break
        case 'escape': setOpen(false); break
        case '1': case '2': case '3': setMood(MOOD_KEYS[+e.key - 1]); break
        default:
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const windLabel = Math.abs(wind) < 0.05 ? 'calm' : wind > 0 ? 'east →' : '← west'

  return (
    <>
      <SnowCanvas
        intensity={intensity}
        wind={wind}
        mood={mood}
        paused={paused}
        shakeKey={shakeKey}
        clearKey={clearKey}
        snowmanKey={snowmanKey}
        onStats={setStats}
      />

      <div className={`overlay ${hidden ? 'off' : ''}`}>
        <h1 className="title">☃ Cozy Snow</h1>
        <div className="chip">❄ {stats.depth} cm</div>
        <div className={`hint ${hintGone ? 'gone' : ''}`}>
          Hold on the snow to roll a snowball · fling it at snowmen to smash them · grab a snowman to throw it · stack small on big to build one
        </div>

        {open && (
          <section className="panel" aria-label="Snow controls">
            <div className="seg" role="group" aria-label="Time of day">
              {MOOD_KEYS.map((key) => (
                <button key={key} aria-pressed={mood === key} onClick={() => setMood(key)}>
                  {MOOD_ICONS[key]} {MOODS[key].label}
                </button>
              ))}
            </div>

            <label className="slider">
              <b>Snowfall</b>
              <input type="range" min="0" max="1" step="0.01" value={intensity} onChange={(e) => setIntensity(+e.target.value)} />
            </label>

            <label className="slider">
              <b>Wind · {windLabel}</b>
              <input type="range" min="-1" max="1" step="0.01" value={wind} onChange={(e) => setWind(+e.target.value)} />
            </label>

            <div className="group">
              <button className="action" onClick={() => setShakeKey((k) => k + 1)} title="Shake the snow globe (S)">🫨 Shake</button>
              <button className="action" onClick={() => setSnowmanKey((k) => k + 1)} title="Drop in a new snowman (N)">☃ New</button>
              <button className="action alt" onClick={() => setClearKey((k) => k + 1)} title="Sweep everything away (C)">🧹 Sweep</button>
              <button className="action alt" aria-pressed={paused} onClick={() => setPaused((p) => !p)} title="Pause (space)">
                {paused ? '▶ Play' : '⏸ Pause'}
              </button>
            </div>

            <p className="keys">
              <kbd>S</kbd> shake · <kbd>N</kbd> new snowman · <kbd>C</kbd> sweep · <kbd>Space</kbd> pause · <kbd>1‑3</kbd> time · <kbd>H</kbd> hide ui · right‑click to pop
            </p>
          </section>
        )}

        <button
          className="fab"
          aria-expanded={open}
          aria-label={open ? 'Close menu' : 'Open menu'}
          title="Menu (M)"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? '✕' : '❄'}
        </button>
      </div>
    </>
  )
}
