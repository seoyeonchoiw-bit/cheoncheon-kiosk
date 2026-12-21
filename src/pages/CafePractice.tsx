import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { STORE_NAME } from '../data/menu.ts'
import { findCafeMission } from '../data/missions.ts'
import PracticeShell from '../practice/PracticeShell.tsx'
import { buildCafeScenario } from '../practice/cafe.tsx'
import type { Mode } from '../practice/types.ts'

// 화면 3. 카페 주문 연습 — 가상 「햇살다방」 (docs/PRD.md 6장)
export default function CafePractice() {
  const [params] = useSearchParams()
  const m = params.get('mode')
  const mode: Mode = m === 'solo' || m === 'challenge' ? m : 'guide'
  const level: 1 | 2 = params.get('level') === '2' ? 2 : 1
  const mission = findCafeMission(params.get('mission'))
  const scenario = useMemo(() => buildCafeScenario(mission, level), [mission, level])

  return (
    <PracticeShell
      key={`${mission.id}-${mode}-${level}-${params.get('t') ?? ''}`}
      scenario={scenario}
      mode={mode}
      level={level}
      missionId={mission.id}
      doneTitle="주문이 끝났어요!"
      againPath={`/choose/cafe?mission=${mission.id}`}
      doneArt={(no) => (
        <div className="receipt">
          <span className="receipt__store">☀️ {STORE_NAME}</span>
          <span className="receipt__label">연습 주문번호</span>
          <span className="receipt__no">{no}</span>
        </div>
      )}
    />
  )
}
