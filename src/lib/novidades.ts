/* O que chegou e ainda pede uma resposta da secretaria. */

export type Novidade = {
  id: string
  tipo: 'visita' | 'oracao' | 'celula' | 'formulario' | 'escala'
  titulo: string
  detalhe: string
  /** quando chegou, em ISO; vazio quando não se sabe */
  em: string
  para: string
}

export type FontesDasNovidades = {
  visitas: { id: string; nome: string; culto: string; em?: string; chegou?: string }[]
  pedidos: { id: string; nome: string; pedido: string; em?: string; situacao?: string }[]
  celulas: { id: string; membro: string; grupo: string; em: string }[]
  respostas: { id: string; formulario: string; em: string }[]
  escalas: { id: string; culto: string; inicio: Date; funcoes: { funcao: string; membro: string; resposta: string }[] }[]
  nomeDoMembro: (id: string) => string
  nomeDoGrupo: (id: string) => string
  tituloDoFormulario: (id: string) => string
}

/** uma linha por formulário; a resposta mais nova entra no id, para voltar a aparecer como nova */
function respostasPorFormulario(f: FontesDasNovidades, desde: number): Novidade[] {
  const porFormulario = new Map<string, FontesDasNovidades['respostas']>()
  for (const r of f.respostas.filter((r) => new Date(r.em).getTime() >= desde).sort((a, b) => b.em.localeCompare(a.em)))
    porFormulario.set(r.formulario, [...(porFormulario.get(r.formulario) ?? []), r])
  return [...porFormulario].map(([formulario, lista]) => ({
    id: `resp:${lista[0].id}`,
    tipo: 'formulario',
    titulo: lista.length === 1 ? 'Nova resposta de formulário' : `${lista.length} respostas na última semana`,
    detalhe: f.tituloDoFormulario(formulario),
    em: lista[0].em,
    para: `/painel/formularios/${formulario}`,
  }))
}

export function montarNovidades(f: FontesDasNovidades, agora = new Date()): Novidade[] {
  const semana = agora.getTime() - 7 * 864e5
  return [
    ...f.visitas
      .filter((v) => !v.chegou)
      .map((v) => ({ id: v.id, tipo: 'visita' as const, titulo: `${v.nome} avisou que vem`, detalhe: v.culto, em: v.em ?? '', para: '/painel' })),
    ...f.pedidos
      .filter((p) => (p.situacao ?? 'novo') === 'novo')
      .map((p) => ({ id: p.id, tipo: 'oracao' as const, titulo: `Pedido de oração de ${p.nome}`, detalhe: p.pedido, em: p.em ?? '', para: '/painel/oracao' })),
    ...f.celulas.map((p) => ({ id: p.id, tipo: 'celula' as const, titulo: `${f.nomeDoMembro(p.membro)} quer entrar numa célula`, detalhe: f.nomeDoGrupo(p.grupo), em: p.em, para: `/painel/grupos/${p.grupo}` })),
    ...respostasPorFormulario(f, semana),
    ...f.escalas
      .filter((e) => e.inicio > agora)
      .flatMap((e) =>
        e.funcoes
          .filter((x) => x.resposta === 'recusou')
          .map((x) => ({ id: `${e.id}:${x.funcao}:${x.membro}`, tipo: 'escala' as const, titulo: `${f.nomeDoMembro(x.membro)} não pode servir`, detalhe: `${x.funcao} · ${e.culto}`, em: '', para: `/painel/escalas/${e.id}` })),
      ),
  ].sort((a, b) => b.em.localeCompare(a.em))
}
