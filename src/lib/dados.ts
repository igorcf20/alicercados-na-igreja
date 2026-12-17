import {
  avisosIniciais,
  bannersIniciais,
  EU,
  type Aviso,
  ministeriosIniciais,
  type Banner,
  type GrupoId,
  type Ministerio,
  escalasIniciais,
  equipesIniciais,
  type Equipe,
  eventos as eventosFixos,
  membrosIniciais,
  pedidosIniciais,
  type Escala,
  type Evento,
  type Membro,
  type PedidoOracao,
  type Privacidade,
  type Resposta,
} from '../data/igreja'
import { useArmazem } from './armazem'
import { emServidor } from './servidor'
import type { Visita } from './visita'
import { formulariosIniciais, respostasIniciais, type Formulario, type RespostaDeFormulario } from './formularios'
import { chamadasIniciais, chaveDaChamada, gruposIniciais, type Chamada, type PedidoDeCelula, type PequenoGrupo } from './grupos'
import { diasDesde, recebe } from './avisos'
import { criancasIniciais, entradasIniciais, novoCodigo, salaPara, type Crianca, type Entrada, type Entradas } from './criancas'
import { chaveDoDia } from './datas'
import { proximaEtapa, visitantesIniciais, type EtapaId, type Nota, type TipoDeContato, type Visitante } from './visitantes'

/*
  Ganchos de dados da demonstração. Cada um lê os dados iniciais e aplica por cima
  o que a pessoa mudou neste navegador. Trocar o armazém por uma API muda só este arquivo.
*/

export function useMembros() {
  const [membros, setMembros] = useArmazem<Membro[]>('membros', membrosIniciais)
  return {
    membros,
    adicionar: (novo: Omit<Membro, 'id'>) =>
      setMembros((lista) => [...lista, { ...novo, id: String(Math.max(0, ...lista.map((m) => Number(m.id))) + 1) }]),
    /** cria (sem id) ou atualiza (com id) e devolve o id */
    salvar: (membro: Omit<Membro, 'id'> & { id?: string }) => {
      const id = membro.id ?? String(Math.max(0, ...membros.map((m) => Number(m.id))) + 1)
      setMembros((lista) => (lista.some((m) => m.id === id) ? lista.map((m) => (m.id === id ? { ...membro, id } : m)) : [...lista, { ...membro, id }]))
      return id
    },
    remover: (id: string) => setMembros((lista) => lista.filter((m) => m.id !== id)),
    restaurar: (membro: Membro) => setMembros((lista) => [...lista, membro].sort((a, b) => Number(a.id) - Number(b.id))),
    porId: (id: string) => membros.find((m) => m.id === id),
    /** o grupo é guardado pelo nome no cadastro de cada pessoa */
    renomearGrupo: (de: string, para: string) => setMembros((lista) => lista.map((m) => (m.grupo === de ? { ...m, grupo: para } : m))),
    /** põe a pessoa numa célula (pelo nome) ou tira, com '' */
    mudarGrupo: (id: string, grupo: string) => setMembros((lista) => lista.map((m) => (m.id === id ? { ...m, grupo } : m))),
  }
}

/** Pedidos feitos no portal para entrar numa célula; o líder ou a secretaria responde no painel. */
export function usePedidosDeCelula() {
  const [pedidos, setPedidos] = useArmazem<PedidoDeCelula[]>('pedidos-celula', [{ id: 'pc1', grupo: 'centro', membro: '16', em: new Date(Date.now() - 2 * 864e5).toISOString(), mensagem: 'Mudei para perto da Rua dos Ipês e queria uma célula na terça.' }])
  return {
    pedidos,
    doGrupo: (grupo: string) => pedidos.filter((p) => p.grupo === grupo),
    meu: (grupo: string, membro: string) => pedidos.find((p) => p.grupo === grupo && p.membro === membro),
    pedir: (grupo: string, membro: string, mensagem?: string) => setPedidos((l) => [...l.filter((p) => !(p.grupo === grupo && p.membro === membro)), { id: `pc-${Date.now()}`, grupo, membro, em: new Date().toISOString(), mensagem }]),
    retirar: (id: string) => setPedidos((l) => l.filter((p) => p.id !== id)),
    devolver: (p: PedidoDeCelula) => setPedidos((l) => (l.some((x) => x.id === p.id) ? l : [...l, p])),
  }
}

