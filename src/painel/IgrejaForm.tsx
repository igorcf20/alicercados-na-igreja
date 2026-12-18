import { Plus, Trash } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToque } from '../componentes/Toque'
import { Campo } from '../componentes/ui'
import { horaDoCampo, horaParaCampo, useIgreja, type DadosDaIgreja } from '../lib/cadastroIgreja'
import { useRascunho } from '../lib/rascunho'
import { PaginaDeCadastro, Secao } from './cadastro'

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

export function IgrejaForm() {
  const { salvarIgreja, ...atual } = useIgreja()
  const rascunho = useRascunho<DadosDaIgreja>('igreja', atual)
  const [erros, setErros] = useState<Record<string, string>>({})
  const navegar = useNavigate()
  const avisar = useToque()
  const id = useId()
  const f = rascunho.valor

  const mudarCulto = (i: number, parte: Partial<DadosDaIgreja['cultos'][number]>) => rascunho.mudar({ cultos: f.cultos.map((c, j) => (j === i ? { ...c, ...parte } : c)) })

  const enviar = () => {
    const achados: Record<string, string> = {}
    if (f.nome.trim().length < 3) achados.nome = 'Escreva o nome da igreja.'
    if (!f.endereco.trim()) achados.endereco = 'Escreva a rua e o número, para o mapa funcionar.'
    if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) achados.email = 'Confira o e-mail: falta o @ ou o final.'
    if (!f.cultos.length) achados.cultos = 'Cadastre pelo menos um culto.'
    else if (f.cultos.some((c) => !c.nome.trim() || !c.hora)) achados.cultos = 'Cada culto precisa de nome e horário.'
    setErros(achados)
    if (Object.keys(achados).length) return
    salvarIgreja({
      nome: f.nome.trim(),
      lema: f.lema.trim(),
      apresentacao: f.apresentacao.trim(),
      endereco: f.endereco.trim(),
      bairro: f.bairro.trim(),
      email: f.email.trim(),
      cultos: f.cultos.map((c) => ({ ...c, nome: c.nome.trim() })),
    })
    rascunho.descartar()
    avisar('Dados da igreja salvos')
    navegar('/painel')
  }

  const texto = (chave: 'nome' | 'lema' | 'endereco' | 'bairro' | 'email', rotulo: string) => (
    <Campo rotulo={rotulo} id={`${id}-${chave}`} erro={erros[chave]}>
      <input id={`${id}-${chave}`} type={chave === 'email' ? 'email' : 'text'} value={f[chave]} onChange={(e) => rascunho.mudar({ [chave]: e.target.value })} className="campo" aria-invalid={!!erros[chave]} />
    </Campo>
  )

  return (
    <PaginaDeCadastro
      voltar="/painel"
      rotuloVoltar="Visão geral"
      titulo="Dados da igreja"
      guardadoEm={rascunho.guardadoEm}
      aoDescartar={() => {
        rascunho.descartar()
        setErros({})
      }}
      aoSalvar={enviar}
      rotuloSalvar="Salvar dados"
      erros={Object.values(erros)}
    >
      <Secao titulo="Identidade" nota="Aparece no topo do site, no portal do membro e nos convites.">
        {texto('nome', 'Nome da igreja')}
        {texto('lema', 'Frase de abertura do site')}
        <Campo rotulo="Apresentação em uma ou duas linhas" id={`${id}-apresentacao`}>
          <textarea id={`${id}-apresentacao`} rows={3} value={f.apresentacao} onChange={(e) => rascunho.mudar({ apresentacao: e.target.value })} className="campo resize-y py-3 leading-relaxed" />
        </Campo>
      </Secao>

      <Secao titulo="Onde e como falar" nota="O endereço vai para o mapa, o roteiro da visita e a agenda do celular.">
        {texto('endereco', 'Rua e número')}
        {texto('bairro', 'Bairro e cidade')}
        {texto('email', 'E-mail de contato')}
      </Secao>

      <Secao titulo="Cultos" nota="Na ordem em que aparecem no site.">
        {f.cultos.map((c, i) => (
          <fieldset key={i} className="grid gap-3 rounded-campo border border-linha p-4 sm:grid-cols-[minmax(0,1fr)_9rem_8rem_auto] sm:items-end">
            <legend className="sr-only">Culto {i + 1}</legend>
            <Campo rotulo="Nome do culto" id={`${id}-c${i}-nome`}>
              <input id={`${id}-c${i}-nome`} value={c.nome} onChange={(e) => mudarCulto(i, { nome: e.target.value })} className="campo" />
            </Campo>
            <Campo rotulo="Dia" id={`${id}-c${i}-dia`}>
              <select id={`${id}-c${i}-dia`} value={c.dia} onChange={(e) => mudarCulto(i, { dia: e.target.value })} className="campo">
                {DIAS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </Campo>
            <Campo rotulo="Horário" id={`${id}-c${i}-hora`}>
              <input id={`${id}-c${i}-hora`} type="time" value={horaParaCampo(c.hora)} onChange={(e) => mudarCulto(i, { hora: e.target.value ? horaDoCampo(e.target.value) : '' })} className="campo num" />
            </Campo>
            <button type="button" className="botao botao-quieto text-erro" aria-label={`Tirar ${c.nome || `culto ${i + 1}`}`} onClick={() => rascunho.mudar({ cultos: f.cultos.filter((_, j) => j !== i) })}>
              <Trash size={18} />
            </button>
          </fieldset>
        ))}
        <button type="button" className="botao botao-contorno justify-self-start" onClick={() => rascunho.mudar({ cultos: [...f.cultos, { nome: '', dia: 'Domingo', hora: '10h' }] })}>
          <Plus size={18} /> Acrescentar culto
        </button>
      </Secao>
    </PaginaDeCadastro>
  )
}
