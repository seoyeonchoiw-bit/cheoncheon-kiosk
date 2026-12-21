// 첫 화면 "알고 계셨나요?" 카드에 보여 줄 숫자.
// 출처: docs/PRD.md 2장 (research/01_조사보고서_TOP5.md 출처 [3], [11]).
// 새 숫자를 지어내지 말고, 바꿀 때는 PRD와 출처를 함께 고칩니다.
export type Stat = {
  number: string
  text: string
  org: string
  dataName: string
  year: string
}

export const STATS: Stat[] = [
  {
    number: '54.2%',
    text: '고령층의 키오스크 활동률이에요. 일반 국민은 74.5%예요.',
    org: '과학기술정보통신부·한국지능정보사회진흥원',
    dataName: '디지털정보격차 실태조사',
    year: '2025년 조사',
  },
  {
    number: '53.6%',
    text: '키오스크가 어려운 이유 1위는 "뒷사람 눈치"였어요. (서울 55세 이상)',
    org: '서울디지털재단',
    dataName: '서울시민 디지털역량실태조사',
    year: '2023년 조사',
  },
]
