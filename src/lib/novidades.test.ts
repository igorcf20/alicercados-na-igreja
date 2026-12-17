import { describe, expect, it } from 'vitest'
import { montarNovidades } from './novidades'

const agora = new Date('2026-12-16T12:00:00Z')

describe('novidades do painel', () => {
  it('junta só o que ainda pede resposta, do mais novo para o mais antigo', () => {
    const lista = montarNovidades(
      {
        visitas: [
          { id: 'v1', nome: 'Ana', culto: 'Domingo', em: '2026-12-16T10:00:00Z' },
          { id: 'v2', nome: 'Já veio', culto: 'Domingo', em: '2026-12-15T10:00:00Z', chegou: 'x' },
        ],
        pedidos: [
          { id: 'p1', nome: 'Bia', pedido: 'Saúde', em: '2026-12-16T11:00:00Z' },
          { id: 'p2', nome: 'Caio', pedido: 'ok', situacao: 'respondido' },
        ],
        celulas: [],
        respostas: [
          { id: 'r-velha', formulario: 'f', em: '2026-11-01T00:00:00Z' },
          { id: 'r1', formulario: 'f', em: '2026-12-15T08:00:00Z' },
          { id: 'r2', formulario: 'f', em: '2026-12-15T09:00:00Z' },
        ],
        escalas: [{ id: 'e1', culto: 'Culto', inicio: new Date('2026-12-20T13:00:00Z'), funcoes: [{ funcao: 'Câmera', membro: '1', resposta: 'recusou' }, { funcao: 'Som', membro: '2', resposta: 'pendente' }] }],
        nomeDoMembro: () => 'Rafa',
        nomeDoGrupo: () => '',
        tituloDoFormulario: () => '',
      },
      agora,
    )
    expect(lista.map((n) => n.id)).toEqual(['p1', 'v1', 'resp:r2', 'e1:Câmera:1'])
    expect(lista[2].titulo).toBe('2 respostas na última semana')
  })
})
