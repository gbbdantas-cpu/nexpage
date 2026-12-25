/**
 * An N drawn by a page being turned: it leaves the left edge, crosses as the diagonal and arrives at the right edge.
 * The two thin wedges are the page halfway between those positions. Same drawing as public/favicon.svg.
 */
export function Logo() {
  return (
    <span className="logo">
      <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
        <path d="M2 2h2.2v20H2zM19.8 2H22v20h-2.2zM2 2h2.9L22 22h-2.900z" />
        <path className="leaf" d="M3 2h.6l8.550 20h-1.300z" />
        <path className="leaf next" d="M21 22h-.6L11.850 2h1.300z" />
      </svg>
      NexPage
    </span>
  )
}