type Ajuste = { membro?: string; resposta?: Resposta }
type EscalaGuardada = Omit<Escala, 'inicio'> & { inicio: string }

const guardarEscala = (e: Escala): EscalaGuardada => ({ ...e, inicio: e.inicio.toISOString() })

export function useEscalas() {
  const [lista, setLista] = useArmazem<EscalaGuardada[]>('escalas-por-equipe', escalasIniciais.map(guardarEscala))
  const escalas: Escala[] = lista.map((e) => ({ ...e, inicio: new Date(e.inicio) })).sort((a, b) => a.inicio.getTime() - b.inicio.getTime())
  const mudarEscala = (id: string, f: (e: EscalaGuardada) => EscalaGuardada) => setLista((l) => l.map((e) => (e.id === id ? f(e) : e)))
  const ajustar = (escalaId: string, indice: number, ajuste: Ajuste) =>
    mudarEscala(escalaId, (e) => ({ ...e, funcoes: e.funcoes.map((f, i) => (i === indice ? { ...f, ...ajuste } : f)) }))
  return {
    escalas,
    ajustar,
    porId: (id: string | undefined) => escalas.find((e) => e.id === id),
    /** cria (sem id) ou atualiza (com id) e devolve o id */
    salvar: (e: Omit<Escala, 'id'> & { id?: string }) => {
      const id = e.id ?? `esc-${Date.now()}`
      const nova = guardarEscala({ ...e, id })
      setLista((l) => (l.some((x) => x.id === id) ? l.map((x) => (x.id === id ? nova : x)) : [...l, nova]))
      return id
    },
    acrescentarFuncao: (escalaId: string, funcao: string, membro: string) =>
      mudarEscala(escalaId, (e) => ({ ...e, funcoes: [...e.funcoes, { funcao, membro, resposta: 'pendente' }] })),
    tirarFuncao: (escalaId: string, indice: number) => mudarEscala(escalaId, (e) => ({ ...e, funcoes: e.funcoes.filter((_, i) => i !== indice) })),
    devolverFuncao: (escalaId: string, indice: number, f: Escala['funcoes'][number]) =>
      mudarEscala(escalaId, (e) => ({ ...e, funcoes: [...e.funcoes.slice(0, indice), f, ...e.funcoes.slice(indice)] })),
    remover: (id: string) => setLista((l) => l.filter((e) => e.id !== id)),
    restaurar: (e: Escala) => setLista((l) => (l.some((x) => x.id === e.id) ? l : [...l, guardarEscala(e)])),
  }
}

/** Equipes de voluntários com líder, divisões e quem serve. */
export function useEquipes() {
  const [equipes, setEquipes] = useArmazem<Equipe[]>('equipes', equipesIniciais)
  const ordenadas = [...equipes].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
  return {
    equipes: ordenadas,
    porId: (id: string | undefined) => equipes.find((e) => e.id === id),
    /** equipes que a pessoa lidera (como líder ou colíder) */
    lideradasPor: (membro: string) => ordenadas.filter((e) => e.lider === membro || e.colider === membro),
    /** cria (sem id) ou atualiza (com id) e devolve o id */
    salvar: (e: Omit<Equipe, 'id'> & { id?: string }) => {
      const id = e.id ?? `eq-${Date.now()}`
      const nova = { ...e, id }
      setEquipes((l) => (l.some((x) => x.id === id) ? l.map((x) => (x.id === id ? nova : x)) : [...l, nova]))
      return id
    },
    remover: (id: string) => setEquipes((l) => l.filter((e) => e.id !== id)),
    restaurar: (e: Equipe) => setEquipes((l) => (l.some((x) => x.id === e.id) ? l : [...l, e])),
  }
}

type EventoGuardado = Omit<Evento, 'inicio'> & { inicio: string }

/** Grupos de acesso de uma pessoa; `null` representa o visitante do site, sem login. */
export function gruposDe(membro: Membro | undefined): GrupoId[] {
  if (!membro) return []
  const grupos: GrupoId[] = []
  if (membro.situacao === 'Membro') grupos.push('membros')
  if (membro.lider) grupos.push('lideres')
  if (membro.ministerios.length > 0) grupos.push('voluntarios')
  return grupos
}

export const ehPublico = (e: Evento) => !e.restrito?.length
export const podeVer = (e: Evento, grupos: GrupoId[]) => ehPublico(e) || e.restrito!.some((g) => grupos.includes(g))

