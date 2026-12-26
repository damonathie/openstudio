import ChoiceGroup from '@/components/ChoiceGroup';
import ConfirmDialog from '@/components/ConfirmDialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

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
            <Button size="cta" onClick={v.closePicker}>
              {'Garder « '}
              {v.moodLabel}
              {' »'}
            </Button>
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
                    animation: v.stageAnim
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
              <ChoiceGroup
                options={v.keeps}
                variant="accent"
                aria-labelledby="keep"
                className="grid-cols-[repeat(auto-fit,minmax(260px,1fr))] gap-2.5"
                itemClassName="min-h-23 flex-col items-start p-4"
                renderItem={(k) => (
                  <>
                    <strong className="text-[17px] font-semibold">{k.label}</strong>
                    <span className="font-normal">{k.text}</span>
                  </>
                )}
              />
            </div>
          ) : null}
          {v.fromImage ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <h2 id="cam" style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '19px', fontWeight: '700' }}>
                Mouvement de caméra
              </h2>
              <ChoiceGroup
                options={v.cams}
                variant="accent"
                aria-labelledby="cam"
                className="grid-cols-[repeat(auto-fit,minmax(132px,1fr))] gap-2.5"
                itemClassName="min-h-23 flex-col items-start justify-between gap-2 px-3"
                renderItem={(c) => (
                  <>
                    <svg
                      viewBox="0 0 44 34"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      style={{ width: '44px', height: '34px' }}
                    >
                      <path d={c.icon} />
                    </svg>
                    <span>{c.label}</span>
                  </>
                )}
              />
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
              <Button variant="outline" size="touch" className="px-5" onClick={v.cancel}>
                Annuler
              </Button>
            </div>
          ) : null}
          {v.canPlay ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <Button variant="ink" size="icon-round" className="size-13" onClick={v.togglePlay} aria-label={v.playLabel}>
                <svg className="size-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d={v.playIcon} />
                </svg>
              </Button>
              <div style={{ flex: '1', height: '8px', borderRadius: '4px', background: 'var(--line)', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    background: 'var(--blue)',
                    transformOrigin: 'left',
                    transform: 'scaleX(0)',
                    animation: v.barAnim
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
              <ChoiceGroup
                options={v.tools}
                variant="tile"
                aria-labelledby="tools"
                className="grid-cols-[repeat(auto-fit,minmax(124px,1fr))] gap-2.5"
                itemClassName="min-h-21 flex-col items-start justify-center gap-0.5 bg-(--panel)"
              />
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
                <Button variant="outline" size="touch" onClick={v.moveLeft}>
                  Placer avant
                </Button>
                <Button variant="outline" size="touch" onClick={v.moveRight}>
                  Placer après
                </Button>
                <Button variant="outline" size="touch" onClick={v.removeTrack}>
                  Retirer du montage
                </Button>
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
            <ChoiceGroup options={v.sources} aria-label="Point de départ" />
            {v.fromImage ? (
              <>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span id="img" style={{ fontWeight: '600' }}>
                      Image de départ
                    </span>
                    <Button variant="link" size="touch" className="-my-1 px-0" onClick={v.goImage}>
                      Créer une image
                    </Button>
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
                    <Button variant="secondary" size="touch" onClick={v.removeEnd}>
                      Retirer
                    </Button>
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
              <Textarea
                id="os-prompt"
                rows={4}
                value={v.prompt}
                onChange={v.setPrompt}
                aria-invalid={v.err}
                aria-describedby={v.err ? 'os-prompt-err' : undefined}
                placeholder={v.promptHint}
                className="min-h-28 resize-y p-3 md:text-base"
              />
              {v.err ? (
                <span id="os-prompt-err" role="alert" style={{ color: 'var(--danger)', fontWeight: '600' }}>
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
                <ChoiceGroup options={v.ratios} aria-labelledby="fmt" />
              </div>
              <div style={{ flex: '2 1 120px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span id="dur" style={{ fontWeight: '600' }}>
                  Durée
                </span>
                <ChoiceGroup options={v.durs} aria-labelledby="dur" />
              </div>
              <div style={{ flex: '3 1 170px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span id="qual" style={{ fontWeight: '600' }}>
                  Qualité
                </span>
                <ChoiceGroup options={v.qualities} aria-labelledby="qual" />
              </div>
              <div style={{ flex: '2 1 120px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <span id="son" style={{ fontWeight: '600' }}>
                  Son
                </span>
                <ChoiceGroup options={v.sounds} aria-labelledby="son" />
              </div>
            </div>
            <Button size="hero" className="mt-auto" onClick={v.generate}>
              Générer le plan
            </Button>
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
                <Textarea
                  id="os-change"
                  rows={5}
                  value={v.change}
                  onChange={v.setChange}
                  aria-invalid={v.err}
                  aria-describedby={v.err ? 'os-change-err' : undefined}
                  placeholder="Exemple : passe la scène de nuit, avec des lanternes sur la pirogue."
                  className="min-h-34 resize-y p-3 md:text-base"
                />
                {v.err ? (
                  <span id="os-change-err" role="alert" style={{ color: 'var(--danger)', fontWeight: '600' }}>
                    Décris le changement à faire.
                  </span>
                ) : null}
              </div>
            ) : null}
            {v.tool.has_options ? (
              <ChoiceGroup
                options={v.toolOptions}
                variant="tile"
                className="grid-cols-1"
                itemClassName="min-h-13 px-4"
                aria-label={v.tool.label}
              />
            ) : null}
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <span>{"Ton plan d'origine est conservé."}</span>
              <Button size="hero" onClick={v.runTool}>
                Créer la nouvelle version
              </Button>
              <Button variant="outline" size="touch" className="h-13" onClick={v.closeTool}>
                Revenir au plan
              </Button>
            </div>
          </>
        ) : null}
        {v.isDetail ? (
          <>
            <h1 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '30px', lineHeight: '1.1' }}>{v.clip.title}</h1>
            <p style={{ margin: '0', fontSize: '16px' }}>{v.clip.prompt}</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              <Button variant="secondary" size="touch" onClick={v.copyPrompt}>
                Copier le texte
              </Button>
              <Button variant="secondary" size="touch" onClick={v.toggleFav} aria-pressed={v.isFav}>
                {v.favLabel}
              </Button>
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
              <Button size="hero" onClick={v.addToMontage}>
                Ajouter au montage
              </Button>
              <Button variant="outline" size="touch" className="h-13" onClick={v.edit}>
                Modifier et régénérer
              </Button>
              <div style={{ display: 'flex', gap: '10px' }}>
                <Button variant="secondary" size="touch" className="h-12 flex-1" onClick={v.download}>
                  Télécharger
                </Button>
                <ConfirmDialog
                  trigger={
                    <Button variant="destructive" size="touch" className="h-12 flex-1">
                      Supprimer
                    </Button>
                  }
                  title="Supprimer ce plan ?"
                  description={`« ${v.clip.title} » sera effacé définitivement, et retiré de ton montage s'il s'y trouve.`}
                  confirmLabel="Supprimer le plan"
                  onConfirm={v.removeClip}
                />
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
              <ChoiceGroup
                options={v.exports}
                variant="tile"
                aria-labelledby="exp"
                className="grid-cols-1"
                itemClassName="min-h-13 justify-between px-4"
                renderItem={(x) => (
                  <>
                    <span>{x.use}</span>
                    <span>{x.label}</span>
                  </>
                )}
              />
            </div>
            <div style={{ marginTop: 'auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Button size="hero" onClick={v.exportVideo}>
                Exporter la vidéo
              </Button>
              <Button variant="outline" size="touch" className="h-13" onClick={v.goAudio}>
                Modifier la bande-son
              </Button>
              <Button variant="outline" size="touch" className="h-13" onClick={v.goPlans}>
                Ajouter un plan
              </Button>
            </div>
          </>
        ) : null}
      </aside>
    </main>
  );
}
