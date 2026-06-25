export function formatPrice(price: number, visible = true): string {
  if (!visible) return 'Valor sob consulta'

  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price)
}