export function useEventos() {
  // "editados" guarda eventos novos e versões alteradas dos eventos de fábrica
  const [editados, setEditados] = useArmazem<Record<string, EventoGuardado>>('eventos-editados', {})
  const [removidos, setRemovidos] = useArmazem<string[]>('eventos-removidos', [])
  const [inscricoes, setInscricoes] = useArmazem<string[]>('inscricoes', [])
  const eventos: Evento[] = [
    ...(emServidor ? [] : eventosFixos).filter((e) => !(e.id in editados)),
    ...Object.values(editados).map((e) => ({ ...e, inicio: new Date(e.inicio) })),
  ]
    .filter((e) => !removidos.includes(e.id))
    .map((e) => (inscricoes.includes(e.id) && e.vagas ? { ...e, inscritos: (e.inscritos ?? 0) + 1 } : e))
    .sort((a, b) => a.inicio.getTime() - b.inicio.getTime())
  return {
    eventos,
    inscricoes,
    porId: (id: string | undefined) => eventos.find((e) => e.id === id),
    /** cria (sem id) ou atualiza (com id) e devolve o id */
    salvar: (evento: Omit<Evento, 'id'> & { id?: string }) => {
      const id = evento.id ?? `ev-${Date.now()}`
      setEditados((mapa) => ({ ...mapa, [id]: { ...evento, id, inicio: evento.inicio.toISOString() } }))
      return id
    },
    remover: (id: string) => setRemovidos((lista) => [...lista, id]),
    restaurar: (id: string) => setRemovidos((lista) => lista.filter((i) => i !== id)),
    alternarInscricao: (id: string) =>
      setInscricoes((lista) => (lista.includes(id) ? lista.filter((i) => i !== id) : [...lista, id])),
  }
}

export function useBanners() {
  const [banners, setBanners] = useArmazem<Banner[]>('banners', bannersIniciais)
  return {
    banners,
    ativos: banners.filter((b) => b.ativo),
    porId: (id: string | undefined) => banners.find((b) => b.id === id),
    salvar: (banner: Omit<Banner, 'id'> & { id?: string }) => {
      const id = banner.id ?? `bn-${Date.now()}`
      setBanners((lista) => (lista.some((b) => b.id === id) ? lista.map((b) => (b.id === id ? { ...banner, id } : b)) : [...lista, { ...banner, id }]))
      return id
    },
    alternar: (id: string) => setBanners((lista) => lista.map((b) => (b.id === id ? { ...b, ativo: !b.ativo } : b))),
    mover: (id: string, delta: number) =>
      setBanners((lista) => {
        const de = lista.findIndex((b) => b.id === id)
        const para = de + delta
        if (de < 0 || para < 0 || para >= lista.length) return lista
        const copia = [...lista]
        copia.splice(para, 0, ...copia.splice(de, 1))
        return copia
      }),
    remover: (id: string) => setBanners((lista) => lista.filter((b) => b.id !== id)),
    repor: (lista: Banner[]) => setBanners(lista),
  }
}

export function useMinisterios() {
  const [editados, setEditados] = useArmazem<Record<string, Ministerio>>('ministerios', {})
  const ministerios = ministeriosIniciais.map((m) => editados[m.id] ?? (emServidor ? { ...m, lider: 'Liderança a definir' } : m))
  return {
    ministerios,
    porId: (id: string | undefined) => ministerios.find((m) => m.id === id),
    salvar: (m: Ministerio) => setEditados((mapa) => ({ ...mapa, [m.id]: m })),
  }
}

