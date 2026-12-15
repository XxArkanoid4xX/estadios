import { sectors, type Seat } from '../data/inventory'
import { eye } from '../model/layout'

const measure = new Intl.NumberFormat('es-CL', { maximumFractionDigits: 1 })

export function SeatComparison({ current, previous, compare }: {
  current: Seat
  previous?: Seat
  compare: (seat: Seat) => void
}) {
  if (!previous || previous.id === current.id) return null
  return (
    <section className="regional-compare" aria-label="Comparar perspectivas">
      <h3>Comparar perspectivas</h3>
      <div>
        {[current, previous].map((seat) => {
          const [x, height, z] = eye(seat)
          const distance = Math.hypot(Math.max(0, Math.abs(x) - 34), Math.max(0, Math.abs(z) - 52.5))
          const active = seat.id === current.id
          return (
            <button key={seat.id} type="button" aria-label={'Ver perspectiva ' + seat.id}
              aria-pressed={active} onClick={() => { if (!active) compare(seat) }}>
              <strong>{sectors[seat.sector].short} · {seat.id}</strong>
              <span>Altura est. {measure.format(height)} m</span>
              <span>A la cancha ≈ {measure.format(distance)} m</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
