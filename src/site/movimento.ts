import { gsap, ScrollTrigger } from '../lib/animar'
import { reais } from '../lib/dinheiro'

/*
  Movimento do site público. Cada efeito conta alguma coisa: o título chega, a foto se revela,
  o número é somado, o menu mostra onde a pessoa está.
*/

const um = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)
const todos = <T extends Element = HTMLElement>(s: string) => gsap.utils.toArray<T>(s)

/** Indica no menu a seção que está na tela. Vale mesmo para quem pediu menos movimento. */
export function marcarSecao(ids: string[]) {
  ids.forEach((id) => {
    const secao = document.getElementById(id)
    if (!secao) return
    ScrollTrigger.create({
      trigger: secao,
      start: 'top 45%',
      end: 'bottom 45%',
      onToggle: (s) => todos(`[data-menu="${id}"]`).forEach((a) => (s.isActive ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'))),
    })
  })
}

export function movimentoDoSite() {
  // linha de leitura sob o cabeçalho
  gsap.fromTo('[data-leitura]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } })

  // títulos: a linha sobe de dentro de um recorte
  todos('[data-titulo]').forEach((t) => {
    gsap.fromTo(
      t,
      { clipPath: 'inset(0 0 100% 0)', y: 40 },
      { clipPath: 'inset(0 0 -20% 0)', y: 0, duration: 1.1, ease: 'saida', clearProps: 'clipPath,transform', scrollTrigger: { trigger: t, start: 'top 88%', once: true } },
    )
  })

  // fotos: a cortina abre de baixo para cima enquanto a imagem assenta
  todos('[data-cortina]').forEach((c) => {
    const linha = gsap.timeline({ defaults: { duration: 1.3, ease: 'saida' }, scrollTrigger: { trigger: c, start: 'top 85%', once: true } })
    linha
      .fromTo(c, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', clearProps: 'clipPath' })
      .fromTo(c.firstElementChild, { scale: 1.25 }, { scale: 1, duration: 1.8, clearProps: 'transform' }, 0)
  })

  // o fio acima dos horários é traçado quando eles aparecem
  gsap.fromTo('[data-fio]', { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'saida', scrollTrigger: { trigger: '[data-fio]', start: 'top 95%', once: true } })

  // entradas e saídas do mês somadas diante de quem lê; só o texto do nó muda, o React segue dono dele
  const contas = todos('[data-conta]')
  contas.forEach((el) => {
    const no = el.firstChild
    if (!no) return
    // o total vem do atributo (em centavos), não do texto, que pode estar no meio de uma contagem
    const total = Number(el.dataset.conta)
    const alvo = { v: 0 }
    gsap.to(alvo, {
      v: total,
      duration: 1.6,
      ease: 'saida',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      onStart: () => void (no.nodeValue = reais(0)),
      onUpdate: () => void (no.nodeValue = reais(Math.round(alvo.v))),
      onComplete: () => void (no.nodeValue = reais(total)),
    })
  })
  return () => contas.forEach((el) => el.firstChild && (el.firstChild.nodeValue = reais(Number(el.dataset.conta))))
}

/** Computador: o passeio horizontal pelos ministérios, com profundidade nas fotos e uma barra do caminho. */
export function passeioDosMinisterios() {
  const trilho = um('[data-trilho]')
  const palco = um('[data-palco]')
  if (!trilho || !palco) return
  const distancia = () => Math.max(0, trilho.scrollWidth - palco.clientWidth)
  const passeio = gsap.to(trilho, {
    x: () => -distancia(),
    ease: 'none',
    scrollTrigger: { trigger: palco, start: 'top top', end: () => `+=${distancia()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
  })
  gsap.fromTo('[data-progresso]', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: palco, start: 'top top', end: () => `+=${distancia()}`, scrub: 0.6 } })
  // cada foto desliza um pouco mais devagar que o quadro dela
  todos('[data-deriva]').forEach((foto) => {
    gsap.fromTo(
      foto,
      { xPercent: -7, scale: 1.16 },
      { xPercent: 7, scale: 1.16, ease: 'none', scrollTrigger: { trigger: foto.parentElement, containerAnimation: passeio, start: 'left right', end: 'right left', scrub: true } },
    )
  })
}