export function usePedidos() {
  const [pedidos, setPedidos] = useArmazem<PedidoOracao[]>('pedidos', pedidosIniciais)
  const [orando, setOrando] = useArmazem<string[]>('orando', [])
  const mudar = (id: string, parte: (p: PedidoOracao) => Partial<PedidoOracao>) =>
    setPedidos((lista) => lista.map((p) => (p.id === id ? { ...p, ...parte(p) } : p)))
  return {
    pedidos: pedidos.map((p) => ({
      ...p,
      privacidade: p.privacidade ?? 'igreja',
      situacao: p.situacao ?? 'novo',
      // pedidos novos guardam a data; os de demonstração contam a partir de hoje
      diasAtras: p.em ? Math.max(0, Math.floor((Date.now() - new Date(p.em).getTime()) / 86_400_000)) : p.diasAtras,
      orando: p.orando + (orando.includes(p.id) ? 1 : 0),
      euOro: orando.includes(p.id),
    })),
    alternarOracao: (id: string) =>
      setOrando((lista) => (lista.includes(id) ? lista.filter((i) => i !== id) : [...lista, id])),
    enviar: (nome: string, pedido: string, privacidade: Privacidade = 'igreja', membro?: string) =>
      setPedidos((lista) => [
        { id: `p-${Date.now()}`, nome, pedido, diasAtras: 0, em: new Date().toISOString(), orando: 0, privacidade, situacao: 'novo', membro },
        ...lista,
      ]),
    acompanhar: (id: string, responsavel: string) => mudar(id, () => ({ situacao: 'acompanhando', responsavel })),
    responder: (id: string, testemunho: string) => mudar(id, () => ({ situacao: 'respondido', testemunho: testemunho.trim() || undefined })),
    reabrir: (id: string) => mudar(id, () => ({ situacao: 'acompanhando' })),
    anotar: (id: string, texto: string) => mudar(id, (p) => ({ notas: [...(p.notas ?? []), { em: new Date().toISOString(), texto }] })),
  }
}

export function useFormularios() {
  const [formularios, setFormularios] = useArmazem<Formulario[]>('formularios', formulariosIniciais)
  const [respostas, setRespostas] = useArmazem<RespostaDeFormulario[]>('respostas', respostasIniciais)
  return {
    formularios,
    respostas,
    porId: (id: string | undefined) => formularios.find((f) => f.id === id),
    respostasDe: (id: string) => respostas.filter((r) => r.formulario === id).sort((a, b) => b.em.localeCompare(a.em)),
    /** cria (sem id) ou atualiza (com id) e devolve o id */
    salvar: (f: Omit<Formulario, 'id'> & { id?: string }) => {
      const id = f.id ?? `fm-${Date.now()}`
      setFormularios((lista) => (lista.some((x) => x.id === id) ? lista.map((x) => (x.id === id ? { ...f, id } : x)) : [...lista, { ...f, id }]))
      return id
    },
    alternar: (id: string) => setFormularios((lista) => lista.map((f) => (f.id === id ? { ...f, ativo: !f.ativo } : f))),
    remover: (id: string) => {
      setFormularios((lista) => lista.filter((f) => f.id !== id))
      setRespostas((lista) => lista.filter((r) => r.formulario !== id))
    },
    responder: (r: Omit<RespostaDeFormulario, 'id' | 'em'>) =>
      setRespostas((lista) => [...lista, { ...r, id: `r-${Date.now()}`, em: new Date().toISOString() }]),
  }
}

const porGrupo = () =>
  membrosIniciais.reduce<Record<string, string[]>>((mapa, m) => ({ ...mapa, [m.grupo]: [...(mapa[m.grupo] ?? []), m.id] }), {})

export function useGrupos() {
  const [grupos, setGrupos] = useArmazem<PequenoGrupo[]>('grupos', gruposIniciais)
  const [chamadas, setChamadas] = useArmazem<Record<string, Chamada>>('chamadas', chamadasIniciais(porGrupo()))
  return {
    grupos,
    chamadas,
    porId: (id: string | undefined) => grupos.find((g) => g.id === id),
    salvar: (g: Omit<PequenoGrupo, 'id'> & { id?: string }) => {
      const id = g.id ?? `gr-${Date.now()}`
      setGrupos((lista) => (lista.some((x) => x.id === id) ? lista.map((x) => (x.id === id ? { ...g, id } : x)) : [...lista, { ...g, id }]))
      return id
    },
    remover: (id: string) => setGrupos((lista) => lista.filter((g) => g.id !== id)),
    restaurar: (g: PequenoGrupo) => setGrupos((lista) => (lista.some((x) => x.id === g.id) ? lista : [...lista, g])),
    registrar: (grupo: string, dia: string, c: Omit<Chamada, 'em'>) =>
      setChamadas((mapa) => ({ ...mapa, [chaveDaChamada(grupo, dia)]: { ...c, em: new Date().toISOString() } })),
  }
}

