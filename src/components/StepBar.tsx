type StepBarProps = {
  steps: string[]
  current: number
}

// 연습 화면 위 단계 막대: 지금 어디까지 왔는지 보여 줍니다 (docs/PRD.md 6장).
export default function StepBar({ steps, current }: StepBarProps) {
  return (
    <ol className="steps" aria-label="진행 단계">
      {steps.map((label, i) => {
        const state = i < current ? ' steps__item--done' : i === current ? ' steps__item--now' : ''
        return (
          <li key={label} className={`steps__item${state}`} aria-current={i === current ? 'step' : undefined}>
            {i + 1} {label}
          </li>
        )
      })}
    </ol>
  )
}
