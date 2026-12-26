// Voix, doublage, bruitages et bande-son.
export default function AudioScreen({ v }) {
  return (
    <main style={{ flex: '1', display: 'flex', flexWrap: 'wrap', gap: '24px', padding: '24px', alignItems: 'stretch' }}>
      <section aria-label="Bande-son" style={{ flex: '999 1 560px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <h2 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '28px', lineHeight: '1.2' }}>Bande-son du montage</h2>
          {v.tapeSel ? (
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
              <strong style={{ fontWeight: '600' }}>{v.tapeTitle}</strong>
              <button
                type="button"
                onClick={v.tapePlay}
                style={{
                  border: '0',
                  borderRadius: '8px',
                  minHeight: '44px',
                  padding: '0 14px',
                  fontWeight: '600',
                  background: 'var(--panel)'
                }}
              >
                {v.tapePlayLabel}
              </button>
              <button
                type="button"
                onClick={v.tapeRemove}
                style={{
                  border: '0',
                  borderRadius: '8px',
                  minHeight: '44px',
                  padding: '0 14px',
                  fontWeight: '600',
                  background: 'var(--panel)'
                }}
              >
                Retirer
              </button>
            </div>
          ) : null}
        </div>
        <div style={{ background: 'var(--stage)', borderRadius: '6px', padding: '16px', overflowX: 'auto', color: '#EDF4F3' }}>
          <div style={{ minWidth: '620px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '12px' }}>
              <span style={{ flex: 'none', width: '78px' }} />
              <div style={{ flex: '1', display: 'flex', gap: '4px' }}>
                {v.track.map((t, tIndex) => (
                  <img
                    key={tIndex}
                    src={t.src}
                    alt=""
                    style={{
                      flex: `${t.dur} 1 0`,
                      minWidth: '0',
                      height: '96px',
                      objectFit: 'cover',
                      borderRadius: '4px',
                      display: 'block',
                      filter: t.filter
                    }}
                  />
                ))}
              </div>
            </div>
            {v.lanes.map((l, lIndex) => (
              <div key={lIndex} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span style={{ flex: 'none', width: '78px', fontSize: '14px', fontWeight: '600' }}>{l.label}</span>
                <div
                  style={{
                    flex: '1',
                    position: 'relative',
                    height: '60px',
                    background: '#17363F',
                    borderRadius: '4px',
                    overflow: 'hidden'
                  }}
                >
                  {l.blocks.map((b, bIndex) => (
                    <button
                      key={bIndex}
                      type="button"
                      onClick={b.pick}
                      aria-pressed={b.on}
                      style={{
                        position: 'absolute',
                        top: '3px',
                        bottom: '3px',
                        left: b.left,
                        width: b.width,
                        boxSizing: 'border-box',
                        border: `3px solid ${b.ring}`,
                        borderRadius: '4px',
                        background: l.color,
                        color: '#0F2A33',
                        padding: '0 10px',
                        textAlign: 'left',
                        fontSize: '14px',
                        fontWeight: '600',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                    >
                      {b.title}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '12px',
            marginTop: '8px'
          }}
        >
          <h2 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '22px' }}>Tes sons</h2>
          <div
            role="group"
            aria-label="Filtrer les sons"
            style={{ display: 'flex', background: 'var(--panel)', borderRadius: '8px', padding: '4px' }}
          >
            {v.soundFilters.map((f, fIndex) => (
              <button
                key={fIndex}
                type="button"
                onClick={f.pick}
                aria-pressed={f.on}
                style={{ border: '0', borderRadius: '6px', minHeight: '44px', padding: '0 12px', fontWeight: '600', background: f.bg }}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {v.sounds_list.map((n, nIndex) => (
            <article
              key={nIndex}
              style={{
                background: 'var(--panel)',
                borderRadius: '6px',
                padding: '10px 14px 10px 10px',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '10px 16px'
              }}
            >
              <button
                type="button"
                onClick={n.play}
                aria-label={n.playLabel}
                style={{
                  flex: 'none',
                  width: '48px',
                  height: '48px',
                  border: '0',
                  borderRadius: '50%',
                  background: 'var(--ink)',
                  color: 'var(--panel)',
                  display: 'grid',
                  placeItems: 'center'
                }}
              >
                <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d={n.icon} />
                </svg>
              </button>
              <div style={{ flex: '3 1 200px', minWidth: '0' }}>
                <h3 style={{ margin: '0', fontSize: '16px', fontWeight: '600' }}>{n.title}</h3>
                <span style={{ color: 'var(--muted)', fontSize: '14px' }}>{n.sub}</span>
              </div>
              <svg
                viewBox="0 0 200 36"
                preserveAspectRatio="none"
                aria-hidden="true"
                style={{ flex: '2 1 120px', minWidth: '0', height: '36px', color: n.color }}
              >
                <path d={n.wave} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
              </svg>
              <span style={{ flex: 'none', width: '36px', textAlign: 'right' }}>
                {n.dur}
                {' s'}
              </span>
              <button
                type="button"
                onClick={n.add}
                style={{
                  flex: 'none',
                  border: '0',
                  borderRadius: '8px',
                  minHeight: '44px',
                  padding: '0 14px',
                  fontWeight: '600',
                  background: 'var(--bg)'
                }}
              >
                Poser sur le montage
              </button>
            </article>
          ))}
        </div>
      </section>
      <aside
        aria-label="Réglages du son"
        style={{
          flex: '1 1 400px',
          minWidth: '0',
          boxSizing: 'border-box',
          background: 'var(--panel)',
          borderRadius: '6px',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '22px'
        }}
      >
        <h1 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '30px', lineHeight: '1.1' }}>Nouveau son</h1>
        <div role="group" aria-label="Type de travail" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          {v.audioModes.map((q, qIndex) => (
            <button
              key={qIndex}
              type="button"
              onClick={q.pick}
              aria-pressed={q.on}
              style={{ border: '0', borderRadius: '8px', minHeight: '48px', padding: '0 10px', fontWeight: '600', background: q.bg }}
            >
              {q.label}
            </button>
          ))}
        </div>
        <p style={{ margin: '-8px 0 0' }}>{v.audioHint}</p>
        {v.needsClip ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span id="acl" style={{ fontWeight: '600' }}>
              Vidéo à sonoriser
            </span>
            <div
              role="group"
              aria-labelledby="acl"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '8px' }}
            >
              <label
                style={{
                  position: 'relative',
                  height: '64px',
                  border: '2px dashed var(--edge)',
                  borderRadius: '6px',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '13px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  boxSizing: 'border-box'
                }}
              >
                Importer
                <input
                  type="file"
                  accept="video/*"
                  onChange={v.importForAudio}
                  aria-label="Importer une vidéo à sonoriser"
                  style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0', cursor: 'pointer' }}
                />
              </label>
              {v.audioClips.map((v, vIndex) => (
                <button
                  key={vIndex}
                  type="button"
                  onClick={v.pick}
                  aria-pressed={v.on}
                  aria-label={v.alt}
                  style={{
                    height: '64px',
                    padding: '0',
                    border: `4px solid ${v.ring}`,
                    borderRadius: '6px',
                    overflow: 'hidden',
                    background: 'none'
                  }}
                >
                  <img
                    src={v.src}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: v.filter }}
                  />
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {v.needsText ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <label htmlFor="os-script" style={{ fontWeight: '600' }}>
              Texte à lire
            </label>
            <textarea
              id="os-script"
              rows={5}
              value={v.script}
              onChange={v.setScript}
              placeholder="Écris exactement ce que la voix doit dire."
              style={{
                boxSizing: 'border-box',
                width: '100%',
                resize: 'vertical',
                border: '2px solid var(--edge)',
                borderRadius: '8px',
                padding: '12px',
                background: 'var(--field)',
                lineHeight: '1.45'
              }}
            />
          </div>
        ) : null}
        {v.audioErr ? (
          <span role="alert" style={{ color: 'var(--danger)', fontWeight: '600' }}>
            Écris le texte que la voix doit lire.
          </span>
        ) : null}
        {v.needsVoice ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span id="avo" style={{ fontWeight: '600' }}>
              Voix
            </span>
            <div role="group" aria-labelledby="avo" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {v.voices.map((v, vIndex) => (
                <button
                  key={vIndex}
                  type="button"
                  onClick={v.pick}
                  aria-pressed={v.on}
                  style={{ border: '0', borderRadius: '8px', padding: '10px 14px', textAlign: 'left', background: v.bg }}
                >
                  <strong style={{ fontWeight: '600' }}>{v.label}</strong>
                  <br />
                  <span style={{ fontSize: '14px' }}>{v.text}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {v.needsText ? (
          <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span id="art" style={{ fontWeight: '600' }}>
              Rythme
            </span>
            <div
              role="group"
              aria-labelledby="art"
              style={{ display: 'flex', background: 'var(--bg)', borderRadius: '8px', padding: '4px' }}
            >
              {v.rates.map((q, qIndex) => (
                <button
                  key={qIndex}
                  type="button"
                  onClick={q.pick}
                  aria-pressed={q.on}
                  style={{
                    flex: '1',
                    border: '0',
                    borderRadius: '6px',
                    minHeight: '44px',
                    padding: '0 6px',
                    fontWeight: '600',
                    background: q.bg
                  }}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {v.isDub ? (
          <>
            <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span id="ala" style={{ fontWeight: '600' }}>
                Langue
              </span>
              <div
                role="group"
                aria-labelledby="ala"
                style={{ display: 'flex', background: 'var(--bg)', borderRadius: '8px', padding: '4px' }}
              >
                {v.langs.map((q, qIndex) => (
                  <button
                    key={qIndex}
                    type="button"
                    onClick={q.pick}
                    aria-pressed={q.on}
                    style={{
                      flex: '1',
                      border: '0',
                      borderRadius: '6px',
                      minHeight: '44px',
                      padding: '0 6px',
                      fontWeight: '600',
                      background: q.bg
                    }}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
            <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span id="ali" style={{ fontWeight: '600' }}>
                Ajuster les lèvres
              </span>
              <div
                role="group"
                aria-labelledby="ali"
                style={{ display: 'flex', background: 'var(--bg)', borderRadius: '8px', padding: '4px' }}
              >
                {v.lips.map((q, qIndex) => (
                  <button
                    key={qIndex}
                    type="button"
                    onClick={q.pick}
                    aria-pressed={q.on}
                    style={{
                      flex: '1',
                      border: '0',
                      borderRadius: '6px',
                      minHeight: '44px',
                      padding: '0 6px',
                      fontWeight: '600',
                      background: q.bg
                    }}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        ) : null}
        {v.isFoley ? (
          <>
            <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span id="aki" style={{ fontWeight: '600' }}>
                Tu veux ajouter
              </span>
              <div
                role="group"
                aria-labelledby="aki"
                style={{ display: 'flex', background: 'var(--bg)', borderRadius: '8px', padding: '4px' }}
              >
                {v.foleyKinds.map((q, qIndex) => (
                  <button
                    key={qIndex}
                    type="button"
                    onClick={q.pick}
                    aria-pressed={q.on}
                    style={{
                      flex: '1',
                      border: '0',
                      borderRadius: '6px',
                      minHeight: '44px',
                      padding: '0 6px',
                      fontWeight: '600',
                      background: q.bg
                    }}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
            <div role="group" aria-label="Choix du son" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {v.presets.map((q, qIndex) => (
                <button
                  key={qIndex}
                  type="button"
                  onClick={q.pick}
                  aria-pressed={q.on}
                  style={{
                    border: '0',
                    borderRadius: '8px',
                    minHeight: '48px',
                    padding: '0 14px',
                    textAlign: 'left',
                    fontWeight: '600',
                    background: q.bg
                  }}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </>
        ) : null}
        <button
          type="button"
          onClick={v.generateSound}
          style={{
            marginTop: 'auto',
            border: '0',
            borderRadius: '8px',
            minHeight: '60px',
            fontWeight: '600',
            fontSize: '18px',
            background: '#F2B01E',
            color: '#0F2A33'
          }}
        >
          {v.audioGenLabel}
        </button>
      </aside>
    </main>
  );
}
