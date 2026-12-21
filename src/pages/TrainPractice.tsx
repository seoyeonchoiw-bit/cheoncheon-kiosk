import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { findTrainMission } from '../data/missions.ts'
import { START_STATION } from '../data/stations.ts'
import PracticeShell from '../practice/PracticeShell.tsx'
import { TICKET_INFO, buildTrainScenario } from '../practice/train.tsx'
import type { Mode } from '../practice/types.ts'

// 화면 4. 기차표 예매 연습 — 가상 「한빛역」 발매기 (docs/PRD.md 6장)
export default function TrainPractice() {
  const [params] = useSearchParams()
  const m = params.get('mode')
  const mode: Mode = m === 'solo' || m === 'challenge' ? m : 'guide'
  const mission = findTrainMission(params.get('mission'))
  const scenario = useMemo(() => buildTrainScenario(mission), [mission])
  const info = TICKET_INFO(mission)

  return (
    <PracticeShell
      key={`${mission.id}-${mode}-${params.get('t') ?? ''}`}
      scenario={scenario}
      mode={mode}
      level={1}
      missionId={mission.id}
      doneTitle="표를 잘 사셨어요!"
      againPath={`/choose/train?mission=${mission.id}`}
      doneArt={(no) => (
        <div className="ticket">
          <span className="ticket__stamp">연습용</span>
          <span className="ticket__title">승차권</span>
          <span className="ticket__route">
            {START_STATION} → {info.dest.name}
          </span>
          <span>
            {info.date} {info.train.depart} 출발
          </span>
          <span>
            {info.train.name} · 3호차 {Number(no) % 40 + 1}번
          </span>
          <span>어르신 {mission.seniors}명</span>
        </div>
      )}
    />
  )
}
