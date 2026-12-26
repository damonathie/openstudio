import ChoiceGroup from '@/components/ChoiceGroup';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

// Accueil : décrire une scène, reprendre un plan, partir d'une idée.
export default function HomeScreen({ v }) {
  return (
    <main style={{ flex: '1', padding: '40px 24px 32px', display: 'flex', flexDirection: 'column', gap: '44px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '32px 48px', alignItems: 'flex-start' }}>
        <div style={{ flex: '3 1 520px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <h1
            style={{
              margin: '0',
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(34px, 5vw, 56px)',
              lineHeight: '1.05',
              fontWeight: '700'
            }}
          >
            Quel plan veux-tu tourner ?
          </h1>
          <label htmlFor="os-start" style={{ fontSize: '17px' }}>
            {"Raconte la scène en une phrase. Tu régleras l'image et la caméra juste après."}
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <Textarea
              id="os-start"
              rows={2}
              value={v.startText}
              onChange={v.setStart}
              placeholder="Exemple : un enfant lance un cerf-volant sur la plage de Yoff."
              className="min-h-19 w-auto min-w-0 flex-[1_1_340px] resize-y p-3.5 text-[17px] md:text-[17px]"
            />
            <Button size="cta" onClick={v.goCreateImage}>
              Préparer ce plan
            </Button>
          </div>
        </div>
        <div style={{ flex: '2 1 340px', minWidth: '0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <h2 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '19px' }}>Reprendre un plan</h2>
          {v.recents.map((z, zIndex) => (
            <button
              key={zIndex}
              type="button"
              onClick={z.open}
              style={{
                border: '0',
                borderRadius: '6px',
                padding: '0',
                overflow: 'hidden',
                background: 'var(--panel)',
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                textAlign: 'left',
                height: '72px'
              }}
            >
              <img
                src={z.src}
                alt=""
                style={{ width: '128px', height: '72px', objectFit: 'cover', display: 'block', flex: 'none', filter: z.filter }}
              />
              <span style={{ minWidth: '0' }}>
                <strong style={{ fontWeight: '600', fontSize: '16px' }}>{z.title}</strong>
                <br />
                <span style={{ color: 'var(--muted)' }}>
                  {z.created}
                  {', '}
                  {z.dur}
                  {' s'}
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
          <h2 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '28px', lineHeight: '1.1' }}>{"Ou pars d'une idée"}</h2>
          <ChoiceGroup
            options={v.themes}
            className="w-fit flex-wrap bg-(--panel) [--seg:var(--bg)]"
            itemClassName="flex-none px-4"
            aria-label="Filtrer par thème"
          />
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 520px), 1fr))', gap: '24px' }}>
          {v.ideas.map((i, iIndex) => (
            <article
              key={iIndex}
              style={{ display: 'flex', flexWrap: 'wrap', background: 'var(--panel)', borderRadius: '6px', overflow: 'hidden' }}
            >
              <div style={{ flex: '1 1 260px', minHeight: '220px', overflow: 'hidden', position: 'relative' }}>
                <img src={i.src} alt="" style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div
                style={{
                  flex: '1 1 260px',
                  boxSizing: 'border-box',
                  padding: '20px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}
              >
                <h3 style={{ margin: '0', fontFamily: 'var(--font-display)', fontSize: '21px', lineHeight: '1.2' }}>{i.title}</h3>
                <p style={{ margin: '0' }}>{i.text}</p>
                <span style={{ color: 'var(--muted)' }}>{i.meta}</span>
                <Button variant="outline" size="touch" className="mt-auto self-start" onClick={i.use}>
                  Utiliser cette idée
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
