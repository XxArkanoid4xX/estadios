import { ChevronRight, MapPin } from './icons'
import { FilmLink } from './Presentation'

export function RegionalHeader() {
  return (
    <>
      <a className="regional-skip" href="#explorar">Ir al explorador 3D</a>
      <header className="regional-header">
        <div className="regional-shell regional-nav">
          <a href="#inicio" className="regional-brand">
            <img src="/marca.svg" width="38" height="38" alt="" />
            <span>Estadio Regional <b>3D</b></span>
          </a>
          <nav aria-label="Contenido del estadio">
            <a href="#guia">Guía de uso</a>
            <FilmLink />
          </nav>
        </div>
      </header>
    </>
  )
}

export function RegionalIntro({ explore, openPlan }: { explore: () => void; openPlan: () => void }) {
  return (
    <section className="regional-hero" aria-labelledby="nombre-estadio">
      <img className="regional-hero-image" src="/presentacion/estadio-3d.jpg" width={1280}
        height={612} alt="Modelo del Estadio Regional con tribunas azules, cubierta blanca y pista atlética roja"
        fetchPriority="high" />
      <div className="regional-intro">
        <p className="regional-location"><MapPin size={16} aria-hidden="true" /> Antofagasta, Chile</p>
        <h1 id="nombre-estadio">Calvo y <span>Bascuñán</span></h1>
        <p>Explora el Estadio Regional y mira la cancha desde la butaca que elijas.</p>
        <div className="regional-actions">
          <a className="regional-primary" href="#explorar" onClick={explore}>
            Explorar estadio <ChevronRight size={16} aria-hidden="true" />
          </a>
          <a href="#explorar" onClick={openPlan}>Abrir plano de asientos</a>
        </div>
      </div>
    </section>
  )
}

export function RegionalGuide() {
  return (
    <section id="guia" className="regional-guide" aria-labelledby="guia-title">
      <h2 id="guia-title">Tu vista, paso a paso</h2>
      <ol>
        <li><strong>Explora el recinto</strong><p>Arrastra para girar y usa la rueda o pellizca para acercar. Activa la vista aérea para ver todo el estadio.</p></li>
        <li><strong>Elige tu butaca</strong><p>Abre el plano y elige tribuna, fila y asiento, o busca con un código referencial. Puedes comparar tus dos últimas vistas.</p></li>
        <li><strong>Prepara tu visita</strong><p>Consulta la luz sobre tu butaca o sigue un recorrido orientativo desde uno de los accesos modelados.</p></li>
      </ol>
    </section>
  )
}
