import { useEffect, useRef } from 'react'
import { SnowEngine } from './SnowEngine.js'

export default function SnowCanvas({ intensity, wind, mood, paused, shakeKey, clearKey, snowmanKey, onStats }) {
  const canvasRef = useRef(null)
  const engineRef = useRef(null)
  const statsRef = useRef(onStats)
  statsRef.current = onStats

  // create / destroy the engine
  useEffect(() => {
    const canvas = canvasRef.current
    const engine = new SnowEngine(canvas, (s) => statsRef.current?.(s))
    engineRef.current = engine
    engine.setOptions({ intensity, wind, mood, paused })
    engine.start()

    const ro = new ResizeObserver(() => engine.resize())
    ro.observe(canvas)
    return () => {
      ro.disconnect()
      engine.stop()
      engineRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    engineRef.current?.setOptions({ intensity, wind, mood, paused })
  }, [intensity, wind, mood, paused])

  useEffect(() => {
    if (shakeKey > 0) engineRef.current?.shake()
  }, [shakeKey])

  useEffect(() => {
    if (clearKey > 0) engineRef.current?.clear()
  }, [clearKey])

  useEffect(() => {
    if (snowmanKey > 0) engineRef.current?.addSnowman()
  }, [snowmanKey])

  return (
    <div className="stage">
      <canvas ref={canvasRef} aria-label="Snowy village scene with a friendly snowman" role="img" />
    </div>
  )
}
