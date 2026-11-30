const PALETTE = ['#2563eb', '#059669', '#d97706', '#9333ea', '#db2777', '#0891b2', '#dc2626', '#65a30d', '#6366f1', '#a16207']

export function classColour(index: number) {
  return PALETTE[index] ?? `hsl(${(index * 137.508) % 360}, 65%, 45%)`
}

export function fmt(value: number | undefined) {
  return value === undefined || !Number.isFinite(value) ? '—' : String(Number(value.toPrecision(6)))
}