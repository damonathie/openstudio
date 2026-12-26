import ChoiceGroup from '@/components/ChoiceGroup';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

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
              <Button variant="outline" size="touch" onClick={v.tapePlay}>
                {v.tapePlayLabel}
              </Button>
              <Button variant="outline" size="touch" onClick={v.tapeRemove}>
                Retirer
              </Button>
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
          <ChoiceGroup
            options={v.soundFilters}
            className="w-fit bg-(--panel) [--seg:var(--bg)]"
            itemClassName="flex-none px-3"
            aria-label="Filtrer les sons"
          />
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
              <Button variant="ink" size="icon-round" onClick={n.play} aria-label={n.playLabel}>
                <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path d={n.icon} />
                </svg>
              </Button>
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
              <Button variant="secondary" size="touch" onClick={n.add}>
                Poser sur le montage
              </Button>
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
        <ChoiceGroup options={v.audioModes} variant="tile" itemClassName="justify-center text-center" aria-label="Type de travail" />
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
            <Textarea
              id="os-script"
              rows={5}
              value={v.script}
              onChange={v.setScript}
              aria-invalid={v.audioErr}
              aria-describedby={v.audioErr ? 'os-script-err' : undefined}
              placeholder="Écris exactement ce que la voix doit dire."
              className="min-h-34 resize-y p-3 md:text-base"
            />
          </div>
        ) : null}
        {v.audioErr ? (
          <span id="os-script-err" role="alert" style={{ color: 'var(--danger)', fontWeight: '600' }}>
            Écris le texte que la voix doit lire.
          </span>
        ) : null}
        {v.needsVoice ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span id="avo" style={{ fontWeight: '600' }}>
              Voix
            </span>
            <ChoiceGroup options={v.voices} variant="tile" itemClassName="flex-col items-start gap-0" aria-labelledby="avo" />
          </div>
        ) : null}
        {v.needsText ? (
          <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span id="art" style={{ fontWeight: '600' }}>
              Rythme
            </span>
            <ChoiceGroup options={v.rates} aria-labelledby="art" />
          </div>
        ) : null}
        {v.isDub ? (
          <>
            <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span id="ala" style={{ fontWeight: '600' }}>
                Langue
              </span>
              <ChoiceGroup options={v.langs} aria-labelledby="ala" />
            </div>
            <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span id="ali" style={{ fontWeight: '600' }}>
                Ajuster les lèvres
              </span>
              <ChoiceGroup options={v.lips} aria-labelledby="ali" />
            </div>
          </>
        ) : null}
        {v.isFoley ? (
          <>
            <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <span id="aki" style={{ fontWeight: '600' }}>
                Tu veux ajouter
              </span>
              <ChoiceGroup options={v.foleyKinds} aria-labelledby="aki" />
            </div>
            <ChoiceGroup options={v.presets} variant="tile" aria-label="Choix du son" />
          </>
        ) : null}
        <Button size="hero" className="mt-auto" onClick={v.generateSound}>
          {v.audioGenLabel}
        </Button>
      </aside>
    </main>
  );
}
