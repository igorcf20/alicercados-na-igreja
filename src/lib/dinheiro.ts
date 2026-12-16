const real = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const realSemCentavos = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
})
const inteiro = new Intl.NumberFormat('pt-BR')

/** Valores ficam em centavos para as somas não sofrerem com casas decimais. */
export const reais = (centavos: number) => real.format(centavos / 100)
export const reaisCurto = (centavos: number) => realSemCentavos.format(centavos / 100)
export const numero = (n: number) => inteiro.format(n)
export const porcento = (parte: number, total: number) =>
  total === 0 ? 0 : Math.round((parte / total) * 100)
