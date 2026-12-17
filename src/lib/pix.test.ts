import { describe, expect, it } from 'vitest'
import { codigoPix, crc16 } from './pix'
import { playerDoYoutube } from './video'

describe('oferta por Pix', () => {
  it('calcula o CRC16 do padrão (valor de referência 29B1)', () => {
    expect(crc16('123456789')).toBe('29B1')
  })

  it('monta o copia e cola sem acentos e fecha com o CRC', () => {
    const codigo = codigoPix({ chave: 'pix@igreja.exemplo', nome: 'Igreja Alicerçados', cidade: 'São José' }, 5000)
    expect(codigo.startsWith('000201')).toBe(true)
    expect(codigo).toContain('0014br.gov.bcb.pix0118pix@igreja.exemplo')
    expect(codigo).toContain('540550.00')
    expect(codigo).toContain('5918Igreja Alicercados')
    expect(codigo).toContain('6008Sao Jose')
    expect(codigo.slice(-4)).toBe(crc16(codigo.slice(0, -4)))
    expect(codigoPix({ chave: 'a@b.exemplo', nome: 'X', cidade: 'Y' })).not.toContain('5405')
  })
})

describe('endereço da transmissão', () => {
  it('aceita vídeo, link curto, live e canal', () => {
    for (const e of ['https://www.youtube.com/watch?v=abcdefghijk', 'https://youtu.be/abcdefghijk', 'youtube.com/live/abcdefghijk?si=1'])
      expect(playerDoYoutube(e)?.src).toContain('/embed/abcdefghijk?')
    expect(playerDoYoutube('https://www.youtube.com/channel/UC1234567890123456789012')).toMatchObject({ canal: true })
  })

  it('recusa o resto', () => {
    for (const e of ['', 'https://vimeo.com/1', 'https://youtube.com.exemplo.com/watch?v=abcdefghijk', 'javascript:alert(1)', 'youtube.com/watch?v=curto'])
      expect(playerDoYoutube(e)).toBeNull()
  })
})
