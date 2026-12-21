import type { TrainMission } from '../data/missions.ts'
import { SENIOR_RATE, START_STATION, STATIONS, TRAINS, addMinutes, station } from '../data/stations.ts'
import { formatWon, hasBatchim } from '../lib/format.ts'
import KioskButton from './KioskButton.tsx'
import type { Scenario, Screen } from './types.ts'

// 화면 4. 기차표 예매 연습 — 가상 「한빛역」 발매기 (docs/PRD.md 6장)
// 시작 → 도착역 → 날짜 → 시간·열차 → 인원 → 좌석 → 확인·결제 → 완료

const BAR = ['도착역', '날짜', '시간', '인원', '좌석', '결제', '완료']

function q(word: string, withBatchim: string, withoutBatchim: string): string {
  return `'${word}'${hasBatchim(word) ? withBatchim : withoutBatchim}`
}

function Head({ sub }: { sub?: string }) {
  return (
    <div className="kiosk__head">
      <span className="kiosk__store">🚆 {START_STATION} 승차권 발매기</span>
      {sub && <span className="kiosk__sub">{sub}</span>}
    </div>
  )
}

const DAYS = [
  { id: 'today', name: '오늘', offset: 0 },
  { id: 'tomorrow', name: '내일', offset: 1 },
  { id: 'after', name: '모레', offset: 2 },
] as const

const PERIODS = [
  { id: 'morning', name: '오전' },
  { id: 'afternoon', name: '오후' },
  { id: 'evening', name: '저녁' },
] as const

