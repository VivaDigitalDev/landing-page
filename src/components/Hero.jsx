import { hero } from '../content.js'
import { Arrow, MainButton, Rich } from './ui.jsx'

// Portada como la de las propuestas: la foto del izakaya a pantalla completa con un degradé bordó
// desde la izquierda, y el título encima. En celular y tablet la foto va arriba y el texto debajo, sobre el bordó.
export default function Hero() {
  return (
    <section className="hero hero--photo hero--brand hero--cover" data-enter="" data-calm="left" aria-labelledby="hero-h">
      <picture className="hero__pic">
        <source srcSet={hero.photo.webp} type="image/webp" />
        <img className="hero__bg" src={hero.photo.src} alt={hero.photo.alt} fetchpriority="high" width={hero.photo.w} height={hero.photo.h}
          style={{ '--ly-pos': '50% 50%', '--ly-pos-phone': '62% 50%' }} />
      </picture>
      <a className="hero__credit" href={hero.credito.href}>{hero.credito.text} <Arrow /></a>
      <img className="hero__sticker" src={hero.sticker.src} alt="" aria-hidden="true" width={hero.sticker.w} height={hero.sticker.h} />
      <div className="wrap">
        <div className="hero-text">
          <div className="hero__text">
            <h1 id="hero-h" className="hero__title">
              {hero.title.split('|').map((line) => <span key={line}><Rich text={line} /></span>)}
            </h1>
            <p className="hero__sub">{hero.sub}</p>
            <div className="btn-row">
              <MainButton />
              <a className="btn btn--secondary" href="#trabajos">Ver trabajos</a>
            </div>
            <p className="hero__nota">{hero.nota}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
