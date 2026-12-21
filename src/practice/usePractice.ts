import { useCallback, useRef, useState } from 'react'
import type { Mode, Scenario, ScreenCtx } from './types.ts'

export type PracticeResult = {
  durationSec: number
  mistakes: number
  mistakesByStep: Record<string, number>
}

/**
 * 연습 진행 장치 (카페·기차가 함께 씀).
 * - 정답 버튼만 다음으로 넘어가고, 틀리면 실수를 세고 다정한 문구를 보여 줍니다.
 * - 따라하기: 늘 강조 / 혼자 해 보기: 같은 화면에서 2번 틀리면 강조를 켬
 * - 같은 화면에서 3번 틀리면 손가락 표시
 * - 시간 제한 없음. 첫 화면이 뜬 순간부터 완료까지 시간을 잽니다.
 */
export function usePractice(scenario: Scenario, mode: Mode) {
  const [screenIdx, setScreenIdx] = useState(0)
  const [targetIdx, setTargetIdx] = useState(0)
  const [screenWrong, setScreenWrong] = useState(0)
  const [feedback, setFeedback] = useState<string | null>(null)
  const [mistakesByStep, setMistakesByStep] = useState<Record<string, number>>({})
  const [result, setResult] = useState<PracticeResult | null>(null)
  const [touched, setTouched] = useState(false)
  const startedAt = useRef(Date.now())

  const screen = scenario.screens[screenIdx]
  const hintOn = mode === 'guide' || screenWrong >= 2
  const pointerOn = screenWrong >= 3
  const expected = screen?.targets[targetIdx]

  const goToScreen = useCallback((idx: number) => {
    setScreenIdx(idx)
    setTargetIdx(0)
    setScreenWrong(0)
    setFeedback(null)
  }, [])

  const tap = useCallback(
    (id: string) => {
      if (result || !screen) return
      setTouched(true)

      if (id === expected) {
        setFeedback(null)
        if (targetIdx + 1 < screen.targets.length) {
          setTargetIdx(targetIdx + 1)
          return
        }
        if (screenIdx + 1 < scenario.screens.length) {
          goToScreen(screenIdx + 1)
          return
        }
        const finalMistakes = mistakesByStep
        setResult({
          durationSec: Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)),
          mistakes: Object.values(finalMistakes).reduce((a, b) => a + b, 0),
          mistakesByStep: finalMistakes,
        })
        return
      }

      // 틀린 버튼: 화면은 그대로, 실수만 셈
      const nextWrong = screenWrong + 1
      setScreenWrong(nextWrong)
      setMistakesByStep((prev) => ({ ...prev, [screen.group]: (prev[screen.group] ?? 0) + 1 }))

      if (mode === 'guide' || nextWrong >= 2) {
        const msg = screen.wrong(id, targetIdx)
        setFeedback(mode !== 'guide' && nextWrong === 2 ? `${msg} 힌트를 켜 드릴게요.` : msg)
      } else {
        setFeedback(`괜찮아요! 천천히 다시 찾아볼까요? 미션: ${scenario.missionText}`)
      }
    },
    [expected, goToScreen, mistakesByStep, mode, result, scenario, screen, screenIdx, screenWrong, targetIdx],
  )

  const back = useCallback(() => {
    if (screenIdx > 0) goToScreen(screenIdx - 1)
  }, [goToScreen, screenIdx])

  const ctx: ScreenCtx = {
    targetIdx,
    button: (id: string) => ({
      onClick: () => tap(id),
      highlight: hintOn && id === expected,
      pointer: pointerOn && id === expected,
    }),
  }

  /** 대기 화면·미션 카드를 지나 진짜로 시작할 때 시간을 처음부터 잽니다 */
  const resetClock = useCallback(() => {
    startedAt.current = Date.now()
  }, [])

  /** 중간에 그만둘 때 저장할 값 */
  const snapshot = (): PracticeResult => ({
    durationSec: Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)),
    mistakes: Object.values(mistakesByStep).reduce((a, b) => a + b, 0),
    mistakesByStep,
  })

  return {
    screen,
    screenIdx,
    ctx,
    hintOn,
    guideText: screen?.guide[targetIdx] ?? '',
    feedback,
    result,
    touched,
    back,
    snapshot,
    resetClock,
  }
}
