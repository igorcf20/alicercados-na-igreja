import { describe, expect, it } from 'vitest'
import { chamadasIniciais, chaveDaChamada, encontros, encontrosPassados, faltasSeguidas, frequencia, gruposIniciais, linkDoMapa, mediaDePresenca, quandoSeReune, type Chamada } from './grupos'

// quarta-feira, 16 de dezembro de 2026, 10h
const hoje = new Date('2026-12-16T10:00')
const terca = gruposIniciais.find((g) => g.id === 'centro')!

describe('datas das reuniões', () => {
  it('volta de semana em semana a partir da última terça', () => {
    expect(encontros(terca, 3, hoje)).toEqual(['2026-12-15', '2026-12-08', '2026-12-01'])
  })

  it('reunião de hoje mais tarde ainda não conta como passada', () => {
    const quartaNoite = { dia: 3, hora: '19:30' }
    expect(encontros(quartaNoite, 1, hoje)).toEqual(['2026-12-16'])
    expect(encontrosPassados(quartaNoite, 2, hoje)).toEqual(['2026-12-09', '2026-12-02'])
    expect(encontrosPassados(quartaNoite, 1, new Date('2026-12-16T20:00'))).toEqual(['2026-12-16'])
  })
})

describe('frequência e faltas', () => {
  const datas = ['2026-12-15', '2026-12-08', '2026-12-01', '2026-11-24']
  const c = (presentes: string[]): Chamada => ({ presentes, visitantes: 0, nota: '', em: '' })
  const chamadas = {
    [chaveDaChamada('centro', '2026-12-08')]: c(['1']),
    [chaveDaChamada('centro', '2026-12-01')]: c(['1']),
    [chaveDaChamada('centro', '2026-11-24')]: c(['1', '2']),
  }

  it('conta faltas seguidas pulando reunião sem chamada', () => {
    expect(faltasSeguidas('centro', '2', chamadas, datas)).toBe(2)
    expect(faltasSeguidas('centro', '1', chamadas, datas)).toBe(0)
  })

  it('média só considera reuniões com chamada feita', () => {
    const linhas = frequencia(terca, 2, chamadas, datas)
    expect(linhas.map((l) => l.feita)).toEqual([true, true, true, false])
    // 2/2, 1/2, 1/2 → 66,7%
    expect(mediaDePresenca(linhas)).toBe(67)
    expect(mediaDePresenca(frequencia(terca, 2, {}, datas))).toBeNull()
  })
})

describe('histórico de demonstração', () => {
  const mapa = chamadasIniciais({ Centro: ['1', '2', '7'], 'Jardim Primavera': ['3', '4'], 'Vila Nova': ['5', '24'], 'Setor Sul': ['9', '21'] }, hoje)

  it('deixa pendente a última chamada do grupo do Rafael', () => {
    const jp = gruposIniciais.find((g) => g.id === 'jardim-primavera')!
    const [ultima, anterior] = encontros(jp, 2, hoje)
    expect(mapa[chaveDaChamada(jp.id, ultima)]).toBeUndefined()
    expect(mapa[chaveDaChamada(jp.id, anterior)]).toBeDefined()
  })

  it('marca três faltas seguidas para as duas pessoas do alerta', () => {
    const vn = gruposIniciais.find((g) => g.id === 'vila-nova')!
    expect(faltasSeguidas(vn.id, '24', mapa, encontrosPassados(vn, 6, hoje))).toBeGreaterThanOrEqual(3)
    const ss = gruposIniciais.find((g) => g.id === 'setor-sul')!
    expect(faltasSeguidas(ss.id, '21', mapa, encontrosPassados(ss, 6, hoje))).toBeGreaterThanOrEqual(3)
  })

  it('o líder está em todas as reuniões registradas', () => {
    const centro = Object.entries(mapa).filter(([k]) => k.startsWith('centro:'))
    expect(centro.length).toBeGreaterThan(0)
    expect(centro.every(([, c]) => c.presentes.includes('7'))).toBe(true)
  })
})

describe('dados da célula', () => {
  it('escreve quando a célula se reúne', () => {
    expect(quandoSeReune({ dia: 2, hora: '20:00' })).toBe('Terça, 20h')
    expect(quandoSeReune({ dia: 4, hora: '19:30' })).toBe('Quinta, 19h30')
  })
  it('monta o link do mapa com endereço e bairro', () => {
    expect(linkDoMapa({ local: 'Rua dos Ipês, 48', bairro: 'Centro' })).toBe('https://www.google.com/maps/search/?api=1&query=Rua%20dos%20Ip%C3%AAs%2C%2048%2C%20Centro')
    expect(linkDoMapa({ local: 'Salão' })).toContain('query=Sal%C3%A3o')
  })
  it('toda célula de demonstração tem bairro e foto', () => {
    expect(gruposIniciais.every((g) => g.bairro && g.foto)).toBe(true)
  })
})