export function useAvisos() {
  const [lista, setLista] = useArmazem<Aviso[]>('avisos', avisosIniciais)
  const [lidos, setLidos] = useArmazem<string[]>('avisos-lidos', [])
  const { porId } = useMembros()
  const eu = porId(EU)
  const todos = lista.map((a) => ({ ...a, diasAtras: diasDesde(a) })).sort((a, b) => a.diasAtras - b.diasAtras)
  // o portal mostra só o que foi enviado para a pessoa que está usando
  const meus = todos.filter((a) => eu && recebe(eu, a.publico, gruposDe)).map((a) => ({ ...a, lido: lidos.includes(a.id) }))
  return {
    todos,
    avisos: meus,
    naoLidos: meus.filter((a) => !a.lido).length,
    porId: (id: string | undefined) => lista.find((a) => a.id === id),
    /** ids de quem já abriu o aviso; a leitura de quem usa este navegador conta também */
    leitores: (a: Aviso) => [...new Set([...(a.lidoPor ?? []), ...(lidos.includes(a.id) ? [EU] : [])])],
    marcarLido: (id: string) => setLidos((l) => (l.includes(id) ? l : [...l, id])),
    marcarTodos: () => setLidos((l) => [...new Set([...l, ...meus.map((a) => a.id)])]),
    /** cria (sem id) ou atualiza (com id) e devolve o id */
    salvar: (a: Omit<Aviso, 'id' | 'diasAtras'> & { id?: string }) => {
      const id = a.id ?? `av-${Date.now()}`
      const antes = lista.find((x) => x.id === id)
      const aviso: Aviso = { ...a, id, diasAtras: 0, em: a.em ?? new Date().toISOString(), lidoPor: a.lidoPor ?? antes?.lidoPor }
      setLista((l) => (l.some((x) => x.id === id) ? l.map((x) => (x.id === id ? aviso : x)) : [aviso, ...l]))
      return id
    },
    remover: (id: string) => setLista((l) => l.filter((a) => a.id !== id)),
    restaurar: (a: Aviso) => setLista((l) => [a, ...l]),
  }
}

export function useCriancas() {
  const [criancas, setCriancas] = useArmazem<Crianca[]>('criancas', criancasIniciais)
  const [entradas, setEntradas] = useArmazem<Entradas>('entradas-infantil', entradasIniciais())
  const hoje = chaveDoDia(new Date())
  const deHoje = entradas[hoje] ?? {}
  const mudarHoje = (f: (dia: Record<string, Entrada>) => Record<string, Entrada>) => setEntradas((t) => ({ ...t, [hoje]: f(t[hoje] ?? {}) }))
  return {
    criancas,
    entradas,
    deHoje,
    porId: (id: string | undefined) => criancas.find((c) => c.id === id),
    /** cria (sem id) ou atualiza (com id) e devolve o id */
    salvar: (c: Omit<Crianca, 'id'> & { id?: string }) => {
      const id = c.id ?? `c-${Date.now()}`
      setCriancas((l) => (l.some((x) => x.id === id) ? l.map((x) => (x.id === id ? { ...c, id } : x)) : [...l, { ...c, id }]))
      return id
    },
    remover: (id: string) => setCriancas((l) => l.filter((c) => c.id !== id)),
    /** entrada de várias crianças da mesma família com um código só; devolve o código */
    entrar: (ids: string[], quem: string) => {
      const codigo = novoCodigo(Object.values(deHoje).map((e) => e.codigo))
      const agora = new Date().toISOString()
      mudarHoje((dia) => ({
        ...dia,
        ...Object.fromEntries(
          ids.map((id) => {
            const c = criancas.find((x) => x.id === id)!
            return [id, { crianca: id, codigo, quem, entrada: agora, sala: salaPara(c.nascimento)?.id ?? 'juniores' }]
          }),
        ),
      }))
      return codigo
    },
    sair: (id: string) => mudarHoje((dia) => ({ ...dia, [id]: { ...dia[id], saida: new Date().toISOString(), chamado: undefined } })),
    desfazerSaida: (id: string) => mudarHoje((dia) => ({ ...dia, [id]: { ...dia[id], saida: undefined } })),
    chamar: (id: string, sim: boolean) => mudarHoje((dia) => ({ ...dia, [id]: { ...dia[id], chamado: sim ? new Date().toISOString() : undefined } })),
  }
}

