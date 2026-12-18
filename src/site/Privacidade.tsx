import { Baby, ChatCircleText, Cookie, HandHeart, IdentificationCard, Key, MapPin, UsersThree } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { useIgreja } from '../lib/cadastroIgreja'
import { emServidor } from '../lib/servidor'
import { comPincel } from './arte'
import { PaginaDoSite } from './paginas'

/*
  Política de privacidade montada com os dados de Painel > Igreja (nome, CNPJ, endereço, e-mail e
  quem responde pelos dados). O texto descreve o que o sistema guarda de fato; se uma função nova
  passar a guardar outro dado pessoal, ela precisa entrar aqui também. É um ponto de partida:
  cada igreja deve revisar com quem cuida da parte jurídica antes de receber dados reais.
*/

/** data em que este texto foi revisado pela última vez */
const ATUALIZADA = '18 de dezembro de 2026'

const DADOS: { icone: typeof HandHeart; titulo: string; quais: string; paraQue: string }[] = [
  {
    icone: HandHeart,
    titulo: 'Planejar a visita',
    quais: 'Nome, WhatsApp se você quiser deixar, como conheceu a igreja, o idioma se não for o português, quantas pessoas vêm, a idade das crianças e o culto escolhido.',
    paraQue: 'Receber você na porta, deixar a sala das crianças pronta e, se deixou o número, falar com você.',
  },
  {
    icone: UsersThree,
    titulo: 'Conhecer uma célula',
    quais: 'Nome e WhatsApp.',
    paraQue: 'A liderança daquela célula entrar em contato e combinar o primeiro encontro.',
  },
  {
    icone: ChatCircleText,
    titulo: 'Pedido de oração e formulários',
    quais: 'O que você escrever. No pedido de oração, o nome é opcional.',
    paraQue: 'A equipe orar por você ou responder ao que foi pedido. Nada disso é publicado no site.',
  },
  {
    icone: IdentificationCard,
    titulo: 'Cadastro de membros',
    quais: 'Nome, foto, telefone, e-mail, endereço, dia e mês do aniversário, célula, ministérios e batismo. Quem cadastra é a secretaria.',
    paraQue: 'Cuidar de cada pessoa, montar escalas e células. Os outros membros veem só nome, foto, aniversário, célula e ministérios; telefone, e-mail e endereço ficam com você e com a liderança. A foto só aparece para quem entrou com e-mail e senha.',
  },
  {
    icone: Baby,
    titulo: 'Crianças',
    quais: 'Nome, data de nascimento, responsáveis, quem pode buscar, alergias e a hora de entrada e saída de cada culto.',
    paraQue: 'A segurança da criança: ela só sai com quem a família autorizou.',
  },
  {
    icone: Key,
    titulo: 'Conta de acesso',
    quais: 'E-mail, nome e a senha, guardada cifrada (nem a equipe consegue ler).',
    paraQue: 'Entrar no portal do membro ou no painel. Escalas, inscrições e avisos lidos ficam ligados à conta para organizar a igreja.',
  },
]

function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="max-w-[68ch]">
      <h2 className="text-2xl font-extrabold tracking-[-0.02em] md:text-3xl">{titulo}</h2>
      <div className="mt-4 space-y-4 text-base leading-relaxed text-suave [&_strong]:font-semibold [&_strong]:text-tinta">{children}</div>
    </section>
  )
}