function dateLabel(offset: number): string {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  const week = '일월화수목금토'[d.getDay()]
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${week})`
}

export const TICKET_INFO = (m: TrainMission) => {
  const dest = station(m.station)
  const train = TRAINS[m.period][0]
  const day = DAYS.find((d) => d.id === m.day)!
  return {
    dest,
    train,
    day,
    date: dateLabel(day.offset),
    arrive: addMinutes(train.depart, dest.minutes),
    fare: Math.round((dest.fare * SENIOR_RATE) / 100) * 100 * m.seniors,
  }
}

export function buildTrainScenario(m: TrainMission): Scenario {
  const info = TICKET_INFO(m)
  const { dest, train, day } = info
  const period = PERIODS.find((p) => p.id === m.period)!
  const trains = TRAINS[m.period]
  const screens: Screen[] = []

  screens.push({
    id: 'start',
    group: 'start',
    bar: 0,
    targets: ['buy'],
    guide: ["'승차권 사기'를 눌러 보세요."],
    wrong: () => "괜찮아요! 오늘은 새로 표를 사 볼게요. '승차권 사기'를 눌러 보세요.",
    render: (ctx) => (
      <>
        <Head />
        <p className="kiosk__question">무엇을 도와드릴까요?</p>
        <div className="btn-stack">
          <KioskButton id="buy" ctx={ctx} className="k-btn--tall">
            <span className="k-emoji" aria-hidden="true">🎫</span>
            승차권 사기
          </KioskButton>
          <KioskButton id="find" ctx={ctx}>
            예약한 표 찾기
          </KioskButton>
        </div>
      </>
    ),
  })

  screens.push({
    id: 'station',
    group: 'station',
    bar: 0,
    targets: [dest.id],
    guide: [`어디로 가세요? ${q(dest.name, '을', '를')} 눌러 보세요.`],
    wrong: (id) => {
      const name = station(id).name
      return `괜찮아요! 그건 ${q(name, '이에요', '예요')}. 가실 곳은 ${q(dest.name, '이에요', '예요')}.`
    },
    render: (ctx) => (
      <>
        <Head sub="어디로 가세요?" />
        <p className="train-from">
          출발: <strong>{START_STATION}</strong> (지금 계신 역)
        </p>
        <div className="k-grid">
          {STATIONS.map((s) => (
            <KioskButton key={s.id} id={s.id} ctx={ctx}>
              {s.name}
            </KioskButton>
          ))}
        </div>
      </>
    ),
  })

  screens.push({
    id: 'date',
    group: 'date',
    bar: 1,
    targets: [day.id],
    guide: [`${q(day.name, '을', '를')} 눌러 보세요.`],
    wrong: () => `괜찮아요! 미션은 ${day.name} 출발이에요.`,
    render: (ctx) => (
      <>
        <Head sub={`${START_STATION} → ${dest.name} · 언제 가세요?`} />
        <div className="btn-stack">
          {DAYS.map((d) => (
            <KioskButton key={d.id} id={d.id} ctx={ctx} className="k-row">
              <span className="k-row__main">{d.name}</span>
              <span className="k-small">{dateLabel(d.offset)}</span>
            </KioskButton>
          ))}
        </div>
      </>
    ),
  })

  screens.push({
    id: 'time',
    group: 'time',
    bar: 2,
    targets: [period.id, train.id],
    guide: [`${q(period.name, '을', '를')} 눌러 보세요.`, '맨 위 열차를 골라 보세요.'],
    wrong: (id, idx) => {
      if (idx === 0 || PERIODS.some((p) => p.id === id))
        return `괜찮아요! ${period.name} 열차를 골라 볼까요? 맨 위쪽 ${q(period.name, '을', '를')} 눌러 보세요.`
      return '괜찮아요! 이번엔 맨 위 열차로 해 볼게요.'
    },
    render: (ctx) => (
      <>
        <Head sub={`${day.name} · 몇 시쯤 가세요?`} />
        <div className="k-tabs">
          {PERIODS.map((p) => (
            <KioskButton
              key={p.id}
              id={p.id}
              ctx={ctx}
              className={`k-tab${ctx.targetIdx >= 1 && p.id === period.id ? ' k-tab--on' : ''}`}
            >
              {p.name}
            </KioskButton>
          ))}
        </div>
        {ctx.targetIdx === 0 ? (
          <p className="kiosk__question">위에서 시간대를 먼저 골라 주세요</p>
        ) : (
          <div className="btn-stack">
            {trains.map((t, i) => (
              <KioskButton key={t.id} id={t.id} ctx={ctx} className="k-row">
                <span className="k-row__main">
                  {t.depart} → {addMinutes(t.depart, dest.minutes)}
                </span>
                <span className="k-small">
                  {t.name} · 남은 좌석 {[42, 17, 8][i]}석
                </span>
              </KioskButton>
            ))}
          </div>
        )}
      </>
    ),
  })

  screens.push({
    id: 'people',
    group: 'people',
    bar: 3,
    targets: ['adult-minus', 'senior-plus', 'people-next'],
    guide: [
      "어르신 표로 바꿔요. 먼저 '어른' 옆 '−'를 눌러 0으로 줄여 보세요.",
      "이제 '어르신' 옆 '+'를 눌러 1로 늘려 보세요. 어르신 할인이 돼요.",
      "어르신 1명이 맞아요. 초록색 '다음'을 눌러 보세요.",
    ],
    wrong: (_id, idx) =>
      [
        "괜찮아요! 지금 어른 1명으로 되어 있어요. 어른 옆 '−'를 눌러 볼까요?",
        "괜찮아요! 이번엔 '어르신' 옆 '+'를 눌러 볼까요?",
        "괜찮아요! 어르신 1명이면 돼요. 초록색 '다음'을 눌러 보세요.",
      ][idx],
    render: (ctx) => {
      const adult = ctx.targetIdx >= 1 ? 0 : 1
      const senior = ctx.targetIdx >= 2 ? 1 : 0
      const rows = [
        { id: 'adult', name: '어른', count: adult },
        { id: 'child', name: '어린이', count: 0 },
        { id: 'senior', name: '어르신(경로)', count: senior },
      ]
      return (
        <>
          <Head sub="몇 명이 타세요?" />
          <ul className="cart">
            {rows.map((r) => (
              <li key={r.id} className="cart__line people-row">
                <span className="cart__name">{r.name}</span>
                <div className="cart__controls">
                  <KioskButton id={`${r.id}-minus`} ctx={ctx} className="k-qty" label={`${r.name} 줄이기`}>
                    −
                  </KioskButton>
                  <span className="cart__qty">{r.count}명</span>
                  <KioskButton id={`${r.id}-plus`} ctx={ctx} className="k-qty" label={`${r.name} 늘리기`}>
                    +
                  </KioskButton>
                </div>
              </li>
            ))}
          </ul>
          <KioskButton id="people-next" ctx={ctx} className="k-btn--go">
            다음
          </KioskButton>
        </>
      )
    },
  })

  screens.push({
    id: 'seat',
    group: 'seat',
    bar: 4,
    targets: ['auto'],
    guide: ["'좌석 자동 배정'을 눌러 보세요."],
    wrong: () => "괜찮아요! 이번엔 기계가 골라 주는 '자동 배정'으로 해 볼게요.",
    render: (ctx) => (
      <>
        <Head sub="좌석은 어떻게 할까요?" />
        <div className="k-grid">
          <KioskButton id="auto" ctx={ctx} className="k-btn--tall">
            <span className="k-emoji" aria-hidden="true">💺</span>
            좌석 자동 배정
          </KioskButton>
          <KioskButton id="manual" ctx={ctx} className="k-btn--tall">
            <span className="k-emoji" aria-hidden="true">👀</span>
            직접 고르기
          </KioskButton>
        </div>
      </>
    ),
  })

  screens.push({
    id: 'pay',
    group: 'pay',
    bar: 5,
    allowBack: true,
    targets: ['pay', 'insert'],
    guide: [
      "내용이 맞는지 보고 '결제하기'를 눌러 보세요.",
      "'카드 넣기'를 눌러 보세요. 연습이라 진짜 돈은 나가지 않아요.",
    ],
    wrong: (_id, idx) =>
      idx === 0
        ? "괜찮아요! 내용을 고치려면 '이전으로'를 누르면 돼요. 맞으면 '결제하기'를 눌러 보세요."
        : "괜찮아요! 큰 '카드 넣기' 버튼을 눌러 보세요.",
    render: (ctx) =>
      ctx.targetIdx === 0 ? (
        <>
          <Head sub="예매 내용을 확인해 주세요" />
          <dl className="summary-list">
            <dt>구간</dt>
            <dd>
              {START_STATION} → {dest.name}
            </dd>
            <dt>날짜</dt>
            <dd>{info.date}</dd>
            <dt>시각</dt>
            <dd>
              {train.depart} 출발 · {info.arrive} 도착
            </dd>
            <dt>열차</dt>
            <dd>{train.name}</dd>
            <dt>인원</dt>
            <dd>어르신 {m.seniors}명</dd>
            <dt>금액</dt>
            <dd>
              <strong>{formatWon(info.fare)}</strong>
            </dd>
          </dl>
          <KioskButton id="pay" ctx={ctx} className="k-btn--go">
            결제하기
          </KioskButton>
        </>
      ) : (
        <>
          <Head sub={`결제 금액 ${formatWon(info.fare)}`} />
          <div className="card-slot" aria-hidden="true">
            <div className="card-slot__machine">
              <div className="card-slot__card">💳</div>
              <div className="card-slot__hole" />
            </div>
          </div>
          <p className="kiosk__question">카드를 넣어 주세요</p>
          <KioskButton id="insert" ctx={ctx} className="k-btn--go">
            💳 카드 넣기 (연습)
          </KioskButton>
        </>
      ),
  })

  // 발매기 아래 띠: 지금까지 고른 예매 내용
  const parts: Record<string, string> = {
    start: `🎫 ${START_STATION}에서 출발`,
    station: `🎫 ${START_STATION} → ?`,
    date: `🎫 ${START_STATION} → ${dest.name}`,
    time: `🎫 ${START_STATION} → ${dest.name} · ${day.name}`,
    people: `🎫 ${dest.name} · ${day.name} ${train.depart}`,
    seat: `🎫 ${dest.name} · ${day.name} ${train.depart} · 어르신 ${m.seniors}명`,
    pay: `🎫 ${dest.name} · ${day.name} ${train.depart} · ${formatWon(info.fare)}`,
  }
  for (const sc of screens) sc.status = parts[sc.id]

  return { kind: 'train', missionText: m.text, barLabels: BAR, screens }
}
