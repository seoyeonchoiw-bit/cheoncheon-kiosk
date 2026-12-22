import { useEffect, useRef, useState } from 'react'
import { MascotArt } from '../art/CafeArt.tsx'

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

/** 브라우저에 한국어 목소리가 있으면 그것으로 고릅니다 */
function koreanVoice(): SpeechSynthesisVoice | undefined {
  return window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('ko'))
}

/**
 * 도우미 거북이 「천천이」가 말풍선으로 안내.
 * '🔊 읽어 주기'를 누르면 브라우저 기본 음성 합성으로 한국어로 천천히(0.9배) 읽고, 다시 누르면 멈춥니다.
 */
export default function Helper({ tone, text }: { tone: 'guide' | 'feedback'; text: string }) {
  const [speaking, setSpeaking] = useState(false)
  const current = useRef<SpeechSynthesisUtterance | null>(null)

  // 문장이 바뀌거나 화면을 떠나면 읽던 것을 멈춤
  useEffect(() => {
    return () => {
      if (canSpeak && current.current) {
        current.current = null
        window.speechSynthesis.cancel()
      }
      setSpeaking(false)
    }
  }, [text])

  function toggle() {
    if (!canSpeak) return
    const synth = window.speechSynthesis
    if (speaking) {
      current.current = null
      synth.cancel()
      setSpeaking(false)
      return
    }
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'ko-KR'
    u.rate = 0.9
    const voice = koreanVoice()
    if (voice) u.voice = voice
    const done = () => {
      if (current.current === u) {
        current.current = null
        setSpeaking(false)
      }
    }
    u.onend = done
    u.onerror = done
    current.current = u
    setSpeaking(true)
    synth.speak(u)
  }

  return (
    <div className={`helper helper--${tone}`}>
      <MascotArt className="helper__mascot" />
      <div className="helper__bubble">
        <p className="helper__text" role="status" aria-live="polite">
          {text}
        </p>
        {canSpeak && (
          <button type="button" className="helper__speak" aria-pressed={speaking} onClick={toggle}>
            {speaking ? '⏹ 멈추기' : '🔊 읽어 주기'}
          </button>
        )}
      </div>
    </div>
  )
}
