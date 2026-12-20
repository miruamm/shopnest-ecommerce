/** ShopNest logo: the same shopping bag as the browser tab icon (public/favicon.svg). */
export default function Logo({ size = 32, title }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true} aria-label={title} style={{ display: 'block', flexShrink: 0 }}>
      <rect width="64" height="64" rx="14" fill="#3949ab" />
      <path d="M18 24h28l-3 24H21z" fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
      <path d="M25 24a7 7 0 0 1 14 0" fill="none" stroke="#fff" strokeWidth="4" />
    </svg>
  );
}
