import { CATEGORIES, DESSERT_IDS, LARGE_EXTRA, LEVEL1_MENU_IDS, MENU, STORE_NAME, menuItem } from '../data/menu.ts'
import type { MenuItem } from '../data/menu.ts'
import type { CafeMission } from '../data/missions.ts'
import { formatWon, hasBatchim, josa } from '../lib/format.ts'
import { Cookie, Cheesecake, MenuArt, Muffin, SunLogo } from '../art/CafeArt.tsx'
import KioskButton from './KioskButton.tsx'
import type { Scenario, Screen, ScreenCtx } from './types.ts'

// 화면 3. 카페 주문 연습 — 가상 「햇살다방」 (docs/PRD.md 6장)
// 시작 → 메뉴 → 옵션(한 화면에 한 가지) → 장바구니 → 적립 → 결제 → 완료

const BAR = ['메뉴', '옵션', '장바구니', '결제', '완료']

/** 따옴표 + 조사: q('초코머핀', '을', '를') → "'초코머핀'을" */
function q(word: string, withBatchim: string, withoutBatchim: string): string {
  return `'${word}'${hasBatchim(word) ? withBatchim : withoutBatchim}`
}

/** "괜찮아요! 그건 '유자차'예요. …" */
function itWas(label: string, hint: string): string {
  return `괜찮아요! 그건 '${josa(label, "'이에요", "'예요")}. ${hint}`
}

function Head({ sub }: { sub?: string }) {
  return (
    <div className="kiosk__head">
      <span className="kiosk__store">
        <SunLogo /> {STORE_NAME}
      </span>
      {sub && <span className="kiosk__sub">{sub}</span>}
    </div>
  )
}

function MenuCard({ item, ctx }: { item: MenuItem; ctx: ScreenCtx }) {
  return (
    <KioskButton id={item.id} ctx={ctx} className="menu-card">
      <span className="menu-card__emoji" aria-hidden="true">
        <MenuArt id={item.id} />
      </span>
      <span className="menu-card__name">{item.name}</span>
      <span className="menu-card__price">{formatWon(item.price)}</span>
    </KioskButton>
  )
}