export function useVisitantes() {
  const [visitantes, setVisitantes] = useArmazem<Visitante[]>('visitantes', visitantesIniciais())
  const mudar = (id: string, f: (v: Visitante) => Partial<Visitante>) => setVisitantes((l) => l.map((v) => (v.id === id ? { ...v, ...f(v) } : v)))
  const agora = () => new Date().toISOString()
  return {
    visitantes,
    porId: (id: string | undefined) => visitantes.find((v) => v.id === id),
    /** cria (sem id) ou atualiza (com id) e devolve o id */
    salvar: (v: Omit<Visitante, 'id' | 'etapa' | 'historico' | 'notas'> & { id?: string }) => {
      const id = v.id ?? `v-${Date.now()}`
      setVisitantes((l) =>
        l.some((x) => x.id === id)
          ? l.map((x) => (x.id === id ? { ...x, ...v, id } : x))
          : [{ ...v, id, etapa: 'visitou', historico: [{ em: `${v.primeiraVisita}T12:00:00.000Z`, etapa: 'visitou' }], notas: [] }, ...l],
      )
      return id
    },
    avancar: (id: string, extra: Partial<Visitante> = {}) =>
      mudar(id, (v) => {
        const etapa = proximaEtapa(v.etapa)
        return etapa ? { ...extra, etapa, historico: [...v.historico, { em: agora(), etapa }] } : {}
      }),
    voltar: (id: string, etapa: EtapaId) => mudar(id, (v) => ({ etapa, historico: [...v.historico, { em: agora(), etapa }] })),
    anotar: (id: string, texto: string, tipo: TipoDeContato = 'nota', autor?: string) => mudar(id, (v) => ({ notas: [...v.notas, { em: agora(), texto, tipo, autor }] })),
    removerNota: (id: string, em: string) => mudar(id, (v) => ({ notas: v.notas.filter((n) => n.em !== em) })),
    restaurarNota: (id: string, nota: Nota) => mudar(id, (v) => ({ notas: [...v.notas, nota].sort((a, b) => a.em.localeCompare(b.em)) })),
    /** marca que a pessoa esteve no culto num dia (AAAA-MM-DD) */
    presente: (id: string, dia: string, sim = true) =>
      mudar(id, (v) => ({ presencas: sim ? [...new Set([...(v.presencas ?? []), dia])].sort() : (v.presencas ?? []).filter((d) => d !== dia) })),
    agendar: (id: string, proximo?: { dia: string; texto: string }) => mudar(id, () => ({ proximoContato: proximo })),
    remover: (id: string) => {
      const antes = visitantes.find((v) => v.id === id)
      setVisitantes((l) => l.filter((v) => v.id !== id))
      return antes
    },
    restaurar: (v: Visitante) => setVisitantes((l) => (l.some((x) => x.id === v.id) ? l : [v, ...l])),
    acompanhar: (id: string, responsavel: string) => mudar(id, () => ({ responsavel })),
    encerrar: (id: string, motivo: string) => mudar(id, () => ({ encerrado: { em: agora(), motivo } })),
    retomar: (id: string) => mudar(id, () => ({ encerrado: undefined })),
    ligarAoCadastro: (id: string, membro: string) => mudar(id, () => ({ membro })),
  }
}

export type { Visita } from './visita'
export const useVisitas = () => useArmazem<Visita[]>('visitas', [])[0]
export const useAgendaDeVisitas = () => useArmazem<Visita[]>('visitas', [])

/** Avisos de visita feitos no site: a recepção marca quem chegou e abre a ficha de visitante. */
export function useVisitasAvisadas() {
  const [visitas, setVisitas] = useArmazem<Visita[]>('visitas', [])
  const comId = visitas.map((v, i) => ({ ...v, id: v.id ?? `antiga-${i}` }))
  return {
    visitas: comId,
    avisar: (v: Omit<Visita, 'id' | 'em'>) => {
      const nova: Visita = { ...v, id: `vis-${Date.now()}`, em: new Date().toISOString() }
      setVisitas((l) => [...l, nova])
      return nova
    },
    chegou: (id: string, visitante: string) => setVisitas((l) => l.map((v, i) => ((v.id ?? `antiga-${i}`) === id ? { ...v, chegou: visitante } : v))),
    remover: (id: string) => setVisitas((l) => l.filter((v, i) => (v.id ?? `antiga-${i}`) !== id)),
    restaurar: (v: Visita) => setVisitas((l) => [...l, v]),
  }
}
