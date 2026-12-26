// Vidéo, génération, fiche du plan et montage : même scène, réglages différents.
export default function StudioScreen({ v }) {
  return (
    <main style={{ flex: '1', display: 'flex', flexWrap: 'wrap', gap: '24px', padding: '24px', alignItems: 'stretch' }}>
      {v.picking ? (
        <section
          aria-labelledby="amb"
          style={{ flex: '999 1 560px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '18px' }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
            <div>
              <h2 id="amb" style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '28px', lineHeight: '1.2' }}>
                Choisis une ambiance
              </h2>
              <span>Chaque vignette montre ton image avec sa lumière et ses couleurs.</span>
            </div>
            <button
              type="button"
              onClick={v.closePicker}
              style={{
                border: '0',
                borderRadius: '8px',
                minHeight: '52px',
                padding: '0 22px',
                fontWeight: '600',
                fontSize: '17px',
                background: '#F2B01E',
                color: '#0F2A33'
              }}
            >
              {'Garder « '}
              {v.moodLabel}
              {' »'}
            </button>
          </div>
          <div
            role="group"
            aria-labelledby="amb"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 250px), 1fr))', gap: '16px' }}
          >
            {v.moods.map((a, aIndex) => (
              <button
                key={aIndex}
                type="button"
                onClick={a.pick}
                aria-pressed={a.on}
                style={{
                  border: `4px solid ${a.ring}`,
                  padding: '0',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  background: 'var(--panel)',
                  textAlign: 'left'
                }}
              >
                <img
                  src={v.stageSrc}
                  alt=""
                  style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', display: 'block', filter: a.filter }}
                />
                <span style={{ display: 'block', padding: '10px 14px 12px' }}>
                  <strong style={{ fontWeight: '600', fontSize: '16px' }}>{a.label}</strong>
                  <br />
                  <span style={{ fontSize: '14px', color: 'var(--muted)' }}>{a.text}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : null}
      {v.notPicking ? (
        <section aria-label="Aperçu" style={{ flex: '999 1 560px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div
            style={{
              position: 'relative',
              aspectRatio: '16 / 9',
              background: 'var(--stage)',
              borderRadius: '6px',
              overflow: 'hidden',
              display: 'flex',
              justifyContent: 'center'
            }}
          >
            <div style={{ position: 'relative', height: '100%', aspectRatio: v.frameRatio, overflow: 'hidden', background: '#1C3B45' }}>
              {v.hasImage ? (
                <img
                  src={v.stageSrc}
                  alt={v.stageAlt}
                  style={{
                    position: 'absolute',
                    inset: '0',
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: v.dim,
                    animation: v.stageAnim,
                    animationPlayState: v.playState
                  }}
                />
              ) : null}
              {v.clipVideo ? (
                <video
                  src={v.clipVideo}
                  controls={true}
                  aria-label={v.stageAlt}
                  style={{
                    position: 'absolute',
                    inset: '0',
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    background: '#0F2A33',
                    filter: v.moodFilter
                  }}
                />
              ) : null}
              {v.showRefVideo ? (
                <video
                  src={v.refUrl}
                  controls={true}
                  aria-label="Vidéo de référence"
                  style={{
                    position: 'absolute',
                    inset: '0',
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                    background: 'var(--stage)'
                  }}
                />
              ) : null}
              {v.isGenerating ? (
                <>
                  <img
                    src={v.stageSrc}
                    alt=""
                    style={{
                      position: 'absolute',
                      inset: '0',
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      filter: v.moodFilter,
                      clipPath: v.reveal
                    }}
                  />
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: '0',
                      bottom: '0',
                      left: v.pct,
                      width: '4px',
                      background: '#F2B01E',
                      color: '#0F2A33'
                    }}
                  />
                </>
              ) : null}
            </div>
            {v.showEnd ? (
              <div
                style={{
                  position: 'absolute',
                  right: '16px',
                  bottom: '16px',
                  width: '168px',
                  border: '3px solid #fff',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  background: '#0F2A33',
                  color: '#fff'
                }}
              >
                <img
                  src={v.endSrc}
                  alt="Image de fin"
                  style={{ width: '100%', aspectRatio: '16 / 9', objectFit: 'cover', display: 'block', filter: v.moodFilter }}
                />
                <span style={{ display: 'block', padding: '4px 10px', fontSize: '13px', fontWeight: '600' }}>Image de fin</span>
              </div>
            ) : null}
            {v.isEmptyMontage ? (
              <p
                style={{
                  position: 'absolute',
                  inset: '0',
                  margin: '0',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  padding: '24px',
                  color: '#E8F0F1',
                  fontSize: '18px'
                }}
              >
                Ton montage est vide. Ajoute un plan depuis « Mes plans ».
              </p>
            ) : null}
          </div>
          {v.fromVideo ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2 id="keep" style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '19px', fontWeight: '700' }}>
                Que garder de la vidéo ?
              </h2>
              <div
                role="group"
                aria-labelledby="keep"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}
              >
                {v.keeps.map((k, kIndex) => (
                  <button
                    key={kIndex}
                    type="button"
                    onClick={k.pick}
                    aria-pressed={k.on}
                    style={{
                      border: '0',
                      borderRadius: '6px',
                      padding: '16px',
                      minHeight: '92px',
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px',
                      background: k.bg,
                      color: k.fg
                    }}
                  >
                    <strong style={{ fontWeight: '600', fontSize: '17px' }}>{k.label}</strong>
                    <span>{k.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          {v.fromImage ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2 id="cam" style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '19px', fontWeight: '700' }}>
                Mouvement de caméra
              </h2>
              <div
                role="group"
                aria-labelledby="cam"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(132px, 1fr))', gap: '10px' }}
              >
                {v.cams.map((c, cIndex) => (
                  <button
                    key={cIndex}
                    type="button"
                    onClick={c.pick}
                    aria-pressed={c.on}
                    style={{
                      border: '0',
                      borderRadius: '6px',
                      padding: '10px 12px',
                      minHeight: '92px',
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '8px',
                      background: c.bg,
                      color: c.fg,
                      fontWeight: '600'
                    }}
                  >
                    <svg
                      width="44"
                      height="34"
                      viewBox="0 0 44 34"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d={c.icon} />
                    </svg>
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          {v.isGenerating ? (
            <div
              role="status"
              style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}
            >
              <div>
                <strong style={{ fontFamily: 'var(--font-display)', fontSize: '24px' }}>{v.stepLabel}</strong>
                <br />
                {v.pct}
                {' terminé. Tu peux ouvrir « Mes plans » en attendant.'}
              </div>
              <button
                type="button"
                onClick={v.cancel}
                style={{
                  border: '2px solid var(--ink)',
                  background: 'transparent',
                  borderRadius: '8px',
                  minHeight: '48px',
                  padding: '0 20px',
                  fontWeight: '600'
                }}
              >
                Annuler
              </button>
            </div>
          ) : null}
          {v.canPlay ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <button
                type="button"
                onClick={v.togglePlay}
                aria-label={v.playLabel}
                style={{
                  flex: 'none',
                  width: '52px',
                  height: '52px',
                  border: '0',
                  borderRadius: '50%',
                  background: 'var(--ink)',
                  color: 'var(--panel)',
                  display: 'grid',
                  placeItems: 'center'
                }}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d={v.playIcon} />
                </svg>
              </button>
              <div style={{ flex: '1', height: '8px', borderRadius: '4px', background: 'var(--line)', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    background: 'var(--blue)',
                    transformOrigin: 'left',
                    transform: 'scaleX(0)',
                    animation: v.barAnim,
                    animationPlayState: v.playState
                  }}
                />
              </div>
              <span style={{ fontVariantNumeric: 'tabular-nums' }}>{v.stageDur}</span>
            </div>
          ) : null}
          {v.isResult ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2 id="tools" style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '19px', fontWeight: '700' }}>
                Transformer ce plan
              </h2>
              <div
                role="group"
                aria-labelledby="tools"
                style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(124px, 1fr))', gap: '10px' }}
              >
                {v.tools.map((o, oIndex) => (
                  <button
                    key={oIndex}
                    type="button"
                    onClick={o.pick}
                    aria-pressed={o.on}
                    style={{
                      border: '0',
                      borderRadius: '6px',
                      padding: '12px 14px',
                      minHeight: '84px',
                      textAlign: 'left',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'center',
                      gap: '2px',
                      background: o.bg
                    }}
                  >
                    <strong style={{ fontWeight: '600', fontSize: '16px' }}>{o.label}</strong>
                    <span style={{ fontSize: '14px' }}>{o.text}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          {v.isMontage ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ background: 'var(--stage)', borderRadius: '6px', padding: '14px 0', overflowX: 'auto' }}>
                <div style={{ display: 'flex', gap: '4px', minWidth: '520px', padding: '0 14px' }}>
                  {v.track.map((t, tIndex) => (
                    <button
                      key={tIndex}
                      type="button"
                      onClick={t.pick}
                      aria-pressed={t.on}
                      style={{
                        flex: `${t.dur} 1 0`,
                        minWidth: '0',
                        height: '104px',
                        padding: '0',
                        border: `4px solid ${t.ring}`,
                        background: '#1C3B45',
                        borderRadius: '6px',
                        overflow: 'hidden',
                        position: 'relative'
                      }}
                    >
                      <img
                        src={t.src}
                        alt=""
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: t.filter }}
                      />
                      <span
                        style={{
                          position: 'absolute',
                          left: '6px',
                          bottom: '6px',
                          background: 'var(--stage)',
                          color: '#fff',
                          borderRadius: '4px',
                          padding: '2px 8px',
                          fontSize: '13px',
                          fontWeight: '600'
                        }}
                      >
                        {t.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button
                  type="button"
                  onClick={v.moveLeft}
                  style={{
                    border: '0',
                    background: 'var(--panel)',
                    borderRadius: '8px',
                    minHeight: '44px',
                    padding: '0 16px',
                    fontWeight: '600'
                  }}
                >
                  Placer avant
                </button>
                <button
                  type="button"
                  onClick={v.moveRight}
                  style={{
                    border: '0',
                    background: 'var(--panel)',
                    borderRadius: '8px',
                    minHeight: '44px',
                    padding: '0 16px',
                    fontWeight: '600'
                  }}
                >
                  Placer après
                </button>
                <button
                  type="button"
                  onClick={v.removeTrack}
                  style={{
                    border: '0',
                    background: 'var(--panel)',
                    borderRadius: '8px',
                    minHeight: '44px',
                    padding: '0 16px',
                    fontWeight: '600'
                  }}
                >
                  Retirer du montage
                </button>
              </div>
            </div>
          ) : null}
        </section>
      ) : null}
      <aside
        aria-label="Réglages"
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
        {v.isForm ? (
          <>
            <h1 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '30px', lineHeight: '1.1' }}>Nouveau plan</h1>
            <div
              role="group"
              aria-label="Point de départ"
              style={{ display: 'flex', background: 'var(--bg)', borderRadius: '8px', padding: '4px' }}
            >
              {v.sources.map((q, qIndex) => (
                <button
                  key={qIndex}
                  type="button"
                  onClick={q.pick}
                  aria-pressed={q.on}
                  style={{ flex: '1', border: '0', borderRadius: '6px', minHeight: '44px', fontWeight: '600', background: q.bg }}
                >
                  {q.label}
                </button>
              ))}
            </div>
            {v.fromImage ? (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span id="img" style={{ fontWeight: '600' }}>
                      Image de départ
                    </span>
                    <button
                      type="button"
                      onClick={v.goImage}
                      style={{
                        border: '0',
                        background: 'none',
                        padding: '6px 0',
                        fontWeight: '600',
                        textDecoration: 'underline',
                        textUnderlineOffset: '3px'
                      }}
                    >
                      Créer une image
                    </button>
                  </div>
                  <div
                    role="group"
                    aria-labelledby="img"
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
                        textAlign: 'center',
                        fontSize: '13px',
                        fontWeight: '600',
                        cursor: 'pointer',
                        boxSizing: 'border-box'
                      }}
                    >
                      Importer
                      <input
                        type="file"
                        accept="image/*"
                        onChange={v.upload}
                        aria-label="Importer une image"
                        style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0', cursor: 'pointer' }}
                      />
                    </label>
                    {v.samples.map((s, sIndex) => (
                      <button
                        key={sIndex}
                        type="button"
                        onClick={s.pick}
                        aria-pressed={s.on}
                        aria-label={s.alt}
                        style={{
                          height: '64px',
                          padding: '0',
                          border: `4px solid ${s.ring}`,
                          borderRadius: '6px',
                          overflow: 'hidden',
                          background: 'none'
                        }}
                      >
                        <img src={s.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                  {v.noEnd ? (
                    <label
                      style={{
                        flex: 'none',
                        position: 'relative',
                        width: '82px',
                        height: '56px',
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
                        accept="image/*"
                        onChange={v.uploadEnd}
                        aria-label="Importer une image de fin"
                        style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0', cursor: 'pointer' }}
                      />
                    </label>
                  ) : null}
                  {v.endSrc ? (
                    <img
                      src={v.endSrc}
                      alt="Image de fin"
                      style={{ flex: 'none', width: '82px', height: '56px', objectFit: 'cover', borderRadius: '6px', display: 'block' }}
                    />
                  ) : null}
                  <div style={{ minWidth: '0', flex: '1' }}>
                    <strong style={{ fontWeight: '600' }}>Image de fin</strong>
                    <br />
                    <span style={{ fontSize: '14px', color: 'var(--muted)' }}>Facultative : le plan se termine dessus.</span>
                  </div>
                  {v.endSrc ? (
                    <button
                      type="button"
                      onClick={v.removeEnd}
                      style={{
                        border: '0',
                        borderRadius: '8px',
                        minHeight: '44px',
                        padding: '0 12px',
                        fontWeight: '600',
                        background: 'var(--bg)'
                      }}
                    >
                      Retirer
                    </button>
                  ) : null}
                </div>
              </>
            ) : null}
            {v.fromVideo ? (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span id="vid" style={{ fontWeight: '600' }}>
                    Vidéo de référence
                  </span>
                  <div
                    role="group"
                    aria-labelledby="vid"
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
                        textAlign: 'center',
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
                        onChange={v.uploadVideo}
                        aria-label="Importer une vidéo"
                        style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0', cursor: 'pointer' }}
                      />
                    </label>
                    {v.refs.map((v, vIndex) => (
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
                        <img src={v.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <span id="cast" style={{ fontWeight: '600' }}>
                    Personnages et objets à placer
                  </span>
                  <div
                    role="group"
                    aria-labelledby="cast"
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '8px' }}
                  >
                    {v.cast.map((m, mIndex) => (
                      <button
                        key={mIndex}
                        type="button"
                        onClick={m.remove}
                        aria-label={m.label}
                        style={{
                          position: 'relative',
                          height: '64px',
                          padding: '0',
                          border: '0',
                          borderRadius: '6px',
                          overflow: 'hidden',
                          background: 'var(--bg)'
                        }}
                      >
                        <img src={m.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                        <svg
                          width="24"
                          height="24"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                          style={{ position: 'absolute', right: '3px', top: '3px' }}
                        >
                          <circle cx="12" cy="12" r="12" fill="#0F2A33" />
                          <path d="M8 8l8 8M16 8l-8 8" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                      </button>
                    ))}
                    {v.canAddCast ? (
                      <label
                        style={{
                          position: 'relative',
                          height: '64px',
                          border: '2px dashed var(--edge)',
                          borderRadius: '6px',
                          display: 'grid',
                          placeItems: 'center',
                          textAlign: 'center',
                          fontSize: '13px',
                          fontWeight: '600',
                          cursor: 'pointer',
                          boxSizing: 'border-box'
                        }}
                      >
                        Ajouter
                        <input
                          type="file"
                          accept="image/*"
                          onChange={v.uploadCast}
                          aria-label="Ajouter une image de personnage ou d'objet"
                          style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0', cursor: 'pointer' }}
                        />
                      </label>
                    ) : null}
                  </div>
                </div>
              </>
            ) : null}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label htmlFor="os-prompt" style={{ fontWeight: '600' }}>
                {v.promptLabel}
              </label>
              <textarea
                id="os-prompt"
                rows={4}
                value={v.prompt}
                onChange={v.setPrompt}
                placeholder={v.promptHint}
                style={{
                  boxSizing: 'border-box',
                  width: '100%',
                  resize: 'vertical',
                  border: `2px solid ${v.promptBorder}`,
                  borderRadius: '8px',
                  padding: '12px',
                  background: 'var(--field)',
                  lineHeight: '1.45'
                }}
              />
              {v.err ? (
                <span role="alert" style={{ color: 'var(--danger)', fontWeight: '600' }}>
                  {v.errText}
                </span>
              ) : null}
            </div>
            <button
              type="button"
              onClick={v.togglePicker}
              aria-expanded={v.picking}
              style={{
                border: '0',
                borderRadius: '8px',
                padding: '8px 14px 8px 8px',
                background: 'var(--bg)',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                textAlign: 'left'
              }}
            >
              <img
                src={v.stageSrc}
                alt=""
                style={{ width: '72px', height: '48px', objectFit: 'cover', borderRadius: '5px', display: 'block', filter: v.moodFilter }}
              />
              <span style={{ flex: '1' }}>
                <span style={{ fontSize: '14px', color: 'var(--muted)' }}>Ambiance</span>
                <br />
                <strong style={{ fontWeight: '600' }}>{v.moodLabel}</strong>
              </span>
              <span style={{ fontWeight: '600', textDecoration: 'underline', textUnderlineOffset: '3px' }}>Changer</span>
            </button>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px' }}>
              <div style={{ flex: '3 1 170px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span id="fmt" style={{ fontWeight: '600' }}>
                  Format
                </span>
                <div
                  role="group"
                  aria-labelledby="fmt"
                  style={{ display: 'flex', background: 'var(--bg)', borderRadius: '8px', padding: '4px' }}
                >
                  {v.ratios.map((r, rIndex) => (
                    <button
                      key={rIndex}
                      type="button"
                      onClick={r.pick}
                      aria-pressed={r.on}
                      style={{
                        flex: '1',
                        border: '0',
                        borderRadius: '6px',
                        minHeight: '44px',
                        padding: '0 6px',
                        fontWeight: '600',
                        background: r.bg
                      }}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ flex: '2 1 120px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span id="dur" style={{ fontWeight: '600' }}>
                  Durée
                </span>
                <div
                  role="group"
                  aria-labelledby="dur"
                  style={{ display: 'flex', background: 'var(--bg)', borderRadius: '8px', padding: '4px' }}
                >
                  {v.durs.map((d, dIndex) => (
                    <button
                      key={dIndex}
                      type="button"
                      onClick={d.pick}
                      aria-pressed={d.on}
                      style={{
                        flex: '1',
                        border: '0',
                        borderRadius: '6px',
                        minHeight: '44px',
                        padding: '0 6px',
                        fontWeight: '600',
                        background: d.bg
                      }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ flex: '3 1 170px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span id="qual" style={{ fontWeight: '600' }}>
                  Qualité
                </span>
                <div
                  role="group"
                  aria-labelledby="qual"
                  style={{ display: 'flex', background: 'var(--bg)', borderRadius: '8px', padding: '4px' }}
                >
                  {v.qualities.map((q, qIndex) => (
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
              <div style={{ flex: '2 1 120px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span id="son" style={{ fontWeight: '600' }}>
                  Son
                </span>
                <div
                  role="group"
                  aria-labelledby="son"
                  style={{ display: 'flex', background: 'var(--bg)', borderRadius: '8px', padding: '4px' }}
                >
                  {v.sounds.map((q, qIndex) => (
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
            </div>
            <button
              type="button"
              onClick={v.generate}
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
              Générer le plan
            </button>
          </>
        ) : null}
        {v.isGenerating ? (
          <>
            <h1 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '30px', lineHeight: '1.1' }}>{v.job.title}</h1>
            <p style={{ margin: '0', fontSize: '16px' }}>{v.job.prompt}</p>
            <dl
              style={{
                margin: '0',
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                gap: '10px 24px',
                borderTop: '1px solid var(--line)',
                paddingTop: '18px'
              }}
            >
              <dt style={{ color: 'var(--muted)' }}>Caméra</dt>
              <dd style={{ margin: '0', fontWeight: '600' }}>{v.job.camLabel}</dd>
              <dt style={{ color: 'var(--muted)' }}>Format</dt>
              <dd style={{ margin: '0', fontWeight: '600' }}>{v.job.ratio}</dd>
              <dt style={{ color: 'var(--muted)' }}>Durée</dt>
              <dd style={{ margin: '0', fontWeight: '600' }}>{v.stageDur}</dd>
              <dt style={{ color: 'var(--muted)' }}>Qualité</dt>
              <dd style={{ margin: '0', fontWeight: '600' }}>{v.job.quality}</dd>
              <dt style={{ color: 'var(--muted)' }}>Ambiance</dt>
              <dd style={{ margin: '0', fontWeight: '600' }}>{v.job.moodLabel}</dd>
            </dl>
          </>
        ) : null}
        {v.isTool ? (
          <>
            <h1 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '30px', lineHeight: '1.1' }}>{v.tool.label}</h1>
            <p style={{ margin: '0', fontSize: '16px' }}>{v.tool.long}</p>
            {v.tool.text_input ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <label htmlFor="os-change" style={{ fontWeight: '600' }}>
                  Que veux-tu changer ?
                </label>
                <textarea
                  id="os-change"
                  rows={5}
                  value={v.change}
                  onChange={v.setChange}
                  placeholder="Exemple : passe la scène de nuit, avec des lanternes sur la pirogue."
                  style={{
                    boxSizing: 'border-box',
                    width: '100%',
                    resize: 'vertical',
                    border: `2px solid ${v.promptBorder}`,
                    borderRadius: '8px',
                    padding: '12px',
                    background: 'var(--field)',
                    lineHeight: '1.45'
                  }}
                />
                {v.err ? (
                  <span role="alert" style={{ color: 'var(--danger)', fontWeight: '600' }}>
                    Décris le changement à faire.
                  </span>
                ) : null}
              </div>
            ) : null}
            {v.tool.has_options ? (
              <div role="group" aria-label={v.tool.label} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {v.toolOptions.map((x, xIndex) => (
                  <button
                    key={xIndex}
                    type="button"
                    onClick={x.pick}
                    aria-pressed={x.on}
                    style={{
                      border: '0',
                      borderRadius: '8px',
                      minHeight: '52px',
                      padding: '0 16px',
                      textAlign: 'left',
                      fontWeight: '600',
                      background: x.bg
                    }}
                  >
                    {x.label}
                  </button>
                ))}
              </div>
            ) : null}
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span>{"Ton plan d'origine est conservé."}</span>
              <button
                type="button"
                onClick={v.runTool}
                style={{
                  border: '0',
                  borderRadius: '8px',
                  minHeight: '60px',
                  fontWeight: '600',
                  fontSize: '18px',
                  background: '#F2B01E',
                  color: '#0F2A33'
                }}
              >
                Créer la nouvelle version
              </button>
              <button
                type="button"
                onClick={v.closeTool}
                style={{
                  border: '2px solid var(--ink)',
                  borderRadius: '8px',
                  minHeight: '52px',
                  fontWeight: '600',
                  background: 'transparent'
                }}
              >
                Revenir au plan
              </button>
            </div>
          </>
        ) : null}
        {v.isDetail ? (
          <>
            <h1 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '30px', lineHeight: '1.1' }}>{v.clip.title}</h1>
            <p style={{ margin: '0', fontSize: '16px' }}>{v.clip.prompt}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <button
                type="button"
                onClick={v.copyPrompt}
                style={{
                  border: '0',
                  borderRadius: '8px',
                  minHeight: '44px',
                  padding: '0 14px',
                  fontWeight: '600',
                  background: 'var(--bg)'
                }}
              >
                Copier le texte
              </button>
              <button
                type="button"
                onClick={v.toggleFav}
                aria-pressed={v.isFav}
                style={{
                  border: '0',
                  borderRadius: '8px',
                  minHeight: '44px',
                  padding: '0 14px',
                  fontWeight: '600',
                  background: 'var(--bg)'
                }}
              >
                {v.favLabel}
              </button>
            </div>
            <dl
              style={{
                margin: '0',
                display: 'grid',
                gridTemplateColumns: 'auto 1fr',
                gap: '10px 24px',
                borderTop: '1px solid var(--line)',
                paddingTop: '18px'
              }}
            >
              <dt style={{ color: 'var(--muted)' }}>Caméra</dt>
              <dd style={{ margin: '0', fontWeight: '600' }}>{v.clip.camLabel}</dd>
              <dt style={{ color: 'var(--muted)' }}>Format</dt>
              <dd style={{ margin: '0', fontWeight: '600' }}>{v.clip.ratio}</dd>
              <dt style={{ color: 'var(--muted)' }}>Durée</dt>
              <dd style={{ margin: '0', fontWeight: '600' }}>{v.stageDur}</dd>
              <dt style={{ color: 'var(--muted)' }}>Qualité</dt>
              <dd style={{ margin: '0', fontWeight: '600' }}>{v.clip.quality}</dd>
              <dt style={{ color: 'var(--muted)' }}>Ambiance</dt>
              <dd style={{ margin: '0', fontWeight: '600' }}>{v.clip.moodLabel}</dd>
              <dt style={{ color: 'var(--muted)' }}>Création</dt>
              <dd style={{ margin: '0', fontWeight: '600' }}>{v.clip.created}</dd>
            </dl>
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                onClick={v.addToMontage}
                style={{
                  border: '0',
                  borderRadius: '8px',
                  minHeight: '60px',
                  fontWeight: '600',
                  fontSize: '18px',
                  background: '#F2B01E',
                  color: '#0F2A33'
                }}
              >
                Ajouter au montage
              </button>
              <button
                type="button"
                onClick={v.edit}
                style={{
                  border: '2px solid var(--ink)',
                  borderRadius: '8px',
                  minHeight: '52px',
                  fontWeight: '600',
                  background: 'transparent'
                }}
              >
                Modifier et régénérer
              </button>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={v.download}
                  style={{ flex: '1', border: '0', borderRadius: '8px', minHeight: '48px', fontWeight: '600', background: 'var(--bg)' }}
                >
                  Télécharger
                </button>
                <button
                  type="button"
                  onClick={v.removeClip}
                  style={{
                    flex: '1',
                    border: '0',
                    borderRadius: '8px',
                    minHeight: '48px',
                    fontWeight: '600',
                    background: 'var(--bg)',
                    color: 'var(--danger)'
                  }}
                >
                  Supprimer
                </button>
              </div>
            </div>
          </>
        ) : null}
        {v.isMontage ? (
          <>
            <h1 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '30px', lineHeight: '1.1' }}>Montage</h1>
            <p style={{ margin: '0', fontSize: '16px' }}>{v.montageSummary}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span id="exp" style={{ fontWeight: '600' }}>
                Format de la vidéo
              </span>
              <div role="group" aria-labelledby="exp" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {v.exports.map((x, xIndex) => (
                  <button
                    key={xIndex}
                    type="button"
                    onClick={x.pick}
                    aria-pressed={x.on}
                    style={{
                      border: '0',
                      borderRadius: '8px',
                      minHeight: '52px',
                      padding: '0 16px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontWeight: '600',
                      background: x.bg
                    }}
                  >
                    <span>{x.use}</span>
                    <span>{x.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                type="button"
                onClick={v.exportVideo}
                style={{
                  border: '0',
                  borderRadius: '8px',
                  minHeight: '60px',
                  fontWeight: '600',
                  fontSize: '18px',
                  background: '#F2B01E',
                  color: '#0F2A33'
                }}
              >
                Exporter la vidéo
              </button>
              <button
                type="button"
                onClick={v.goAudio}
                style={{
                  border: '2px solid var(--ink)',
                  borderRadius: '8px',
                  minHeight: '52px',
                  fontWeight: '600',
                  background: 'transparent'
                }}
              >
                Modifier la bande-son
              </button>
              <button
                type="button"
                onClick={v.goPlans}
                style={{
                  border: '2px solid var(--ink)',
                  borderRadius: '8px',
                  minHeight: '52px',
                  fontWeight: '600',
                  background: 'transparent'
                }}
              >
                Ajouter un plan
              </button>
            </div>
          </>
        ) : null}
      </aside>
    </main>
  );
}
