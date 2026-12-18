export const brl = (v: string | number | undefined | null) =>
  v === undefined || v === null || v === '' ? '—' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
export const pct = (v: string | undefined) => (v === undefined ? '—' : `${Number(v).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}%`)
/** Aceita "1.234,56" ou "1234.56" e devolve número, ou undefined se vazio/inválido. */
export function num(s: string): number | undefined {
  const t = s.trim()
  if (!t) return undefined
  const n = Number(t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : t)
  return Number.isFinite(n) ? n : undefined
}
