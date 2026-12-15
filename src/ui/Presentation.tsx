import { useEffect, useRef, useState } from 'react'
import { Play } from './icons'
import './presentation.css'

const film = '/presentacion/estadio-regional.mp4'

export function FilmLink() {
  return (
    <a className="film-link" href="#presentacion" aria-label="Ver video">
      <Play size={16} aria-hidden="true" />
      <span>Ver video</span>
    </a>
  )
}

export default function Presentation() {
  const player = useRef<HTMLVideoElement>(null)
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (location.hash !== '#presentacion') return
    const frame = requestAnimationFrame(() => {
      document.getElementById('presentacion')?.scrollIntoView()
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return (
    <section className="regional-film" id="presentacion" aria-labelledby="film-title" tabIndex={-1}>
      <div className="regional-film-copy">
        <p className="regional-film-location">Estadio Regional Calvo y Bascuñán · Antofagasta</p>
        <h2 id="film-title">El estadio, desde una nueva perspectiva</h2>
        <p>
          Recorre el modelo 3D, mira la cancha desde una butaca y consulta un recorrido orientativo
          desde el ingreso hasta tu ubicación.
        </p>
        <a href="#explorar">Volver al visor 3D</a>
      </div>
      <div className="regional-film-media">
        <video
          ref={player}
          className="regional-film-player"
          aria-label="Video del Estadio Regional Calvo y Bascuñán"
          width={1080}
          height={1920}
          controls
          playsInline
          preload="none"
          poster="/presentacion/portada.webp"
          src={film}
          onPlay={() => setStarted(true)}
          onError={() => setFailed(true)}
        >
          <a href={film}>Abrir video en formato MP4</a>
        </video>
        {!started && !failed && (
          <button
            type="button"
            className="regional-film-play"
            aria-label="Reproducir video"
            onClick={() => {
              const video = player.current
              if (video) {
                void video.play()
                  .then(() => video.focus({ preventScroll: true }))
                  .catch(() => setFailed(true))
              }
            }}
          >
            <Play size={25} aria-hidden="true" />
          </button>
        )}
        {failed && (
          <p className="regional-film-error" role="status">
            El reproductor no pudo cargar el video. <a href={film}>Abrir el MP4</a>
          </p>
        )}
      </div>
    </section>
  )
}