export function Privacidade() {
  const igreja = useIgreja()
  const contato = igreja.email ? (
    <a href={`mailto:${igreja.email}`} className="elo text-tinta">
      {igreja.email}
    </a>
  ) : (
    'a secretaria da igreja'
  )

  return (
    <PaginaDoSite voltar="/igreja" rotuloVoltar="Início do site">
      <header className="max-w-[68ch]">
        <h1 className="text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.02] font-extrabold tracking-[-0.03em]">{comPincel('Privacidade e seus dados')}</h1>
        <p className="mt-5 text-lg leading-relaxed text-suave">
          O que a {igreja.nome} guarda sobre você, para quê, quem vê e como pedir para corrigir ou apagar. Segue a Lei Geral de Proteção de Dados (Lei 13.709/2018).
        </p>
        <p className="mt-3 text-sm text-suave">Última atualização: {ATUALIZADA}.</p>
      </header>

      {!emServidor && (
        <p className="mt-8 max-w-[68ch] rounded-cartao border-l-4 border-marca bg-superficie-2 p-5 leading-relaxed">
          Esta é a igreja de demonstração. O que você preencher aqui fica só neste navegador e some quando você limpar a demonstração. Numa igreja de verdade, vale o texto abaixo.
        </p>
      )}

      <div className="mt-14 space-y-16 md:mt-20">
        <Bloco titulo="Quem cuida dos seus dados">
          <p>
            <strong>{igreja.nome}</strong>
            {igreja.cnpj ? `, CNPJ ${igreja.cnpj}` : ''}, {igreja.endereco}
            {igreja.bairro ? `, ${igreja.bairro}` : ''}. A igreja decide como os dados são usados e responde por eles (é a controladora, na linguagem da lei).
          </p>
          <p>
            Quem responde pelos dados pessoais{igreja.encarregado ? <> é <strong>{igreja.encarregado}</strong>, pelo e-mail </> : <> é a secretaria, pelo e-mail </>}
            {contato}.
          </p>
        </Bloco>

        <section>
          <h2 className="max-w-[68ch] text-2xl font-extrabold tracking-[-0.02em] md:text-3xl">O que guardamos e para quê</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {DADOS.map((d) => (
              <li key={d.titulo} className="rounded-cartao bg-superficie-2 p-6">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-campo bg-marca text-sobre-marca">
                    <d.icone size={22} weight="bold" aria-hidden="true" />
                  </span>
                  <h3 className="text-lg font-bold">{d.titulo}</h3>
                </div>
                <p className="mt-4 text-sm font-semibold">O que fica guardado</p>
                <p className="mt-1 leading-relaxed text-suave">{d.quais}</p>
                <p className="mt-3 text-sm font-semibold">Para quê</p>
                <p className="mt-1 leading-relaxed text-suave">{d.paraQue}</p>
              </li>
            ))}
          </ul>
        </section>

        <Bloco titulo="Fé e saúde são dados sensíveis">
          <p>
            Participar de uma igreja mostra a sua fé, e um pedido de oração pode falar da sua saúde. A lei chama isso de dado sensível (art. 5º, II) e pede um cuidado maior. Por isso a
            igreja só usa esses dados com o seu consentimento (art. 11, I), que você dá ao enviar o formulário ou ao se cadastrar, e só para as finalidades desta página. Você pode retirar o
            consentimento quando quiser, pelo e-mail acima.
          </p>
          <p>Pedidos de oração marcados como pastorais ficam só com o pastor; a secretaria não os vê.</p>
        </Bloco>

        <Bloco titulo="O que não fazemos">
          <p>
            Não vendemos nem emprestamos seus dados, não usamos para propaganda e não há programas de estatística ou rastreamento no site. Os pedidos de contribuição por Pix não guardam
            quem doou: o código é gerado na sua tela e o pagamento acontece no seu banco.
          </p>
        </Bloco>

        <Bloco titulo="Localização, mapa e vídeo">
          <p>
            <MapPin size={18} weight="fill" className="mr-1 inline text-marca" aria-hidden="true" />
            Ao procurar a célula mais perto, a sua localização é usada só na página, para ordenar a lista. Ela não é enviada à igreja nem guardada. O mapa, porém, é carregado do
            OpenStreetMap, que recebe o endereço de internet do seu aparelho e a região mostrada, como acontece em qualquer mapa na internet.
          </p>
          <p>
            Os cultos ao vivo vêm do YouTube, no modo de privacidade aprimorada. O vídeo só é carregado quando você aperta para assistir; a partir daí valem também as regras do YouTube.
          </p>
        </Bloco>

        <Bloco titulo="Cookies">
          <p>
            <Cookie size={18} weight="fill" className="mr-1 inline text-marca" aria-hidden="true" />
            Há um único cookie, e só para quem entra com e-mail e senha: ele mantém você conectado por até 30 dias e some ao sair. O site guarda também no seu navegador o tema claro ou
            escuro e textos que você ainda não terminou de preencher, para não se perderem. Esses rascunhos são apagados ao sair da conta ou depois de 7 dias.
          </p>
        </Bloco>

        <Bloco titulo="Com quem os dados são compartilhados">
          <p>
            Só com quem ajuda o sistema a funcionar: o serviço de hospedagem onde ele roda e, se a igreja contratar, quem faz a manutenção técnica, que acessa apenas o necessário. Os
            dados podem ser entregues a autoridades quando a lei obrigar.
          </p>
        </Bloco>

        <Bloco titulo="Por quanto tempo">
          <p>
            Enquanto você participa da igreja ou até pedir para apagar. Quem visitou e não quer mais contato pode pedir, e a ficha é apagada. Quando um acesso é removido, o que só ele guardava (inscrições, avisos lidos, agenda pessoal) é apagado junto. As cópias de segurança, quando existem, são substituídas pelas
            mais novas com o tempo.
          </p>
        </Bloco>

        <Bloco titulo="Seus direitos">
          <p>A qualquer momento, sem custo, você pode pedir para:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>saber se a igreja tem dados seus e ver quais são;</li>
            <li>corrigir o que estiver errado ou desatualizado;</li>
            <li>apagar seus dados, ou parte deles;</li>
            <li>receber uma cópia para levar a outro lugar;</li>
            <li>saber com quem os dados foram compartilhados;</li>
            <li>retirar o consentimento.</li>
          </ul>
          <p>
            Escreva para {contato}. A resposta vem em até 15 dias. Se achar que não foi atendido, você pode reclamar à Autoridade Nacional de Proteção de Dados (ANPD), em{' '}
            <a href="https://www.gov.br/anpd" target="_blank" rel="noreferrer" className="elo text-tinta">
              gov.br/anpd
            </a>
            .
          </p>
        </Bloco>

        <Bloco titulo="Segurança">
          <p>
            O site usa conexão cifrada, as senhas são guardadas de forma que ninguém consegue lê-las, cada pessoa vê só o que precisa para servir e há limite de tentativas para
            impedir abusos. Se acontecer um incidente que coloque seus dados em risco, a igreja avisa você e a ANPD.
          </p>
        </Bloco>

        <Bloco titulo="Mudanças nesta página">
          <p>Quando algo mudar, a data no topo muda junto. Mudanças importantes são avisadas no site.</p>
        </Bloco>
      </div>
    </PaginaDoSite>
  )
}
