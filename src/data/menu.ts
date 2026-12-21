// 가상 카페 「햇살다방」 메뉴 (실제 가게·브랜드와 관계없음)
export type MenuItem = {
  id: string
  name: string
  price: number
  emoji: string
  category: 'coffee' | 'drink' | 'dessert'
  /** 따뜻하게/차갑게·크기를 고르는 음료인지 */
  hasOptions: boolean
}

export const STORE_NAME = '햇살다방'

export const MENU: MenuItem[] = [
  { id: 'americano', name: '아메리카노', price: 3000, emoji: '☕', category: 'coffee', hasOptions: true },
  { id: 'latte', name: '카페라떼', price: 3500, emoji: '🥛', category: 'coffee', hasOptions: true },
  { id: 'vanilla', name: '바닐라라떼', price: 4000, emoji: '🍦', category: 'coffee', hasOptions: true },
  { id: 'cappuccino', name: '카푸치노', price: 4000, emoji: '☁️', category: 'coffee', hasOptions: true },
  { id: 'yuja', name: '유자차', price: 3500, emoji: '🍋', category: 'drink', hasOptions: true },
  { id: 'strawberry', name: '딸기라떼', price: 4000, emoji: '🍓', category: 'drink', hasOptions: true },
  { id: 'greentea', name: '녹차라떼', price: 4000, emoji: '🍵', category: 'drink', hasOptions: true },
  { id: 'sikhye', name: '식혜', price: 3000, emoji: '🍚', category: 'drink', hasOptions: false },
  { id: 'muffin', name: '초코머핀', price: 3000, emoji: '🧁', category: 'dessert', hasOptions: false },
  { id: 'cheesecake', name: '치즈케이크', price: 4500, emoji: '🍰', category: 'dessert', hasOptions: false },
  { id: 'cookie', name: '버터쿠키', price: 2000, emoji: '🍪', category: 'dessert', hasOptions: false },
  { id: 'redbean', name: '단팥빵', price: 2500, emoji: '🍞', category: 'dessert', hasOptions: false },
]

/** 1단계 메뉴 6개 */
export const LEVEL1_MENU_IDS = ['americano', 'latte', 'vanilla', 'yuja', 'strawberry', 'muffin']

export const CATEGORIES: { id: MenuItem['category']; name: string }[] = [
  { id: 'coffee', name: '커피' },
  { id: 'drink', name: '차·음료' },
  { id: 'dessert', name: '디저트' },
]

/** 디저트 권유 창에서 고르는 디저트 */
export const DESSERT_IDS = ['muffin', 'cheesecake', 'cookie', 'redbean']

export const LARGE_EXTRA = 500

export function menuItem(id: string): MenuItem {
  const item = MENU.find((m) => m.id === id)
  if (!item) throw new Error(`메뉴 없음: ${id}`)
  return item
}
