import { useCallback, useEffect, useMemo, useState } from 'react'
import { musicas as musicasIniciais, type Musica } from '../data/igreja'
import { useArmazem } from '../lib/armazem'
import { buscarPassagem, formatarReferencia, lerReferencia } from '../lib/biblia'
import { slidesDaMusica } from '../lib/letras'
import { publicar, useCanal, type Sinal, type Slide } from './sinal'

/*
  O que a central e o controle do celular têm em comum: o roteiro, os slides do item aberto
  e os comandos do telão. Os dois publicam no mesmo sinal e seguem um ao outro.
*/

export type Item = { id: string; tipo: 'musica'; musica: string } | { id: string; tipo: 'passagem'; referencia: string }
export type SlideComRotulo = { rotulo: string; slide: Slide }

const ROTEIRO: Item[] = [
  { id: 'a', tipo: 'musica', musica: musicasIniciais[0].id },
  { id: 'b', tipo: 'musica', musica: musicasIniciais[1].id },
  { id: 'c', tipo: 'passagem', referencia: 'Mateus 7:24-25' },
  { id: 'd', tipo: 'musica', musica: musicasIniciais[2].id },
]

/** Slides de um item do roteiro. As passagens dependem do arquivo do livro, por isso o estado de carga. */
function useSlides(item: Item | undefined, biblioteca: Musica[]) {
  const [passagem, setPassagem] = useState<{ ref: string; slides: SlideComRotulo[] | null; erro: boolean }>({ ref: '', slides: null, erro: false })
  const musica = item?.tipo === 'musica' ? biblioteca.find((m) => m.id === item.musica) : undefined
  const referencia = item?.tipo === 'passagem' ? item.referencia : ''

  const valida = referencia ? lerReferencia(referencia) : null
  useEffect(() => {
    const p = referencia ? lerReferencia(referencia) : null
    if (!p) return
    let vivo = true
    buscarPassagem(p)
      .then((vs) => {
        if (!vivo) return
        setPassagem({
          ref: referencia,
          erro: false,
          slides: vs.map((v) => ({
            rotulo: `Versículo ${v.numero}`,
            slide: { linhas: [v.texto], rodape: `${formatarReferencia({ ...p, de: v.numero, ate: v.numero })} · Bíblia Livre`, serifa: true },
          })),
        })
      })
      .catch(() => vivo && setPassagem({ ref: referencia, slides: null, erro: true }))
    return () => {
      vivo = false
    }
  }, [referencia])

  const daMusica = useMemo(() => (musica ? slidesDaMusica(musica) : null), [musica])
  if (!item) return { slides: [] as SlideComRotulo[], erro: false }
  if (item.tipo === 'musica') return { slides: daMusica ?? [], erro: false }
  if (!valida) return { slides: null, erro: true }
  if (passagem.ref !== referencia) return { slides: null, erro: false }
  return { slides: passagem.slides, erro: passagem.erro }
}

export function useOperacao() {
  const [roteiro, setRoteiro] = useArmazem<Item[]>('culto-roteiro', ROTEIRO)
  const [biblioteca, setBiblioteca] = useArmazem<Musica[]>('musicas', musicasIniciais)
  const { sinal, conectado } = useCanal()
  const [local, setLocal] = useState(sinal)
  const [noAr, setNoAr] = useState(sinal.posicao ?? null)
  const [aberto, setAberto] = useState<string | undefined>(sinal.posicao?.item ?? roteiro[0]?.id)

  // outro aparelho trocou o telão: esta tela segue, abrindo o mesmo item
  const [visto, setVisto] = useState(sinal)
  if (sinal !== visto) {
    setVisto(sinal)
    setLocal(sinal)
    setNoAr(sinal.posicao ?? null)
    if (sinal.posicao && roteiro.some((i) => i.id === sinal.posicao!.item)) setAberto(sinal.posicao.item)
  }

  const nomeDoItem = useCallback((i: Item) => (i.tipo === 'musica' ? (biblioteca.find((m) => m.id === i.musica)?.titulo ?? 'Música apagada') : i.referencia), [biblioteca])
  const item = roteiro.find((i) => i.id === aberto)
  const { slides, erro } = useSlides(item, biblioteca)

  const enviar = useCallback((proximo: Sinal) => {
    setLocal(proximo)
    setNoAr(proximo.posicao ?? null)
    publicar(proximo)
  }, [])

  const mostrar = useCallback(
    (indice: number) => {
      if (!slides?.[indice] || !item) return
      enviar({ slide: slides[indice].slide, escuro: false, tela: null, seguinte: slides[indice + 1]?.slide ?? null, posicao: { item: item.id, indice } })
    },
    [slides, item, enviar],
  )
  const indiceAtual = noAr && noAr.item === aberto ? noAr.indice : -1
  const passo = useCallback((d: number) => mostrar(Math.max(0, Math.min((slides?.length ?? 1) - 1, indiceAtual + d))), [mostrar, slides, indiceAtual])
  const alternarEscuro = useCallback(() => enviar({ ...local, escuro: !local.escuro }), [enviar, local])
  // o logo guarda a posição: depois dele, "Próximo" continua de onde estava
  const mostrarLogo = useCallback(() => enviar({ slide: null, escuro: false, tela: { tipo: 'logo' }, seguinte: null, posicao: noAr }), [enviar, noAr])
  const limpar = useCallback(() => enviar({ slide: null, escuro: false, tela: null, seguinte: null, posicao: null }), [enviar])
  const mostrarMensagem = useCallback((texto: string) => enviar({ slide: { linhas: [texto] }, escuro: false, tela: null, seguinte: null, posicao: null }), [enviar])
  const iniciarContagem = useCallback(
    (minutos: number) => {
      const m = Math.min(120, Math.max(1, Math.round(minutos) || 5))
      enviar({ slide: null, escuro: false, tela: { tipo: 'contagem', ate: Date.now() + m * 60_000, texto: 'O culto começa em' }, seguinte: null, posicao: noAr })
    },
    [enviar, noAr],
  )

  const estado = local.escuro ? 'Tela escura' : local.tela?.tipo === 'logo' ? 'Logo no ar' : local.tela?.tipo === 'contagem' ? 'Contagem no ar' : local.slide ? 'Ao vivo' : 'Nada no ar'
  const slideNoAr = !local.escuro && !local.tela && !!local.slide

  return {
    roteiro,
    setRoteiro,
    biblioteca,
    setBiblioteca,
    aberto,
    setAberto,
    item,
    slides,
    erro,
    noAr,
    local,
    conectado,
    indiceAtual,
    slideNoAr,
    estado,
    nomeDoItem,
    mostrar,
    passo,
    alternarEscuro,
    mostrarLogo,
    limpar,
    mostrarMensagem,
    iniciarContagem,
  }
}
