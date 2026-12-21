import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout.tsx'
import StepBar from '../components/StepBar.tsx'
import { formatDuration } from '../lib/format.ts'
import { saveRecord } from '../lib/records.ts'
import type { Mode, Scenario } from './types.ts'
import { usePractice } from './usePractice.ts'

type Props = {
  scenario: Scenario
  mode: Mode
  level: number
  missionId: string
  /** 완료 화면 위쪽 큰 그림 (주문번호, 승차권 등) */
  doneArt: (orderNo: string) => ReactNode
  doneTitle: string
  againPath: string
}

// 카페·기차 연습이 함께 쓰는 틀: 단계 막대, 키오스크 화면, 안내 띠, 완료 화면
export default function PracticeShell({ scenario, mode, level, missionId, doneArt, doneTitle, againPath }: Props) {
  const navigate = useNavigate()
  const p = usePractice(scenario, mode)
  const saved = useRef(false)
  const [saveState, setSaveState] = useState<'saving' | 'online' | 'local'>('saving')
  const orderNo = useMemo(() => String(Math.floor(Math.random() * 900) + 100), [])

  const base = { kind: scenario.kind, mode, level, mission_id: missionId }

  useEffect(() => {
    if (!p.result || saved.current) return
    saved.current = true
    saveRecord({
      kind: scenario.kind,
      mode,
      level,
      mission_id: missionId,
      duration_sec: p.result.durationSec,
      mistakes: p.result.mistakes,
      mistakes_by_step: p.result.mistakesByStep,
      success: true,
    }).then((r) => setSaveState(r.online ? 'online' : 'local'))
  }, [p.result, scenario.kind, mode, level, missionId])

  function quit() {
    // 한 번이라도 눌러 본 연습만 "그만둔 기록"으로 남김 (어느 단계에서 멈췄는지 보려고)
    if (p.touched && !p.result && !saved.current) {
      saved.current = true
      const snap = p.snapshot()
      void saveRecord({
        ...base,
        duration_sec: snap.durationSec,
        mistakes: snap.mistakes,
        mistakes_by_step: snap.mistakesByStep,
        success: false,
      })
    }
    navigate('/')
  }

  const lastBar = scenario.barLabels.length - 1

  if (p.result) {
    return (
      <Layout>
        <StepBar steps={scenario.barLabels} current={lastBar} />
        <div className="kiosk kiosk--done">
          {doneArt(orderNo)}
          <p className="done__title">{doneTitle}</p>
          <div className="done__stats">
            <div className="done__stat">
              <span className="card__label">걸린 시간</span>
              <strong>{formatDuration(p.result.durationSec)}</strong>
            </div>
            <div className="done__stat">
              <span className="card__label">실수</span>
              <strong>{p.result.mistakes}번</strong>
            </div>
          </div>
          <p className="done__stamp" aria-label="도장 하나를 받았어요">
            <span className="stamp">{scenario.kind === 'train' ? '🚆' : '☕'}</span> 도장 하나를 받았어요!
          </p>
        </div>
        <p className="guide-bar">정말 잘하셨어요! 🎉</p>
        <p className="save-note" role="status">
          {saveState === 'saving' && '기록을 저장하고 있어요…'}
          {saveState === 'online' && '✔ 기록을 저장했어요.'}
          {saveState === 'local' && '지금은 기록이 이 휴대폰에만 저장돼요. 연습은 그대로 할 수 있어요.'}
        </p>
        <div className="btn-stack">
          <button type="button" className="btn btn--go btn--big" onClick={() => navigate('/records')}>
            내 기록 보기
          </button>
          <button type="button" className="btn" onClick={() => navigate(againPath)}>
            한 번 더 연습하기
          </button>
        </div>
      </Layout>
    )
  }

  return (
    <Layout homeLabel="연습 그만하기" onHome={quit}>
      <StepBar steps={scenario.barLabels} current={p.screen.bar} />
      {mode !== 'guide' && <p className="mission-mini">미션: {scenario.missionText}</p>}

      {p.feedback ? (
        <p className="feedback" role="status" aria-live="polite">
          {p.feedback}
        </p>
      ) : (
        p.hintOn && (
          <p className="guide-bar" aria-live="polite">
            👉 {p.guideText}
          </p>
        )
      )}

      <div className="kiosk" key={p.screen.id}>
        {p.screen.render(p.ctx)}
      </div>

      {p.screen.allowBack && (
        <button type="button" className="btn btn--sub" onClick={p.back}>
          ← 이전으로
        </button>
      )}
    </Layout>
  )
}
