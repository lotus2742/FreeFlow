import { formatCurrency } from '../utils/format'

export function AmountDisplay({ value }: { value: number }) {
  return <span className="tabular-nums">{formatCurrency(value)}</span>
}
