export const sectors = {
  pacifico: {
    name: 'Tribuna Pacífico',
    short: 'Pacífico',
    rows: 36,
    blocks: 12,
    price: 14000,
    code: 'P',
  },
  andes: { name: 'Tribuna Andes', short: 'Andes', rows: 26, blocks: 10, price: 10000, code: 'A' },
  norte: { name: 'Galería Norte', short: 'Norte', rows: 14, blocks: 10, price: 7000, code: 'N' },
  sur: { name: 'Galería Sur', short: 'Sur', rows: 16, blocks: 10, price: 7000, code: 'S' },
}
export type Sector = keyof typeof sectors
export const sectorIds = Object.keys(sectors) as Sector[]
export type Seat = {
  id: string
  sector: Sector
  row: number
  number: number
  block: number
  category: string
  price: number
  available: boolean
}
export const money = (price: number) => '$' + price.toLocaleString('es-CL')
export function hash(value: number) {
  const n = Math.sin(value * 12.9898 + 78.233) * 43758.5453
  return n - Math.floor(n)
}

// Row and block numbers are one-based in the inventory.
export function seatsPerBlock(id: Sector, row: number) {
  if (id === 'pacifico') return 18 + Math.floor(row / 9)
  if (id === 'andes') return 20 + Math.floor(row / 9)
  return 21 + Math.floor(row / 3)
}
export function passage(id: Sector, row: number, block: number) {
  const mid = sectors[id].rows / 2
  return row >= mid && row < mid + 4 && (block % 2 === 0 || id === 'andes')
}
export function makeInventory() {
  const inventory = {} as Record<Sector, Seat[][]>
  for (const id of sectorIds) {
    const s = sectors[id]
    inventory[id] = Array.from({ length: s.rows }, (_, i) => {
      const row = i + 1,
        count = seatsPerBlock(id, row)
      const seats: Seat[] = []
      for (let b = 1; b <= s.blocks; b++) {
        const central = id === 'pacifico' && b >= 5 && b <= 8
        const category = central
          ? 'Preferencial'
          : id === 'pacifico'
            ? b <= 6
              ? 'Pacífico Norte'
              : 'Pacífico Sur'
            : id === 'andes'
              ? 'Andes'
              : 'General'
        for (let j = 0; j < count; j++) {
          if (passage(id, row, b) && j < 5) continue
          const number = (b - 1) * count + j + 1
          seats.push({
            id: s.code + '-' + row + '-' + number,
            sector: id,
            row,
            number,
            block: b,
            category,
            price: central ? 25000 : s.price,
            available: hash(s.code.charCodeAt(0) * 100000 + row * 1000 + number) > 0.19,
          })
        }
      }
      return seats
    })
  }
  return inventory
}
export type Inventory = ReturnType<typeof makeInventory>
export interface Ticketing {
  load(): Promise<Inventory>
  confirm(id: string): Promise<void>
}
let simulatedInventory: Inventory | undefined
function inventoryForDemo() {
  return (simulatedInventory ??= makeInventory())
}
export const demo: Ticketing = {
  async load() {
    return inventoryForDemo()
  },
  async confirm(id) {
    const [code, row] = id.split('-')
    const sector = sectorIds.find((key) => sectors[key].code === code)
    const available =
      sector &&
      inventoryForDemo()[sector][Number(row) - 1]?.some((seat) => seat.id === id && seat.available)
    if (!available) throw new Error('La localidad no está disponible.')
    // Demo only. A live provider must check inventory and price on its server.
  },
}
