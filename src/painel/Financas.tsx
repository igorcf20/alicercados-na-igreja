import { Eye, EyeSlash } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Segmentado } from '../componentes/ui'
import { useToque } from '../componentes/Toque'
import { categoriasEntrada, categoriasSaida, financas, lancamentos } from '../data/igreja'
import { useArmazem } from '../lib/armazem'
import { formatar, somarDias } from '../lib/datas'
import { porcento, reais } from '../lib/dinheiro'
import { soma } from '../lib/igreja'
import { GraficoMeses } from './GraficoMeses'
import { emServidor } from '../lib/servidor'
import { OfertaPix } from './OfertaPix'

function Quebra({ titulo, nomes, valores, cor }: { titulo: string; nomes: readonly string[]; valores: number[]; cor: string }) {
  const total = soma(valores)
  const maior = Math.max(...valores)
  return (
    <section>
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-lg font-semibold">{titulo}</h2>
        <p className="num font-semibold">{reais(total)}</p>
      </div>
      <ul className="mt-4 grid gap-4">
        {nomes.map((nome, i) => (
          <li key={nome}>
            <div className="flex items-baseline justify-between gap-4 text-base">
              <span>{nome}</span>
              <span className="num text-suave">
                {reais(valores[i])} · {porcento(valores[i], total)}%
              </span>
            </div>
            <div className={`mt-1.5 h-2 rounded-full ${cor}`} style={{ width: `${Math.max(valores[i] ? 2 : 0, (valores[i] / maior) * 100)}%` }} />
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Financas() {
  // com dados reais, nada de números de exemplo: por enquanto a tela só configura o Pix
  return emServidor ? (
    <div className="grid gap-8">
      <header>
        <h1 className="text-3xl font-semibold">Finanças</h1>
        <p className="text-suave">Os lançamentos ainda não são guardados no servidor. Aqui você define o Pix que aparece no site.</p>
      </header>
      <OfertaPix />
    </div>
  ) : (
    <FinancasDeExemplo />
  )
}

function FinancasDeExemplo() {
  const [mesesAtras, setMesesAtras] = useState('0')
  const [publico, setPublico] = useArmazem('contas-publicas', true)
  const avisar = useToque()
  const mes = financas.find((m) => String(m.mesesAtras) === mesesAtras)!
  const data = (atras: number) => {
    const d = new Date()
    d.setDate(1)
    d.setMonth(d.getMonth() - atras)
    return d
  }
  const entradas = soma(mes.entradas)
  const saidas = soma(mes.saidas)
  const saldo = entradas - saidas

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold md:text-4xl">Finanças</h1>
          <p className="mt-1 max-w-xl text-suave">
            O que entrou, para onde foi e o que a igreja publica na{' '}
            <Link to="/igreja#contas" className="font-medium text-primaria underline decoration-linha underline-offset-4">
              prestação de contas
            </Link>
            .
          </p>
        </div>
        <button
          type="button"
          aria-pressed={publico}
          className={`botao ${publico ? 'bg-ok-fundo text-ok' : 'botao-contorno'}`}
          onClick={() => {
            setPublico(!publico)
            avisar(publico ? 'Prestação de contas oculta no site' : 'Prestação de contas visível no site', () => setPublico(publico))
          }}
        >
          {publico ? <Eye size={18} /> : <EyeSlash size={18} />}
          {publico ? 'Publicada no site' : 'Oculta no site'}
        </button>
      </header>

      <Segmentado
        rotulo="Mês"
        valor={mesesAtras}
        aoMudar={setMesesAtras}
        opcoes={[...financas].reverse().map((m) => ({
          valor: String(m.mesesAtras),
          rotulo: m.mesesAtras === 0 ? 'Este mês' : formatar.mesCurto(data(m.mesesAtras)),
        }))}
      />

      <dl className="grid gap-y-6 border-y border-linha py-8 sm:grid-cols-3">
        {(
          [
            ['Entradas', entradas, ''],
            ['Saídas', saidas, ''],
            [mes.mesesAtras === 0 ? 'Saldo até hoje' : 'Saldo do mês', saldo, saldo < 0 ? 'text-erro' : 'text-ok'],
          ] as const
        ).map(([rotulo, valor, cor], i) => (
          <div key={rotulo} className={i > 0 ? 'sm:border-l sm:border-linha sm:pl-8' : ''}>
            <dt className="text-sm text-suave">{rotulo}</dt>
            <dd className={`num mt-2 text-3xl font-semibold tracking-tight md:text-4xl ${cor}`}>{reais(valor)}</dd>
          </div>
        ))}
      </dl>

      <div className="grid gap-12 lg:grid-cols-2">
        <Quebra titulo="De onde veio" nomes={categoriasEntrada} valores={mes.entradas} cor="bg-primaria" />
        <Quebra titulo="Para onde foi" nomes={categoriasSaida} valores={mes.saidas} cor="bg-acento-claro" />
      </div>

      <OfertaPix />

      <section>
        <h2 className="text-lg font-semibold">Seis meses lado a lado</h2>
        <GraficoMeses className="mt-6" destaque={mes.mesesAtras} />
      </section>

      <section>
        <h2 className="text-lg font-semibold">Últimos lançamentos</h2>
        <div className="cartao relative mt-4 overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-base">
            <thead className="text-sm text-suave">
              <tr className="border-b border-linha">
                <th className="px-6 py-3 font-medium">Data</th>
                <th className="px-3 py-3 font-medium">Descrição</th>
                <th className="px-3 py-3 font-medium">Categoria</th>
                <th className="px-6 py-3 text-right font-medium">Valor</th>
              </tr>
            </thead>
            <tbody>
              {lancamentos.map((l) => (
                <tr key={l.id} className="not-last:border-b not-last:border-linha">
                  <td className="num px-6 py-3 text-suave">{formatar.dataCurta(somarDias(new Date(), -l.diasAtras))}</td>
                  <td className="px-3 py-3 font-medium">{l.descricao}</td>
                  <td className="px-3 py-3 text-suave">{l.categoria}</td>
                  <td className={`num px-6 py-3 text-right font-medium ${l.valor < 0 ? '' : 'text-ok'}`}>
                    {l.valor < 0 ? '- ' : '+ '}
                    {reais(Math.abs(l.valor))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
