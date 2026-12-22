import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { MascotArt } from '../art/CafeArt.tsx'
import Helper from '../components/Helper.tsx'
import Layout from '../components/Layout.tsx'
import StepBar from '../components/StepBar.tsx'
import { parseSender } from '../data/missions.ts'
import { formatDuration } from '../lib/format.ts'
import { callName, getNickname } from '../lib/nickname.ts'
import { loadRecords, saveRecord } from '../lib/records.ts'
import { praiseLatest } from '../lib/stats.ts'
import { absoluteUrl, shareLink } from '../lib/share.ts'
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
  /** 처음에 보여 줄 대기 화면 광고 포스터 */
  poster: ReactNode
}

/** 도전 모드 제한 시간 (넉넉하게, docs/PRD.md 5-2 N2) */
export const CHALLENGE_SEC = { cafe: 120, train: 180 } as const
const EXTEND_AT = 20
const EXTEND_BY = 60

// 카페·기차 연습이 함께 쓰는 틀: 단계 막대, 키오스크 화면, 안내 띠, 완료 화면
export default function PracticeShell({ scenario, mode, level, missionId, doneArt, doneTitle, againPath, poster }: Props) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const sender = parseSender(params.get('from'))
  const p = usePractice(scenario, mode)
  const saved = useRef(false)
  const [saveState, setSaveState] = useState<'saving' | 'online' | 'local'>('saving')
  const [shareMsg, setShareMsg] = useState<string | null>(null)
  const [praise, setPraise] = useState<string | null>(null)
  // 진짜 키오스크처럼: 대기 화면(광고) → 미션 카드 → 연습 시작
  const [phase, setPhase] = useState<'poster' | 'mission' | 'play'>('poster')
  const orderNo = useMemo(() => String(Math.floor(Math.random() * 900) + 100), [])

  // ---- 도전 모드 타이머 ----
  const isChallenge = mode === 'challenge'
  const limit = CHALLENGE_SEC[scenario.kind]
  const [left, setLeft] = useState<number>(limit)
  const [askExtend, setAskExtend] = useState(false)
  const [extended, setExtended] = useState(false)
  const [timeUp, setTimeUp] = useState(false)

  const base = { kind: scenario.kind, mode, level, mission_id: missionId }

  useEffect(() => {
    if (!isChallenge || phase !== 'play' || p.result || timeUp || askExtend) return
    const id = window.setInterval(() => setLeft((l) => l - 1), 1000)
    return () => window.clearInterval(id)
  }, [isChallenge, phase, p.result, timeUp, askExtend])

  useEffect(() => {
    if (!isChallenge || p.result || timeUp) return
    if (left === EXTEND_AT && !extended) setAskExtend(true)
    if (left <= 0) {
      setTimeUp(true)
      if (!saved.current) {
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
    }
    // 남은 시간이 바뀔 때만 확인
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left])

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
    })
      .then((r) => {
        setSaveState(r.online ? 'online' : 'local')
        // 방금 기록을 같은 미션의 지난 기록과 비교해 한 줄 칭찬
        return loadRecords()
      })
      .then((l) => setPraise(praiseLatest(l.records)))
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

  async function sendResult() {
    if (!p.result) return
    const nickname = getNickname() ?? '손님'
    const q = new URLSearchParams({
      m: missionId,
      n: nickname,
      s: String(p.result.durationSec),
      e: String(p.result.mistakes),
      mode,
    })
    const r = await shareLink(
      '천천히 키오스크 결과',
      `${callName(nickname)}이 키오스크 미션을 해냈어요! (${formatDuration(p.result.durationSec)}, 실수 ${p.result.mistakes}번)`,
      absoluteUrl(`/r?${q.toString()}`),
    )
    setShareMsg(
      r === 'shared'
        ? '보냈어요!'
        : r === 'copied'
          ? '결과 링크를 복사했어요. 카톡 대화창에 붙여 넣어 보내 주세요.'
          : '자동으로 보내지 못했어요. 잠시 뒤 다시 눌러 주세요.',
    )
  }

  async function sendMission() {
    const r = await shareLink(
      '천천히 키오스크 미션',
      `방금 내가 한 키오스크 연습이에요. 너도 해 볼래? ${scenario.missionText}`,
      absoluteUrl(`/m?mission=${missionId}&from=가족`),
    )
    setShareMsg(r === 'copied' ? '미션 링크를 복사했어요. 카톡에 붙여 넣어 보내 주세요.' : r === 'shared' ? '보냈어요!' : null)
  }

  const lastBar = scenario.barLabels.length - 1

  if (timeUp) {
    return (
      <Layout>
        <div className="kiosk kiosk--done">
          <p className="done__title">⏱ 시간이 다 됐어요</p>
          <p>괜찮아요! 실제 가게에서는 천천히 하셔도 돼요. 도전은 연습일 뿐이에요.</p>
        </div>
        <div className="btn-stack">
          <button type="button" className="btn btn--go btn--big" onClick={() => navigate(againPath)}>
            다시 해 보기
          </button>
          <button type="button" className="btn" onClick={() => navigate('/')}>
            처음으로
          </button>
        </div>
      </Layout>
    )
  }

  if (p.result) {
    return (
      <Layout>
        <StepBar steps={scenario.barLabels} current={lastBar} />
        <div className={`machine machine--${scenario.kind}`}>
        <div className="machine__top" aria-hidden="true">
          <span className="machine__cam" />
        </div>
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
          {praise && (
            <p className="praise" role="status">
              <span aria-hidden="true">👏</span> {praise}
            </p>
          )}
          <p className="done__stamp" aria-label="도장 하나를 받았어요">
            <span className="stamp">{scenario.kind === 'train' ? '🚆' : '☕'}</span> 도장 하나를 받았어요!
          </p>
        </div>
        </div>
        <Helper tone="guide" text={isChallenge ? '도전 성공! 정말 대단하세요! 🏅' : '정말 잘하셨어요! 🎉'} />
        <p className="save-note" role="status">
          {saveState === 'saving' && '기록을 저장하고 있어요…'}
          {saveState === 'online' && '✔ 기록을 저장했어요.'}
          {saveState === 'local' && '지금은 기록이 이 휴대폰에만 저장돼요. 연습은 그대로 할 수 있어요.'}
        </p>
        <div className="btn-stack">
          <button type="button" className={`btn btn--big${sender ? ' btn--go' : ''}`} onClick={sendResult}>
            📤 {sender ? `${sender}에게 결과 보내기` : '가족에게 결과 보내기'}
          </button>
          {shareMsg && (
            <p className="save-note" role="status">
              {shareMsg}
            </p>
          )}
          <button type="button" className={`btn${sender ? '' : ' btn--go'}`} onClick={() => navigate('/records')}>
            내 기록 보기
          </button>
          <button type="button" className="btn" onClick={() => navigate(againPath)}>
            한 번 더 연습하기
          </button>
          <button type="button" className="link-btn" onClick={sendMission}>
            💌 방금 한 주문을 손주에게 문제로 보내기
          </button>
        </div>
      </Layout>
    )
  }

  const waiting = Math.min(5, 1 + Math.floor((limit - left) / 20))

  return (
    <Layout homeLabel="연습 그만하기" onHome={quit} immersive>
      {phase === 'play' && <StepBar steps={scenario.barLabels} current={p.screen.bar} />}
      {phase === 'play' && mode !== 'guide' && (
        <p className="mission-mini">
          <span className="mission-mini__tag">미션</span>
          {scenario.missionText}
        </p>
      )}
      {isChallenge && phase === 'play' && (
        <div className="timer" role="timer" aria-label={`남은 시간 ${left}초`}>
          <span className={`timer__left${left <= EXTEND_AT ? ' timer__left--low' : ''}`}>⏱ {left}초</span>
          <span className="timer__queue" aria-hidden="true">
            {'🧍'.repeat(waiting)}
          </span>
          <span className="timer__label">기다리는 사람 {waiting}명</span>
        </div>
      )}

      {phase !== 'play' ? (
        <Helper
          tone="guide"
          text={
            phase === 'poster'
              ? '안녕하세요, 저는 천천이예요. 키오스크는 처음에 이런 광고 화면이 나와요. 화면 아무 곳이나 눌러 보세요.'
              : "미션을 읽어 보시고, 초록색 '시작하기'를 눌러 보세요. 천천히 하셔도 돼요."
          }
        />
      ) : p.feedback ? (
        <Helper tone="feedback" text={p.feedback} />
      ) : (
        p.hintOn && <Helper tone="guide" text={p.guideText} />
      )}

      <div className={`machine machine--${scenario.kind}`}>
      <div className="machine__top" aria-hidden="true">
        <span className="machine__cam" />
      </div>
      {phase === 'poster' ? (
        <div className="kiosk kiosk--poster">
          <button type="button" className="poster-tap" onClick={() => setPhase('mission')}>
            {poster}
            <span className="poster-tap__hint">
              <span aria-hidden="true">👆</span> 화면을 눌러 주세요
            </span>
          </button>
        </div>
      ) : phase === 'mission' ? (
        <div className="kiosk kiosk--mission">
          <div className="mission-card" role="dialog" aria-label="오늘의 미션">
            <MascotArt className="mission-card__mascot" />
            <span className="mission-card__label">오늘의 미션</span>
            <p className="mission-card__text">{scenario.missionText}</p>
            <p className="mission-card__note">
              {mode === 'guide'
                ? '누를 곳을 노란 테두리로 알려 드려요.'
                : mode === 'solo'
                  ? '이번엔 혼자 해 봐요. 두 번 막히면 힌트를 켜 드려요.'
                  : `${limit}초 안에 해 봐요. 시간이 모자라면 연장할 수 있어요.`}
            </p>
            <button
              type="button"
              className="k-btn k-btn--go"
              onClick={() => {
                p.resetClock()
                setPhase('play')
              }}
            >
              시작하기
            </button>
          </div>
        </div>
      ) : (
      <div className="kiosk" key={p.screen.id}>
        {p.screen.render(p.ctx)}
        {p.screen.status && <p className="kiosk__status">{p.screen.status}</p>}
        {askExtend && (
          <div className="k-popup-wrap k-popup-wrap--over">
            <div className="k-popup" role="dialog" aria-label="시간 연장">
              <p className="k-popup__title">시간을 연장할까요?</p>
              <p className="k-popup__text">실제 키오스크에도 이런 창이 자주 나와요</p>
              <div className="k-grid">
                <button
                  type="button"
                  className="k-btn"
                  onClick={() => {
                    setAskExtend(false)
                    setExtended(true)
                  }}
                >
                  괜찮아요
                </button>
                <button
                  type="button"
                  className="k-btn k-btn--go"
                  onClick={() => {
                    setLeft((l) => l + EXTEND_BY)
                    setAskExtend(false)
                    setExtended(true)
                  }}
                >
                  연장하기 (+{EXTEND_BY}초)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      )}
      <div className="machine__bottom" aria-hidden="true">
        <span className="machine__slot">
          <span className="machine__hole" />
          카드
        </span>
        <span className="machine__slot">
          <span className="machine__hole machine__hole--wide" />
          {scenario.kind === 'train' ? '승차권' : '영수증'}
        </span>
      </div>
      </div>

      {phase === 'play' && p.screen.allowBack && (
        <button type="button" className="btn btn--sub" onClick={p.back}>
          ← 이전으로
        </button>
      )}
    </Layout>
  )
}
