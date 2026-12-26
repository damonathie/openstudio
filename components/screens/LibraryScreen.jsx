// Mes plans, en grille ou en liste.
export default function LibraryScreen({ v }) {
  return (
    <main style={{ flex: '1', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
        <h1 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '38px', lineHeight: '1.1' }}>Mes plans</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <label
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              borderRadius: '8px',
              minHeight: '52px',
              padding: '0 18px',
              fontWeight: '600',
              background: '#F2B01E',
              color: '#0F2A33'
            }}
          >
            Importer une vidéo
            <input
              type="file"
              accept="video/*"
              onChange={v.importClip}
              aria-label="Importer une vidéo dans mes plans"
              style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0', cursor: 'pointer' }}
            />
          </label>
          <div
            role="group"
            aria-label="Affichage"
            style={{ display: 'flex', background: 'var(--panel)', borderRadius: '8px', padding: '4px' }}
          >
            {v.views.map((f, fIndex) => (
              <button
                key={fIndex}
                type="button"
                onClick={f.pick}
                aria-pressed={f.on}
                style={{ border: '0', borderRadius: '6px', minHeight: '44px', padding: '0 16px', fontWeight: '600', background: f.bg }}
              >
                {f.label}
              </button>
            ))}
          </div>
          <div
            role="group"
            aria-label="Filtrer par format"
            style={{ display: 'flex', background: 'var(--panel)', borderRadius: '8px', padding: '4px' }}
          >
            {v.filters.map((f, fIndex) => (
              <button
                key={fIndex}
                type="button"
                onClick={f.pick}
                aria-pressed={f.on}
                style={{ border: '0', borderRadius: '6px', minHeight: '44px', padding: '0 16px', fontWeight: '600', background: f.bg }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      {v.noClips ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '16px', padding: '48px 0' }}>
          <p style={{ margin: '0', fontSize: '20px' }}>Aucun plan ne correspond à ce filtre.</p>
          <button
            type="button"
            onClick={v.goCreate}
            style={{
              border: '0',
              borderRadius: '8px',
              minHeight: '52px',
              padding: '0 24px',
              fontWeight: '600',
              background: '#F2B01E',
              color: '#0F2A33'
            }}
          >
            Créer un plan
          </button>
        </div>
      ) : null}
      {v.isGrid ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: '28px 20px' }}>
          {v.pending ? (
            <article style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div
                style={{ position: 'relative', aspectRatio: '16 / 9', borderRadius: '6px', overflow: 'hidden', background: 'var(--stage)' }}
              >
                <img
                  src={v.pendingSrc}
                  alt=""
                  style={{
                    position: 'absolute',
                    inset: '0',
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'grayscale(1) brightness(.45)'
                  }}
                />
                <img
                  src={v.pendingSrc}
                  alt=""
                  style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', objectFit: 'cover', clipPath: v.reveal }}
                />
                <div
                  aria-hidden="true"
                  style={{ position: 'absolute', top: '0', bottom: '0', left: v.pct, width: '4px', background: '#F2B01E' }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <div style={{ minWidth: '0' }}>
                  <h2 style={{ margin: '0', fontSize: '17px', fontWeight: '600' }}>{v.stepLabel}</h2>
                  <span style={{ color: 'var(--muted)' }}>
                    {v.pct}
                    {' terminé'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={v.follow}
                  style={{
                    flex: 'none',
                    border: '0',
                    borderRadius: '8px',
                    minHeight: '44px',
                    padding: '0 14px',
                    fontWeight: '600',
                    background: 'var(--panel)'
                  }}
                >
                  Suivre
                </button>
              </div>
            </article>
          ) : null}
          {v.library.map((l, lIndex) => (
            <article key={lIndex} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                onClick={l.open}
                aria-label={l.openLabel}
                style={{
                  border: '0',
                  padding: '0',
                  background: 'var(--stage)',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  aspectRatio: '16 / 9',
                  display: 'flex',
                  justifyContent: 'center'
                }}
              >
                <img
                  src={l.src}
                  alt=""
                  style={{ height: '100%', aspectRatio: l.frame, maxWidth: '100%', objectFit: 'cover', display: 'block', filter: l.filter }}
                />
              </button>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                <div style={{ minWidth: '0' }}>
                  <h2 style={{ margin: '0', fontSize: '17px', fontWeight: '600' }}>{l.title}</h2>
                  <span style={{ color: 'var(--muted)' }}>{l.meta}</span>
                </div>
                <button
                  type="button"
                  onClick={l.add}
                  style={{
                    flex: 'none',
                    border: '0',
                    borderRadius: '8px',
                    minHeight: '44px',
                    padding: '0 14px',
                    fontWeight: '600',
                    background: 'var(--panel)'
                  }}
                >
                  Ajouter au montage
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : null}
      {v.isList ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {v.pending ? (
            <div
              style={{
                background: 'var(--panel)',
                borderRadius: '6px',
                padding: '14px 16px',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px'
              }}
            >
              <strong style={{ fontWeight: '600' }}>
                {v.stepLabel}
                {', '}
                {v.pct}
                {' terminé'}
              </strong>
              <button
                type="button"
                onClick={v.follow}
                style={{
                  border: '0',
                  borderRadius: '8px',
                  minHeight: '44px',
                  padding: '0 14px',
                  fontWeight: '600',
                  background: 'var(--bg)'
                }}
              >
                Suivre
              </button>
            </div>
          ) : null}
          {v.library.map((l, lIndex) => (
            <article
              key={lIndex}
              style={{
                background: 'var(--panel)',
                borderRadius: '6px',
                overflow: 'hidden',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '12px 20px',
                paddingRight: '16px'
              }}
            >
              <button
                type="button"
                onClick={l.open}
                aria-label={l.openLabel}
                style={{
                  flex: 'none',
                  border: '0',
                  padding: '0',
                  width: '200px',
                  height: '112px',
                  background: 'var(--stage)',
                  display: 'flex',
                  justifyContent: 'center'
                }}
              >
                <img
                  src={l.src}
                  alt=""
                  style={{ height: '100%', aspectRatio: l.frame, maxWidth: '100%', objectFit: 'cover', display: 'block', filter: l.filter }}
                />
              </button>
              <div style={{ flex: '1 1 300px', minWidth: '0', padding: '4px 0 4px 4px' }}>
                <h2 style={{ margin: '0', fontSize: '17px', fontWeight: '600' }}>{l.title}</h2>
                <p style={{ margin: '2px 0' }}>{l.prompt}</p>
                <span style={{ color: 'var(--muted)' }}>
                  {l.meta}
                  {', '}
                  {l.created}
                </span>
              </div>
              <button
                type="button"
                onClick={l.add}
                style={{
                  flex: 'none',
                  margin: '0 0 8px 4px',
                  border: '0',
                  borderRadius: '8px',
                  minHeight: '44px',
                  padding: '0 14px',
                  fontWeight: '600',
                  background: 'var(--bg)'
                }}
              >
                Ajouter au montage
              </button>
            </article>
          ))}
        </div>
      ) : null}
    </main>
  );
}
