/** Original Spin2Dine mark: two upside-down spoons and a smile. */
export function SpoonMark({ size = 30 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 30 32" fill="currentColor" aria-hidden="true" focusable="false">
    <rect x="9" y="4" width="2" height="10" rx="1" />
    <ellipse cx="10" cy="18" rx="3" ry="5" />
    <rect x="19" y="4" width="2" height="10" rx="1" />
    <ellipse cx="20" cy="18" rx="3" ry="5" />
    <path d="M8 25 Q15 29 22 25" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" />
  </svg>;
}
