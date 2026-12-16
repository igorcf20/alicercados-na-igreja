import {
  avisosIniciais,
  bannersIniciais,
  ministeriosIniciais,
  type Banner,
  type GrupoId,
  type Ministerio,
  escalasIniciais,
  eventos as eventosFixos,
  membrosIniciais,
  pedidosIniciais,
  type Escala,
  type Evento,
  type Membro,
  type PedidoOracao,
  type Resposta,
} from '../data/igreja'
import { useArmazem } from './armazem'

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
  }
}

type Ajuste = { membro?: string; resposta?: Resposta }

export function useEscalas() {
  const [ajustes, setAjustes] = useArmazem<Record<string, Ajuste>>('escalas', {})
  const escalas: Escala[] = escalasIniciais.map((e) => ({
    ...e,
    funcoes: e.funcoes.map((f, i) => ({ ...f, ...ajustes[`${e.id}:${i}`] })),
  }))
  const ajustar = (escalaId: string, indice: number, ajuste: Ajuste) =>
    setAjustes((atual) => {
      const chave = `${escalaId}:${indice}`
      return { ...atual, [chave]: { ...atual[chave], ...ajuste } }
    })
  return { escalas, ajustar }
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
    ...eventosFixos.filter((e) => !(e.id in editados)),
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
  const ministerios = ministeriosIniciais.map((m) => editados[m.id] ?? m)
  return {
    ministerios,
    porId: (id: string | undefined) => ministerios.find((m) => m.id === id),
    salvar: (m: Ministerio) => setEditados((mapa) => ({ ...mapa, [m.id]: m })),
  }
}

export function usePedidos() {
  const [pedidos, setPedidos] = useArmazem<PedidoOracao[]>('pedidos', pedidosIniciais)
  const [orando, setOrando] = useArmazem<string[]>('orando', [])
  return {
    pedidos: pedidos.map((p) => ({ ...p, orando: p.orando + (orando.includes(p.id) ? 1 : 0), euOro: orando.includes(p.id) })),
    alternarOracao: (id: string) =>
      setOrando((lista) => (lista.includes(id) ? lista.filter((i) => i !== id) : [...lista, id])),
    enviar: (nome: string, pedido: string) =>
      setPedidos((lista) => [{ id: `p-${Date.now()}`, nome, pedido, diasAtras: 0, orando: 0 }, ...lista]),
  }
}

export function useAvisos() {
  const [lidos, setLidos] = useArmazem<string[]>('avisos-lidos', [])
  return {
    avisos: avisosIniciais.map((a) => ({ ...a, lido: lidos.includes(a.id) })),
    naoLidos: avisosIniciais.filter((a) => !lidos.includes(a.id)).length,
    marcarLido: (id: string) => setLidos((lista) => (lista.includes(id) ? lista : [...lista, id])),
    marcarTodos: () => setLidos(avisosIniciais.map((a) => a.id)),
  }
}

export type Visita = { nome: string; culto: string; pessoas: number }
export const useVisitas = () => useArmazem<Visita[]>('visitas', [])[0]
