import { sectorIds, sectors, type Sector } from '../data/inventory'
import { at, radius, straight } from '../model/layout'

const outline = (size: number) =>
  `M ${-size} ${-straight} A ${size} ${size} 0 0 1 ${size} ${-straight} V ${straight} A ${size} ${size} 0 0 1 ${-size} ${straight} Z`

function sectorOutline(id: Sector) {
  const edge = (r: number, reverse: boolean) =>
    Array.from({ length: 31 }, (_, i) => {
      const [x, , z] = at(id, (reverse ? 30 - i : i) / 30, r, 0)
      return `${x.toFixed(1)} ${z.toFixed(1)}`
    })
  return `M ${[...edge(radius(1), false), ...edge(radius(sectors[id].rows) + .4, true)].join(' L ')} Z`
}

const outlines = sectorIds.map((id) => ({ id, path: sectorOutline(id) }))

export function SeatPlan({ selected, choose }: { selected: Sector | ''; choose: (id: Sector) => void }) {
  return (
    <div className="regional-plan" role="group" aria-label="Plano de tribunas">
      <svg viewBox="-97 -113 194 226" aria-hidden="true">
        <path className="plan-track" d={outline(47)} />
        <path className="plan-infield" d={outline(37.2)} />
        <path className="plan-lane" d={outline(42)} />
        <rect className="plan-pitch" x="-34" y="-52.5" width="68" height="105" />
        <path className="plan-pitch-lines" d="M-34 0H34 M-20 -52.5V-36H20V-52.5 M-20 52.5V36H20V52.5" />
        <circle className="plan-pitch-lines" cx="0" cy="0" r="9" />
        {outlines.map(({ id, path }) => (
          <path key={id} className="plan-terrace" d={path} data-active={selected === id} />
        ))}
      </svg>
      {sectorIds.map((id) => (
        <button key={id} type="button" className={'plan-stand ' + id}
          aria-label={sectors[id].name + ' en el plano'} aria-pressed={selected === id}
          onClick={() => choose(id)}>
          {sectors[id].short}
        </button>
      ))}
    </div>
  )
}
