import { GRUPOS, type Aviso, type GrupoId, type Membro } from '../data/igreja'

/*
  Para quem vai cada aviso. Sem público marcado, o aviso vai para toda a igreja.
  Os grupos de acesso (membros, líderes, voluntários) e os pequenos grupos somam:
  basta a pessoa estar em um deles para receber.
*/

export type Publico = { acesso: GrupoId[]; pequenos: string[] }

export const paraTodos = (p?: Publico) => !p || (p.acesso.length === 0 && p.pequenos.length === 0)

export function recebe(m: Membro, p: Publico | undefined, gruposDe: (m: Membro) => GrupoId[]) {
  if (paraTodos(p)) return true
  return p!.acesso.some((g) => gruposDe(m).includes(g)) || p!.pequenos.includes(m.grupo)
}

export function descreverPublico(p?: Publico) {
  if (paraTodos(p)) return 'Toda a igreja'
  const nomes = [...p!.acesso.map((g) => GRUPOS.find((x) => x.id === g)?.nome ?? g), ...p!.pequenos.map((n) => `grupo ${n}`)]
  return nomes.length <= 2 ? nomes.join(' e ') : `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}`
}

export const diasDesde = (a: Aviso, agora = Date.now()) => (a.em ? Math.max(0, Math.floor((agora - new Date(a.em).getTime()) / 86_400_000)) : a.diasAtras)
