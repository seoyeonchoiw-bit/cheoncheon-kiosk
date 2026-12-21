// 직접 그린 가상 열차 그림 (실제 철도 회사 차량·로고를 본뜨지 않음)
export function TrainArt({ className = 'art' }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 100" className={className} aria-hidden="true">
      <rect x="0" y="86" width="160" height="4" fill="#8a8f98" />
      {[10, 34, 58, 82, 106, 130].map((x) => (
        <rect key={x} x={x} y="90" width="12" height="4" fill="#b7bcc4" />
      ))}
      <path d="M14 30h104q30 0 36 40v10H14z" fill="#ffffff" stroke="#173a73" strokeWidth="3" />
      <path d="M118 30q30 0 36 40h-36z" fill="#dfe8f6" />
      <rect x="14" y="62" width="140" height="8" fill="#173a73" />
      <rect x="14" y="70" width="140" height="4" fill="#f6c431" />
      {[24, 50, 76].map((x) => (
        <rect key={x} x={x} y="40" width="18" height="14" rx="3" fill="#9fc0ea" />
      ))}
      <rect x="102" y="38" width="10" height="24" rx="2" fill="#c8d6ec" />
      <path d="M124 40q16 2 22 22h-22z" fill="#9fc0ea" />
      <circle cx="146" cy="74" r="3" fill="#f6c431" />
      {[34, 60, 108, 134].map((x) => (
        <circle key={x} cx={x} cy="82" r="6" fill="#3a3a40" />
      ))}
    </svg>
  )
}