export function buildCafeScenario(m: CafeMission, level: 1 | 2): Scenario {
  const drink = menuItem(m.drink)
  const dessert = m.dessert ? menuItem(m.dessert) : null
  const tempLabel = m.temp === 'hot' ? '따뜻하게' : '차갑게'
  const sizeLabel = m.size === 'regular' ? '보통' : '크게'
  const placeLabel = m.place === 'togo' ? '포장해 갈게요' : '매장에서 먹어요'
  const screens: Screen[] = []

  // 0. 시작: 매장/포장
  screens.push({
    id: 'place',
    group: 'menu',
    bar: 0,
    targets: [m.place],
    guide: [
      m.place === 'togo'
        ? "포장해 가실 거예요. '포장해 갈게요'를 눌러 보세요."
        : "매장에서 드시고 가요. '매장에서 먹어요'를 눌러 보세요.",
    ],
    wrong: () => `괜찮아요! 이번 주문은 ${m.place === 'togo' ? '포장이에요' : '매장에서 먹기예요'}. ${q(placeLabel, '을', '를')} 눌러 보세요.`,
    render: (ctx) => (
      <>
        <Head />
        <p className="kiosk__question">주문하시려면 아래를 눌러 주세요</p>
        <div className="k-grid">
          <KioskButton id="here" ctx={ctx} className="k-btn--tall">
            <span className="k-emoji" aria-hidden="true">🪑</span>
            매장에서 먹어요
          </KioskButton>
          <KioskButton id="togo" ctx={ctx} className="k-btn--tall">
            <span className="k-emoji" aria-hidden="true">🛍️</span>
            포장해 갈게요
          </KioskButton>
        </div>
      </>
    ),
  })

  // 1. 메뉴 고르기
  if (level === 1) {
    const items = LEVEL1_MENU_IDS.map(menuItem)
    screens.push({
      id: 'menu',
      group: 'menu',
      bar: 0,
      targets: [drink.id],
      guide: [`${q(drink.name, '을', '를')} 찾아 눌러 보세요.`],
      wrong: (id) => itWas(menuItem(id).name, `${q(drink.name, '을', '를')} 찾아볼까요?`),
      render: (ctx) => (
        <>
          <Head sub="메뉴를 골라 주세요" />
          <div className="k-grid">
            {items.map((item) => (
              <MenuCard key={item.id} item={item} ctx={ctx} />
            ))}
          </div>
        </>
      ),
    })
  } else {
    const targetCat = CATEGORIES.find((c) => c.id === drink.category)!
    const startCat = CATEGORIES.find((c) => c.id !== drink.category)!
    screens.push({
      id: 'menu',
      group: 'menu',
      bar: 0,
      targets: [`tab-${targetCat.id}`, drink.id],
      guide: [`먼저 위쪽 ${q(targetCat.name, '을', '를')} 눌러 보세요.`, `${q(drink.name, '을', '를')} 찾아 눌러 보세요.`],
      wrong: (id, idx) => {
        if (id.startsWith('tab-')) {
          const cat = CATEGORIES.find((c) => `tab-${c.id}` === id)!
          return itWas(cat.name, `${q(drink.name, '은', '는')} '${targetCat.name}' 안에 있어요.`)
        }
        if (idx === 0) return `괜찮아요! 먼저 위쪽 줄에서 ${q(targetCat.name, '을', '를')} 눌러야 해요. 위쪽 줄도 누르는 버튼이에요.`
        return itWas(menuItem(id).name, `${q(drink.name, '을', '를')} 찾아볼까요?`)
      },
      render: (ctx) => {
        const active = ctx.targetIdx === 0 ? startCat : targetCat
        const items = MENU.filter((item) => item.category === active.id)
        return (
          <>
            <Head sub="메뉴를 골라 주세요" />
            <div className="k-tabs" role="tablist">
              {CATEGORIES.map((c) => (
                <KioskButton
                  key={c.id}
                  id={`tab-${c.id}`}
                  ctx={ctx}
                  className={`k-tab${c.id === active.id ? ' k-tab--on' : ''}`}
                >
                  {c.name}
                </KioskButton>
              ))}
            </div>
            <div className="k-grid">
              {items.map((item) => (
                <MenuCard key={item.id} item={item} ctx={ctx} />
              ))}
            </div>
          </>
        )
      },
    })
  }

  // 2. 옵션: 한 화면에 한 가지씩
  if (drink.hasOptions) {
    screens.push({
      id: 'temp',
      group: 'option',
      bar: 1,
      targets: [m.temp],
      guide: [
        m.temp === 'hot'
          ? "따뜻한 음료예요. 빨간 '따뜻하게'를 눌러 보세요."
          : "차가운 음료예요. 파란 '차갑게'를 눌러 보세요.",
      ],
      wrong: () =>
        `괜찮아요! ${m.temp === 'hot' ? '차가운' : '따뜻한'} 쪽을 누르셨네요. 미션은 '${m.temp === 'hot' ? '따뜻한' : '차가운'}' ${josa(drink.name, '이에요', '예요')}.`,
      render: (ctx) => (
        <>
          <Head sub={`${drink.name} · 온도를 골라 주세요`} />
          <div className="k-grid">
            <KioskButton id="hot" ctx={ctx} className="k-btn--tall k-btn--warm">
              <span className="k-art" aria-hidden="true">
                <MenuArt id={drink.id} temp="hot" />
              </span>
              따뜻하게
            </KioskButton>
            <KioskButton id="iced" ctx={ctx} className="k-btn--tall k-btn--cool">
              <span className="k-art" aria-hidden="true">
                <MenuArt id={drink.id} temp="iced" />
              </span>
              차갑게
            </KioskButton>
          </div>
        </>
      ),
    })

    screens.push({
      id: 'size',
      group: 'option',
      bar: 1,
      targets: [m.size],
      guide: [m.size === 'regular' ? "'보통'을 눌러 보세요." : "큰 것으로 드릴게요. '크게'를 눌러 보세요."],
      wrong: () => `괜찮아요! 미션은 '${sizeLabel}' 크기예요.`,
      render: (ctx) => (
        <>
          <Head sub={`${drink.name} · 크기를 골라 주세요`} />
          <div className="k-grid">
            <KioskButton id="regular" ctx={ctx} className="k-btn--tall">
              <span className="k-art k-art--sm" aria-hidden="true">
                <MenuArt id={drink.id} temp={m.temp} />
              </span>
              보통
              <span className="k-small">+0원</span>
            </KioskButton>
            <KioskButton id="large" ctx={ctx} className="k-btn--tall">
              <span className="k-art" aria-hidden="true">
                <MenuArt id={drink.id} temp={m.temp} />
              </span>
              크게
              <span className="k-small">+{formatWon(LARGE_EXTRA)}</span>
            </KioskButton>
          </div>
        </>
      ),
    })
  }

  // 3. 디저트 권유 창 (가게에서 자주 나오는 팝업)
  screens.push({
    id: 'dessert-popup',
    group: 'option',
    bar: 1,
    targets: [dessert ? 'add' : 'no'],
    guide: [
      dessert
        ? `디저트도 주문해요. '추가할게요'를 눌러 보세요.`
        : "디저트는 필요 없어요. '괜찮아요'를 눌러 보세요.",
    ],
    wrong: () =>
      dessert
        ? `괜찮아요! 이번에는 ${dessert.name}도 함께 사요. '추가할게요'를 눌러 보세요.`
        : "괜찮아요! 이런 창은 가게에서 자주 나와요. 필요 없으면 '괜찮아요'를 누르면 돼요.",
    render: (ctx) => (
      <div className="k-popup-wrap">
        <div className="k-popup" role="dialog" aria-label="디저트 권유">
          <p className="k-popup__title">디저트도 함께 드릴까요?</p>
          <div className="k-popup__art" aria-hidden="true">
            <Muffin />
            <Cheesecake />
            <Cookie />
          </div>
          <p className="k-popup__text">오늘의 디저트가 있어요</p>
          <div className="k-grid">
            <KioskButton id="no" ctx={ctx}>
              괜찮아요
            </KioskButton>
            <KioskButton id="add" ctx={ctx}>
              추가할게요
            </KioskButton>
          </div>
        </div>
      </div>
    ),
  })

  if (dessert) {
    const desserts = DESSERT_IDS.map(menuItem)
    screens.push({
      id: 'dessert-pick',
      group: 'option',
      bar: 1,
      targets: [dessert.id],
      guide: [`${q(dessert.name, '을', '를')} 눌러 보세요.`],
      wrong: (id) => itWas(menuItem(id).name, `미션은 ${q(dessert.name, '이에요', '예요')}.`),
      render: (ctx) => (
        <>
          <Head sub="디저트를 골라 주세요" />
          <div className="k-grid">
            {desserts.map((item) => (
              <MenuCard key={item.id} item={item} ctx={ctx} />
            ))}
          </div>
        </>
      ),
    })
  }

  // 4. 장바구니
  const drinkPrice = drink.price + (m.size === 'large' ? LARGE_EXTRA : 0)
  const lines = [
    {
      id: drink.id,
      name: drink.name,
      detail: drink.hasOptions ? `${tempLabel} · ${sizeLabel}` : '',
      price: drinkPrice,
      temp: drink.hasOptions ? m.temp : undefined,
    },
    ...(dessert ? [{ id: dessert.id, name: dessert.name, detail: '', price: dessert.price, temp: undefined }] : []),
  ]
  const total = lines.reduce((sum, l) => sum + l.price, 0)

  screens.push({
    id: 'cart',
    group: 'cart',
    bar: 2,
    allowBack: true,
    targets: ['order'],
    guide: ["담긴 메뉴가 맞는지 보고, 초록색 '주문하기'를 눌러 보세요."],
    wrong: (id) => {
      if (id.startsWith('plus-')) return "괜찮아요! 수량은 1개면 돼요. 그대로 두고 초록색 '주문하기'를 눌러 보세요."
      if (id.startsWith('minus-')) return "괜찮아요! 1개 그대로면 돼요. '−'를 누르면 줄어들어요."
      if (id.startsWith('del-')) return "괜찮아요! '빼기'는 메뉴를 지우는 버튼이에요. 이번엔 그대로 주문해요."
      return "괜찮아요! 초록색 '주문하기'를 눌러 보세요."
    },
    render: (ctx) => (
      <>
        <Head sub="장바구니 · 주문 내용을 확인해 주세요" />
        <ul className="cart">
          {lines.map((l) => (
            <li key={l.id} className="cart__line">
              <span className="cart__art" aria-hidden="true">
                <MenuArt id={l.id} temp={l.temp} />
              </span>
              <div className="cart__info">
                <span className="cart__name">{l.name}</span>
                {l.detail && <span className="cart__detail">{l.detail}</span>}
                <span className="cart__price">{formatWon(l.price)}</span>
              </div>
              <div className="cart__controls">
                <KioskButton id={`minus-${l.id}`} ctx={ctx} className="k-qty" label="수량 줄이기">
                  −
                </KioskButton>
                <span className="cart__qty">1개</span>
                <KioskButton id={`plus-${l.id}`} ctx={ctx} className="k-qty" label="수량 늘리기">
                  +
                </KioskButton>
                <KioskButton id={`del-${l.id}`} ctx={ctx} className="k-del">
                  빼기
                </KioskButton>
              </div>
            </li>
          ))}
        </ul>
        <p className="cart__total">
          합계 <strong>{formatWon(total)}</strong>
        </p>
        <KioskButton id="order" ctx={ctx} className="k-btn--go">
          주문하기
        </KioskButton>
      </>
    ),
  })

  // 5. 적립 창
  screens.push({
    id: 'point',
    group: 'point',
    bar: 3,
    targets: ['point-no'],
    guide: ["이번에는 적립하지 않아요. '적립 안 할게요'를 눌러 보세요."],
    wrong: () => '괜찮아요! 적립하려면 전화번호를 넣어야 해서 이번 연습에서는 건너뛸게요.',
    render: (ctx) => (
      <div className="k-popup-wrap">
        <div className="k-popup" role="dialog" aria-label="포인트 적립">
          <p className="k-popup__title">포인트를 적립하시겠어요?</p>
          <p className="k-popup__text">적립하려면 전화번호가 필요해요</p>
          <div className="k-grid">
            <KioskButton id="point-no" ctx={ctx}>
              적립 안 할게요
            </KioskButton>
            <KioskButton id="point-yes" ctx={ctx}>
              적립할게요
            </KioskButton>
          </div>
        </div>
      </div>
    ),
  })

  // 6. 결제 (연습용 화면, 실제 결제 없음)
  screens.push({
    id: 'pay',
    group: 'pay',
    bar: 3,
    allowBack: true,
    targets: ['card', 'insert'],
    guide: ["'카드'를 눌러 보세요. 진짜 돈은 나가지 않아요.", "'카드 넣기'를 눌러 보세요. 연습이라 진짜 카드는 필요 없어요."],
    wrong: (_id, idx) =>
      idx === 0
        ? "괜찮아요! 이번엔 카드로 해 볼게요. '카드'를 눌러 보세요."
        : "괜찮아요! 큰 '카드 넣기' 버튼을 눌러 보세요.",
    render: (ctx) =>
      ctx.targetIdx === 0 ? (
        <>
          <Head sub={`결제 방법을 골라 주세요 · ${formatWon(total)}`} />
          <div className="k-grid">
            <KioskButton id="card" ctx={ctx} className="k-btn--tall">
              <span className="k-emoji" aria-hidden="true">💳</span>
              카드
            </KioskButton>
            <KioskButton id="phone-pay" ctx={ctx} className="k-btn--tall">
              <span className="k-emoji" aria-hidden="true">📱</span>
              휴대폰 결제
            </KioskButton>
          </div>
        </>
      ) : (
        <>
          <Head sub={`결제 금액 ${formatWon(total)}`} />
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

  // 키오스크 아래 띠: 그 화면에 들어왔을 때 장바구니에 담긴 것
  const drinkLabel = drink.hasOptions ? `${drink.name}(${tempLabel}·${sizeLabel})` : drink.name
  for (const sc of screens) {
    if (sc.id === 'place' || sc.id === 'menu') sc.status = '🛒 담은 메뉴 없음'
    else if (sc.id === 'temp') sc.status = `🛒 ${drink.name} 고르는 중`
    else if (sc.id === 'size' || sc.id === 'dessert-popup' || sc.id === 'dessert-pick')
      sc.status = `🛒 ${drinkLabel} · ${formatWon(drinkPrice)}`
    else sc.status = `🛒 ${lines.length}개 · 합계 ${formatWon(total)}`
  }

  return { kind: 'cafe', missionText: m.text, barLabels: BAR, screens }
}
