import Link from 'next/link';

export default function Header({ v }) {
  return (
    <header
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '8px 32px',
        padding: '12px clamp(14px, 4vw, 24px)',
        background: 'var(--panel)'
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          fontFamily: 'var(--font-display)',
          fontWeight: '700',
          fontSize: '21px'
        }}
      >
        <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true">
          <path d="M3 9a5 5 0 0 1 5-5h8v24H8a5 5 0 0 1-5-5Z" fill="currentColor" />
          <path d="M19 4h5a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5h-5Z" fill="#F2B01E" />
        </svg>
        {' OpenStudio'}
      </div>
      <nav aria-label="Navigation principale" style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
        {v.nav.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={n.current === 'page' ? 'page' : undefined}
            style={{
              display: 'flex',
              alignItems: 'center',
              borderRadius: '8px',
              minHeight: '44px',
              padding: '0 clamp(9px, 2.4vw, 16px)',
              fontWeight: '600',
              background: n.bg
            }}
          >
            {n.label}
          </Link>
        ))}
      </nav>
      <button
        type="button"
        onClick={v.toggleMode}
        style={{
          marginLeft: 'auto',
          border: '0',
          borderRadius: '8px',
          minHeight: '44px',
          padding: '0 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontWeight: '600',
          background: 'var(--bg)'
        }}
      >
        <svg
          width="20"
          height="20"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d={v.modeIcon} />
        </svg>
        {v.modeLabel}
      </button>
    </header>
  );
}
