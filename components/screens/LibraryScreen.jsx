import ChoiceGroup from '@/components/ChoiceGroup';
import ConfirmDialog from '@/components/ConfirmDialog';
import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// Mes plans, en grille ou en liste.
export default function LibraryScreen({ v }) {
  return (
    <main style={{ flex: '1', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
        <h1 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '38px', lineHeight: '1.1' }}>Mes plans</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          <label
            className={cn(
              buttonVariants({ size: 'cta' }),
              'relative px-4 text-[1em] focus-within:outline-3 focus-within:outline-solid focus-within:outline-offset-2 focus-within:outline-ring'
            )}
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
          <ChoiceGroup
            options={v.views}
            className="w-fit bg-(--panel) [--seg:var(--bg)]"
            itemClassName="flex-none px-4"
            aria-label="Affichage"
          />
          <ChoiceGroup
            options={v.filters}
            className="w-fit bg-(--panel) [--seg:var(--bg)]"
            itemClassName="flex-none px-4"
            aria-label="Filtrer par format"
          />
        </div>
      </div>
      {v.noClips ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '16px', padding: '48px 0' }}>
          <p style={{ margin: '0', fontSize: '20px' }}>Aucun plan ne correspond à ce filtre.</p>
          <Button size="cta" onClick={v.goCreate}>
            Créer un plan
          </Button>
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
                <Button variant="outline" size="touch" onClick={v.follow}>
                  Suivre
                </Button>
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
                <Button variant="outline" size="touch" onClick={l.add}>
                  Ajouter au montage
                </Button>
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
              <Button variant="secondary" size="touch" onClick={v.follow}>
                Suivre
              </Button>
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
              <Button variant="secondary" size="touch" className="mb-2 ml-1" onClick={l.add}>
                Ajouter au montage
              </Button>
            </article>
          ))}
        </div>
      ) : null}
      <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t pt-4">
        <span className="text-muted-foreground">Ton travail est gardé dans ce navigateur.</span>
        <ConfirmDialog
          trigger={
            <Button variant="outline" size="touch">
              Repartir de la démo
            </Button>
          }
          title="Repartir de la démo ?"
          description="Tes plans, images, sons, vidéos importées et ton montage seront effacés définitivement, puis remplacés par les exemples de départ."
          confirmLabel="Tout effacer"
          onConfirm={v.resetDemo}
        />
      </div>
    </main>
  );
}
