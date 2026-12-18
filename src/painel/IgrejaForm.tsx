import { Plus, Trash } from '@phosphor-icons/react'
import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CampoDeImagem, CampoDeLogotipo } from '../componentes/imagens'
import { useToque } from '../componentes/Toque'
import { Campo } from '../componentes/ui'
import { horaDoCampo, horaParaCampo, useIgreja, type DadosDaIgreja } from '../lib/cadastroIgreja'
import { useRascunho } from '../lib/rascunho'
import { PaginaDeCadastro, Secao } from './cadastro'

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

const FOTOS = [
  ['fotoAbertura', 'Foto de abertura do site', '16/9'],
  ['fotoAoVivo', 'Foto da transmissão ao vivo', '16/10'],
  ['fotoVisita', 'Foto do convite para visitar', '4/5'],
  ['fotoDevocional', 'Foto do devocional no portal do membro', '3/2'],
] as const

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
    const digitosCnpj = (f.cnpj ?? '').replace(/\D/g, '')
    if (digitosCnpj && digitosCnpj.length !== 14) achados.cnpj = 'O CNPJ tem 14 números. Confira.'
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
      cnpj: (f.cnpj ?? '').trim(),
      encarregado: (f.encarregado ?? '').trim(),
      logo: f.logo ?? '',
      fotoAbertura: f.fotoAbertura || atual.fotoAbertura,
      fotoAoVivo: f.fotoAoVivo || atual.fotoAoVivo,
      fotoVisita: f.fotoVisita || atual.fotoVisita,
      fotoDevocional: f.fotoDevocional || atual.fotoDevocional,
      cultos: f.cultos.map((c) => ({ ...c, nome: c.nome.trim() })),
    })
    rascunho.descartar()
    avisar('Dados da igreja salvos')
    navegar('/painel')
  }

  const texto = (chave: 'nome' | 'lema' | 'endereco' | 'bairro' | 'email' | 'cnpj' | 'encarregado', rotulo: string) => (
    <Campo rotulo={rotulo} id={`${id}-${chave}`} erro={erros[chave]}>
      <input id={`${id}-${chave}`} type={chave === 'email' ? 'email' : 'text'} value={f[chave] ?? ''} onChange={(e) => rascunho.mudar({ [chave]: e.target.value })} className="campo" aria-invalid={!!erros[chave]} />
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

      <Secao titulo="Imagens" nota="Use fotos da própria igreja, com autorização de quem aparece.">
        <CampoDeLogotipo valor={f.logo ?? ''} aoMudar={(logo) => rascunho.mudar({ logo })} />
        {FOTOS.map(([chave, rotulo, proporcao]) => (
          <CampoDeImagem key={chave} rotulo={rotulo} proporcao={proporcao} valor={f[chave] || atual[chave]} aoMudar={(ref) => rascunho.mudar({ [chave]: ref })} />
        ))}
      </Secao>

      <Secao titulo="Onde e como falar" nota="O endereço vai para o mapa, o roteiro da visita e a agenda do celular.">
        {texto('endereco', 'Rua e número')}
        {texto('bairro', 'Bairro e cidade')}
        {texto('email', 'E-mail de contato')}
      </Secao>

      <Secao titulo="Privacidade" nota="Aparecem na página Privacidade e seus dados, no rodapé do site. O e-mail de contato acima recebe os pedidos sobre dados pessoais. Antes de receber dados reais, leia a página com quem cuida da parte jurídica da igreja.">
        {texto('cnpj', 'CNPJ da igreja')}
        {texto('encarregado', 'Quem responde pelos dados pessoais')}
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
