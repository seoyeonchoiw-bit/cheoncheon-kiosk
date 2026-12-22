import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Layout from '../components/Layout.tsx'
import { DEMO_NICKNAME, demoFor } from '../data/demoRecords.ts'
import { formatDate, formatDuration } from '../lib/format.ts'
import { callName, getNickname } from '../lib/nickname.ts'
import { loadRecords } from '../lib/records.ts'
import type { LoadResult, PracticeRecord } from '../lib/records.ts'
import { KIND_NAMES, MODE_NAMES, praiseLatest, STEP_NAMES, summarize } from '../lib/stats.ts'

// 화면 5. 결과·내 기록 (docs/PRD.md 6장, 7-6)
export default function Records() {
  const navigate = useNavigate()
  const [state, setState] = useState<LoadResult | null>(null)
  const [demo, setDemo] = useState(false)
  const [tab, setTab] = useState<'all' | 'cafe' | 'train'>('all')

  const load = useCallback(() => {
    setState(null)
    loadRecords().then(setState)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const nickname = demo ? DEMO_NICKNAME : getNickname()
  const all: PracticeRecord[] = demo ? demoFor() : (state?.records ?? [])
  const records = tab === 'all' ? all : all.filter((r) => r.kind === tab)
  const s = summarize(records)
  const praise = praiseLatest(records)

  return (
    <Layout>
      <h1 className="title">{callName(nickname)}의 연습 기록</h1>

      {demo && (
        <p className="demo-banner">
          🎬 지금은 <strong>예시 기록</strong>이에요. (가상의 인물, 시연용)
          <button type="button" className="link-btn" onClick={() => setDemo(false)}>
            내 기록으로 돌아가기
          </button>
        </p>
      )}

      {!demo && state?.source === 'failed' && (
        <div className="card">
          <p>기록을 불러오지 못했어요. 이 휴대폰에 저장된 기록만 먼저 보여 드릴게요.</p>
          <button type="button" className="btn btn--sub" onClick={load}>
            다시 불러오기
          </button>
        </div>
      )}

      {!demo && state === null ? (
        <div className="card">기록을 불러오고 있어요…</div>
      ) : all.length === 0 ? (
        <>
          <div className="card">
            <p>아직 연습 기록이 없어요. 첫 연습을 시작해 볼까요?</p>
          </div>
          <button type="button" className="btn btn--go btn--big" onClick={() => navigate('/choose/cafe')}>
            ☕ 카페에서 주문해 보기
          </button>
        </>
      ) : (
        <>
          <div className="k-tabs" role="tablist" aria-label="연습 종류">
            {(['all', 'cafe', 'train'] as const).map((t) => (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                className={`k-btn k-tab${tab === t ? ' k-tab--on' : ''}`}
                onClick={() => setTab(t)}
              >
                {t === 'all' ? '전체' : KIND_NAMES[t]}
              </button>
            ))}
          </div>

          {praise && (
            <p className="praise praise--records" role="status">
              <span className="praise__label">최근 연습</span>
              <span>
                <span aria-hidden="true">👏</span> {praise}
              </span>
            </p>
          )}

          <section className="summary" aria-label="요약">
            <div className="card stat">
              <span className="card__label">성공한 연습</span>
              <span className="stat__number">{s.successCount}번</span>
              <span className="stamps" aria-hidden="true">
                {'☕'.repeat(Math.min(s.successCount % 10 || (s.successCount ? 10 : 0), 10))}
              </span>
              {s.successCount >= 10 && <span className="badge">🏅 단골손님 {Math.floor(s.successCount / 10)}번째</span>}
            </div>

            <div className="card stat">
              <span className="card__label">처음보다</span>
              {s.progress.length === 0 ? (
                <span>한 번 더 연습하면 얼마나 빨라졌는지 보여 드릴게요.</span>
              ) : (
                s.progress.map((g, i) => (
                  <div key={`${g.kind}-${g.mode}`} className={i === 0 ? 'progress' : 'progress progress--sub'}>
                    <span className="stat__source">
                      {KIND_NAMES[g.kind]} · {MODE_NAMES[g.mode]} (성공 {g.count}번)
                    </span>
                    {g.fasterSec > 0 ? (
                      <span className={i === 0 ? 'stat__number' : 'progress__line'}>
                        {formatDuration(g.fasterSec)} 빨라졌어요
                      </span>
                    ) : (
                      <span className="progress__line">오늘은 천천히 하셨네요. 괜찮아요!</span>
                    )}
                    <span>
                      {formatDuration(g.first.duration_sec)} → {formatDuration(g.latest.duration_sec)}, 실수{' '}
                      {g.first.mistakes}번 → {g.latest.mistakes}번
                    </span>
                  </div>
                ))
              )}
            </div>

            {s.hardestStep && (
              <div className="card stat">
                <span className="card__label">가장 어려웠던 단계 (최근 5번)</span>
                <span className="stat__number">{STEP_NAMES[s.hardestStep] ?? s.hardestStep}</span>
              </div>
            )}
          </section>

          <section className="btn-stack" aria-label="연습 목록">
            <h2 className="section-title">연습 목록</h2>
            {records.length === 0 && <div className="card">이 종류는 아직 기록이 없어요.</div>}
            <ul className="history">
              {[...records].reverse().map((r) => (
                <li key={r.id} className="history__item">
                  <div className="history__top">
                    <strong>
                      {KIND_NAMES[r.kind]} · {MODE_NAMES[r.mode]}
                      {r.kind === 'cafe' && r.level === 2 ? ' · 2단계' : ''}
                    </strong>
                    <span className={r.success ? 'tag tag--ok' : 'tag'}>{r.success ? '성공' : '중간에 멈춤'}</span>
                  </div>
                  <span>
                    {formatDuration(r.duration_sec)} · 실수 {r.mistakes}번
                  </span>
                  <span className="history__date">{formatDate(r.created_at)}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <div className="btn-stack">
        <button type="button" className="btn" onClick={() => navigate('/')}>
          연습하러 가기
        </button>
        {!demo && (
          <button
            type="button"
            className="btn btn--sub"
            onClick={() => {
              setDemo(true)
              setTab('all')
            }}
          >
            🎬 예시 기록 보기
          </button>
        )}
      </div>
    </Layout>
  )
}
