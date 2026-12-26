import ChoiceGroup from '@/components/ChoiceGroup';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

// Création d'images.
export default function ImageScreen({ v }) {
  return (
    <main style={{ flex: '1', display: 'flex', flexWrap: 'wrap', gap: '24px', padding: '24px', alignItems: 'stretch' }}>
      <section
        aria-label="Planche d'images"
        style={{ flex: '999 1 560px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '18px' }}
      >
        <div
          role="group"
          aria-label="Propositions"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', gap: '12px' }}
        >
          {v.board.map((b, bIndex) => (
            <button
              key={bIndex}
              type="button"
              onClick={b.pick}
              aria-pressed={b.on}
              aria-label={b.alt}
              style={{
                border: `4px solid ${b.ring}`,
                padding: '0',
                borderRadius: '6px',
                overflow: 'hidden',
                background: 'var(--stage)',
                aspectRatio: '16 / 9',
                display: 'flex',
                justifyContent: 'center'
              }}
            >
              <img
                src={b.src}
                alt=""
                style={{
                  height: '100%',
                  aspectRatio: b.frame,
                  maxWidth: '100%',
                  objectFit: 'cover',
                  display: 'block',
                  filter: b.filter,
                  clipPath: v.imgReveal
                }}
              />
            </button>
          ))}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h2 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '19px', fontWeight: '700' }}>{v.imgStatus}</h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <Button size="touch" onClick={v.useStart}>
              Animer cette image
            </Button>
            <Button variant="outline" size="touch" onClick={v.useEnd}>
              Utiliser comme image de fin
            </Button>
            <Button variant="outline" size="touch" onClick={v.useCast}>
              Placer dans une vidéo
            </Button>
            <Button variant="outline" size="touch" onClick={v.download}>
              Télécharger
            </Button>
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h2 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '19px', fontWeight: '700' }}>Tes images</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '10px' }}>
            {v.gallery.map((b, bIndex) => (
              <button
                key={bIndex}
                type="button"
                onClick={b.pick}
                aria-label={b.alt}
                style={{ border: '0', padding: '0', borderRadius: '6px', overflow: 'hidden', height: '84px', background: 'none' }}
              >
                <img src={b.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', filter: b.filter }} />
              </button>
            ))}
          </div>
        </div>
      </section>
      <aside
        aria-label="Réglages de l'image"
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
        <h1 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '30px', lineHeight: '1.1' }}>Nouvelle image</h1>
        <div style={{ flex: 'none', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span id="ityp" style={{ fontWeight: '600' }}>
            Tu veux créer
          </span>
          <ChoiceGroup options={v.imgTypes} aria-labelledby="ityp" />
        </div>
        <p style={{ margin: '-10px 0 0' }}>{v.imgTypeHint}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label htmlFor="os-img" style={{ fontWeight: '600' }}>
            Décris ton image
          </label>
          <Textarea
            id="os-img"
            rows={4}
            value={v.imgPrompt}
            onChange={v.setImgPrompt}
            aria-invalid={v.imgErr}
            aria-describedby={v.imgErr ? 'os-img-err' : undefined}
            placeholder="Exemple : une potière façonne un vase dans une cour ombragée."
            className="min-h-28 resize-y p-3 md:text-base"
          />
        </div>
        {v.imgErr ? (
          <span id="os-img-err" role="alert" style={{ color: 'var(--danger)', fontWeight: '600' }}>
            Décris ton image ou ajoute une référence.
          </span>
        ) : null}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <span id="iref" style={{ fontWeight: '600' }}>
            Images de référence
          </span>
          <div
            role="group"
            aria-labelledby="iref"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: '8px' }}
          >
            {v.imgRefs.map((m, mIndex) => (
              <button
                key={mIndex}
                type="button"
                onClick={m.remove}
                aria-label={m.label}
                title="Retirer"
                style={{
                  height: '64px',
                  padding: '0',
                  border: '0',
                  borderRadius: '6px',
                  overflow: 'hidden',
                  background: 'var(--bg)'
                }}
              >
                <img src={m.src} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              </button>
            ))}
            {v.canAddImgRef ? (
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
                Ajouter
                <input
                  type="file"
                  accept="image/*"
                  onChange={v.uploadImgRef}
                  aria-label="Ajouter une image de référence"
                  style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', opacity: '0', cursor: 'pointer' }}
                />
              </label>
            ) : null}
          </div>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px' }}>
          <div style={{ flex: '3 1 170px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span id="ifmt" style={{ fontWeight: '600' }}>
              Format
            </span>
            <ChoiceGroup options={v.imgRatios} aria-labelledby="ifmt" />
          </div>
          <div style={{ flex: '2 1 120px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <span id="inb" style={{ fontWeight: '600' }}>
              Nombre
            </span>
            <ChoiceGroup options={v.imgCounts} aria-labelledby="inb" />
          </div>
        </div>
        <Button size="hero" className="mt-auto" onClick={v.generateImages}>
          {v.imgGenLabel}
        </Button>
      </aside>
    </main>
  );
}
