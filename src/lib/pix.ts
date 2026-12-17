/* "Pix copia e cola": o texto que o banco lê, no padrão BR Code do Banco Central. */

export type Oferta = {
  ativa: boolean
  chave: string
  /** nome de quem recebe, como o banco mostra (até 25 letras) */
  nome: string
  /** até 15 letras */
  cidade: string
}

/** chave que não existe em banco nenhum, para a demonstração nunca receber dinheiro de ninguém */
export const CHAVE_DE_DEMONSTRACAO = 'pix@igreja.exemplo'

export const ofertaInicial: Oferta = { ativa: true, chave: CHAVE_DE_DEMONSTRACAO, nome: 'Igreja Alicerçados', cidade: 'Sua Cidade' }

export function crc16(texto: string) {
  let crc = 0xffff
  for (let i = 0; i < texto.length; i++) {
    crc ^= texto.charCodeAt(i) << 8
    for (let b = 0; b < 8; b++) crc = (crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1) & 0xffff
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

const campo = (id: string, valor: string) => `${id}${String(valor.length).padStart(2, '0')}${valor}`
/** o padrão não aceita acento nem símbolo nesses campos */
const limpo = (texto: string, max: number) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9 .-]/g, '').trim().slice(0, max)

export function codigoPix(o: Pick<Oferta, 'chave' | 'nome' | 'cidade'>, centavos?: number) {
  const corpo =
    campo('00', '01') +
    campo('26', campo('00', 'br.gov.bcb.pix') + campo('01', o.chave.trim())) +
    campo('52', '0000') +
    campo('53', '986') +
    (centavos ? campo('54', (centavos / 100).toFixed(2)) : '') +
    campo('58', 'BR') +
    campo('59', limpo(o.nome, 25) || 'IGREJA') +
    campo('60', limpo(o.cidade, 15) || 'CIDADE') +
    campo('62', campo('05', '***')) +
    '6304'
  return corpo + crc16(corpo)
}
