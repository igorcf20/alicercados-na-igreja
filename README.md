<a href="https://www.kodemi.pt/"><img src="public/marca/kodemi.png" alt="KodeMI, soluções personalizadas em tecnologia" height="56"></a>

# Alicerçados na Igreja

Sistema gratuito para igrejas, feito pela [KodeMI](https://www.kodemi.pt/): site público, painel de gestão, portal do membro e central de culto, tudo ligado ao mesmo cadastro.

O evento criado no painel aparece no site, abre inscrição no portal e entra na escala. Ninguém digita a mesma coisa duas vezes.

![Site público da igreja de demonstração](public/prints/site.jpg)

**Veja funcionando:** [alicercados-igreja.62-129-141-82.sslip.io](https://alicercados-igreja.62-129-141-82.sslip.io). É a demonstração completa, com uma igreja fictícia. O que você altera fica só no seu navegador, e o endereço ainda é provisório.

> **Estado do projeto:** sem configuração nenhuma, roda como demonstração, inteira no navegador e com uma igreja fictícia. Com o [servidor incluído](#usar-com-servidor), ganha banco de dados, login e permissões. O servidor é novo e ainda não foi usado por uma igreja no dia a dia: veja [O que falta](#o-que-falta).

## Sumário

- [O que tem dentro](#o-que-tem-dentro)
- [Como rodar](#como-rodar)
- [Usar com servidor](#usar-com-servidor)
- [Como adaptar à sua igreja](#como-adaptar-à-sua-igreja)
- [Estrutura do código](#estrutura-do-código)
- [O que falta](#o-que-falta)
- [Quer isto pronto para a sua igreja?](#quer-isto-pronto-para-a-sua-igreja)
- [Créditos e licença](#créditos-e-licença)

## O que tem dentro

### 1. Site público

Endereço na demonstração: `/igreja`

- Visual próprio: faixas em carvão e marfim, amarelo como única cor de destaque, fotos com corte diagonal e fita, e uma só família de letra (Plus Jakarta Sans). Tema claro e escuro, e as animações respeitam quem pede menos movimento no aparelho.
- Abertura com a frase da igreja, foto da recepção, endereço e o botão para planejar a visita.
- Horários dos cultos e os próximos sete dias, dia a dia, com os eventos públicos.
- Banners de destaque, que a secretaria cria, ordena e pausa pelo painel.
- **Podemos orar por você?:** pedido de oração direto no site, sem login. O pedido chega à equipe e não é publicado; o nome é opcional. Na instalação própria, basta criar em Formulários um formulário público com "oração" no título.
- **Planeje sua visita:** em três passos curtos a pessoa escolhe o culto, diz quem vem (com a idade de cada criança, que já mostra a sala certa) e deixa o contato. Se a pessoa não fala português, diz o idioma, e a recepção é avisada para procurar alguém que fale com ela. No fim recebe um roteiro com o dia, o caminho no mapa, o arquivo para pôr na agenda do celular e um botão para mandar tudo a quem vem junto. O aviso chega ao painel.
- **Células perto de casa:** a pessoa usa a localização do celular ou escolhe o bairro, e as células aparecem da mais perto para a mais longe, com a distância e um mapa (OpenStreetMap). No mapa cada célula é um círculo no bairro, nunca a porta da casa; o endereço fica com a liderança. Filtro por público e por dia, e um pedido para conhecer que vira ficha de visitante, já com o líder como responsável. A localização é usada só na página: não é enviada nem guardada.
- Agenda com os próximos eventos. Só aparecem os eventos públicos.
- **Dízimos e ofertas por Pix:** QR Code e "copia e cola" com o valor escolhido. A tesouraria define a chave em Finanças; a demonstração usa uma chave que não existe.
- **Transmissão ao vivo:** a igreja cola em Site o endereço do canal ou de um vídeo do YouTube e o player aparece na página.
- Ministérios, cada um com página própria: capa, texto, liderança, horário e galeria.
- Prestação de contas resumida, com entradas, saídas e para onde foi cada parte.
- Página de cada evento com foto de capa, data, local, vagas e galeria de fotos.
- Formulários abertos ao público, como o pedido de visita pastoral, com link no rodapé.
- **Privacidade e seus dados** (`/igreja/privacidade`): o que a igreja guarda, para quê, quem vê e como pedir para corrigir ou apagar, conforme a LGPD. A página usa o nome, o CNPJ, o endereço, o e-mail e quem responde pelos dados, preenchidos em Painel > Igreja. É um ponto de partida: revise com quem cuida da parte jurídica da igreja antes de receber dados reais.

| Banners e horários | Agenda |
| --- | --- |
| ![Banner de destaque no site](public/prints/site-destaques.jpg) | ![Agenda pública](public/prints/site-agenda.jpg) |

| Célula mais perto, com mapa | Planeje sua visita |
| --- | --- |
| ![Células ordenadas pela distância, com o mapa dos bairros](public/prints/site-celulas.jpg) | ![Planejamento da visita em três partes](public/prints/site-visita.jpg) |

| Página de evento | Página de ministério |
| --- | --- |
| ![Página de um evento](public/prints/evento.jpg) | ![Página de um ministério](public/prints/ministerio.jpg) |

### 2. Painel de gestão

Endereço na demonstração: `/painel`

- **Novidades:** o que chegou pelo site e pelo portal e ainda pede resposta (visitas avisadas, pedidos de oração, pedidos de célula, respostas de formulários e quem não pode servir), com contador no menu.
- **Visão geral:** indicadores, o que pede cuidado com as pessoas (pedidos sem ninguém acompanhando, quem está faltando à célula, chamadas atrasadas), próximos sete dias, pendências de escala e visitas avisadas pelo site. Na porta, "Chegou" abre a ficha de visitante já preenchida (nome, telefone, crianças, quem convidou), e a lista "Quem mais tem convidado" mostra quem está trazendo gente.
- **Agenda:** calendário do mês, filtro por público e página de detalhe de cada evento.
- **Membros:** lista com busca, filtro por célula, calendário de aniversários com a lista ao lado e planilha; ficha de cada pessoa com célula e presença, escalas, crianças, pedidos de oração e contato com um toque.
- **Visitantes:** ficha completa de cada pessoa que visita, com família, interesses, presenças, histórico de contatos e próximo contato marcado, do primeiro culto até ser recebida como membro.
- **Escalas:** cada equipe (louvor, mídia, som, recepção, crianças...) tem as suas divisões e a sua escala em cada culto, com várias pessoas por divisão. A secretaria vê tudo junto, por culto, e sabe na hora quem precisa de substituto.
- **Células:** lista com foto, local, bairro, líder e colíder, dia e horário; página de cada célula com mapa, chamada, frequência e quem participa; pedidos para entrar que chegam do portal; o ponto do bairro é marcado com um clique no mapa. Avisa quem faltou a três reuniões seguidas.
- **Pedidos de oração:** a equipe pastoral assume cada pedido, anota ligações e visitas e marca quando a oração foi respondida.
- **Ministério infantil:** entrada das crianças com código da família, salas por idade, alergias à vista e saída só com o código.
- **Formulários:** a igreja monta as perguntas, publica no site ou no portal e vê as respostas, com resumo e planilha.
- **Avisos:** recados para a igreja toda ou só para alguns grupos, com a prévia de como chegam ao celular; página de cada aviso com quem já leu e lembrete para quem não leu.
- **Finanças:** entradas e saídas por mês, categorias e últimos lançamentos.
- **Site:** banners e páginas dos ministérios, com capa e galeria.

![Visão geral do painel](public/prints/painel.jpg)

| Oferta por Pix no site | Novidades no painel |
| --- | --- |
| ![Dízimos e ofertas com QR Code do Pix](public/prints/ofertar.jpg) | ![Lista de novidades esperando resposta](public/prints/novidades.jpg) |

#### Eventos só para alguns grupos

Cada evento pode ser aberto a todos ou reservado a grupos: membros, líderes ou voluntários. Um evento reservado fica fora do site público e só aparece no portal de quem faz parte de um dos grupos marcados. A reunião de líderes, por exemplo, não aparece para o visitante nem para o membro comum.

| Calendário com filtro por público | Cadastro: quem pode ver |
| --- | --- |
| ![Agenda do painel](public/prints/agenda.jpg) | ![Escolha dos grupos no cadastro do evento](public/prints/cadastro.jpg) |

#### Cadastros que guardam rascunho

Pessoas, eventos, banners e páginas de ministério são preenchidos em páginas próprias. O que é digitado fica guardado como rascunho a cada alteração. Se a pessoa fechar a aba ou sair da página, o rascunho está lá quando ela voltar, e a lista avisa que há um cadastro por terminar. Como um rascunho pode ter dados de pessoas, ele é apagado do navegador depois de 7 dias e ao sair da conta.

#### Capa, galeria e banners

Eventos e ministérios aceitam foto de capa e galeria. As fotos podem ser enviadas do aparelho ou escolhidas na biblioteca da igreja. As enviadas são reduzidas antes de guardar, para não pesar. No servidor, a foto da ficha de um membro só abre para quem entrou com e-mail e senha; fotos de eventos, ministérios e do site abrem para todos.

#### Membros

A lista mostra quantos são membros, congregados e visitantes, filtra por situação e por célula, busca por nome, célula ou ministério e baixa a planilha com o que estiver filtrado. No topo ficam os aniversários do mês, com o WhatsApp à mão para dar os parabéns. No celular, a lista vira cartões.

A ficha de cada pessoa reúne a célula e a presença nas últimas reuniões, as escalas da semana, os eventos reservados que ela vê, os pedidos de oração, as crianças de quem é responsável, os ministérios e as células que lidera. Ligar, WhatsApp e e-mail ficam no topo. Remover do cadastro pede confirmação e pode ser desfeito.

| Membros e aniversários do mês | Ficha do membro |
| --- | --- |
| ![Lista de membros com os aniversários do mês](public/prints/membros.jpg) | ![Ficha de um membro](public/prints/membro-ficha.jpg) |

![Gestão dos banners](public/prints/banners.jpg)

![Calendário de aniversários com a lista do mês ao lado](public/prints/aniversarios.jpg)

#### Escalas por equipe

Cada equipe tem a sua escala em cada culto, com líder, colíder e as próprias divisões. Na mídia, por exemplo: câmera principal, câmera 2, transmissão, projeção, vídeos, reels e fotografia. Na recepção: porta de entrada, acolhimento de visitantes, limpeza, decoração, café e estacionamento. Cada divisão aceita quantas pessoas precisar, e o líder escolhe primeiro entre quem serve na equipe.

A lista junta as escalas de todas as equipes por culto e mostra quais equipes ainda não montaram a delas. Quem é escalado recebe o convite no portal e confirma por lá; se avisou por telefone, a secretaria marca a resposta. Quem não pode aparece no topo como "precisa de substituto", e o painel avisa quando a mesma pessoa ficou em duas equipes no mesmo horário. Uma escala nova pode repetir quem serviu na última da equipe, e duplicar já traz a data da semana seguinte.

| Escalas da semana, por equipe | Escala da mídia, divisão por divisão |
| --- | --- |
| ![Escalas agrupadas por culto, com cada equipe e as respostas](public/prints/escalas.jpg) | ![Divisões da mídia com várias pessoas em cada uma](public/prints/escala.jpg) |

![Equipe da recepção com líder, divisões e quem serve](public/prints/equipe.jpg)

![Finanças](public/prints/financas.jpg)

#### Células e chamada

Cada célula tem foto de capa, líder e colíder, dia, horário, endereço, bairro, quem recebe a reunião e para quem ela é (famílias, jovens, casais...). Também diz se está recebendo gente nova. A lista do painel mostra os números gerais, busca por nome, bairro, líder ou público e filtra pelo dia da reunião. A página da célula abre o endereço no mapa, liga ou chama o líder no WhatsApp, mostra quem participa (com a presença de cada um) e permite pôr ou tirar alguém, com desfazer.

O líder faz a chamada pelo celular, no portal, durante a reunião: marca quem veio, soma visitantes e deixa uma observação. No painel, a liderança vê a presença média, as reuniões sem chamada e, em destaque, quem faltou a três reuniões seguidas ou mais, com o telefone à mão para uma ligação.

No portal, o membro vê todas as células e pede para participar de uma com um recado para o líder. O pedido chega ao painel; aceitar já muda a célula no cadastro da pessoa. Excluir uma célula pede confirmação, diz quantas pessoas ficarão sem célula e pode ser desfeito.

| Células, pedidos e quem está faltando | Página da célula |
| --- | --- |
| ![Lista de células com os pedidos para participar](public/prints/grupos.jpg) | ![Página de uma célula com mapa, líder e frequência](public/prints/grupo.jpg) |

![Chamada de uma célula no painel](public/prints/grupo-chamada.jpg)

#### Visitantes até virarem membros

Quem visita entra numa trilha de seis passos: primeira visita, contato feito, voltou à igreja, numa célula, classe de novos membros e membro. A secretaria vê todos num quadro por etapa ou numa lista, com busca por nome, bairro ou telefone, filtro por responsável e por como a pessoa conheceu a igreja, e baixa tudo numa planilha para o Excel. No topo ficam os números do mês (quantos visitaram, quantos voltaram, quantos viraram membros), quem precisa de alguém agora e os contatos marcados para os próximos dias.

A ficha de cada visitante reúne:

- **Contato:** telefone, WhatsApp e e-mail com um toque, melhor horário e se a pessoa autorizou a igreja a entrar em contato.
- **Próximo contato:** dia e o que fazer. Atrasou, vira alerta na lista.
- **Histórico:** ligações, mensagens, visitas em casa, conversas e anotações, com quem registrou. Registrar o primeiro contato já avança a etapa.
- **Presenças no culto:** cada vez que a pessoa veio, contando a primeira visita.
- **Família e interesses:** quem veio junto (cônjuge, filhos, amigos), bairro, idade, interesses como batismo ou célula, e pedido de oração.
- **Etapas:** avança com o botão do próximo passo; uma etapa marcada por engano pode ser desfeita pela trilha. Ao entrar numa célula, a pessoa passa a constar no cadastro e na chamada da célula; ao ser recebida como membro, o cadastro muda sozinho.

Quem marcou a visita pelo site aparece numa lista própria e, no domingo, um toque em "Chegou ao culto" já abre a ficha. Encerrar o acompanhamento guarda o motivo; excluir a ficha pede confirmação e pode ser desfeito na hora.

| Números, alertas e agenda de contatos | Quadro por etapa |
| --- | --- |
| ![Lista de visitantes com números e alertas](public/prints/visitantes.jpg) | ![Quadro de visitantes por etapa](public/prints/visitantes-quadro.jpg) |

![Ficha de um visitante com próximo contato, histórico e contato](public/prints/visitante.jpg)

#### Entrada segura das crianças

Na recepção, a equipe procura a família pelo nome da criança, do responsável ou pelos últimos quatro números do telefone, marca quem vai entrar e recebe um código de três caracteres. O código vai na etiqueta de cada criança e na do responsável. Cada criança vai para a sala da sua idade, e quem tem alergia aparece em destaque. Na saída, a criança só é entregue com o código certo. Se for preciso chamar o responsável durante o culto, o código (nunca o nome da criança) aparece numa faixa no telão, e o responsável também vê o chamado no portal.

| Código da família | Telão chamando um responsável |
| --- | --- |
| ![Entrada de uma criança com o código da família](public/prints/criancas.jpg) | ![Telão com a faixa do ministério infantil](public/prints/telao-criancas.jpg) |

#### Avisos por grupo

O aviso pode ir para a igreja toda ou só para quem está em certos grupos: membros, líderes, voluntários ou uma célula. Enquanto escreve, a secretaria vê quantas pessoas vão receber e como o aviso aparece no celular. No portal, cada pessoa vê só os avisos dela.

Cada aviso tem a sua página: quem recebe, quem já leu e quem ainda não leu, com um botão para lembrar quem falta. Dá para duplicar um aviso para reaproveitar o texto, editar e excluir, com desfazer.

| Novo aviso | Quem já leu |
| --- | --- |
| ![Novo aviso para os voluntários, com o alcance e a prévia](public/prints/aviso-novo.jpg) | ![Página de um aviso com quem já leu](public/prints/aviso.jpg) |

#### Pedidos de oração com acompanhamento

O membro escolhe se o pedido é para a igreja toda orar ou só para a equipe pastoral. No painel, cada pedido novo espera alguém assumir. Quem acompanha anota o que foi feito (ligação, visita, notícia) e, no fim, marca a oração como respondida, com um testemunho opcional que aparece no portal. As anotações ficam só no painel.

![Pedidos de oração no painel](public/prints/oracao.jpg)

#### Formulários

Pedido de visita, classe de novos membros, voluntários para um evento: a igreja monta o formulário com oito tipos de pergunta (resposta curta ou longa, uma ou várias opções, data, telefone, e-mail e número), vê a prévia enquanto monta e escolhe onde ele aparece. No site, qualquer pessoa responde sem login; no portal, o nome de quem respondeu já vem junto. O formulário pode ter prazo e ser pausado. As respostas aparecem com resumo por opção, busca e planilha para o Excel.

| Montagem com prévia | Respostas e resumo |
| --- | --- |
| ![Montagem de um formulário](public/prints/formulario-montar.jpg) | ![Respostas de um formulário](public/prints/formulario-respostas.jpg) |

### 3. Portal do membro

Endereço na demonstração: `/membro`

Pensado primeiro para o celular.

- **Perfil com agenda pessoal:** escalas, eventos inscritos ou reservados, reuniões da célula e compromissos que a própria pessoa anota, em ordem. Dá para pôr tudo na agenda do celular (arquivo `.ics`) com lembrete de 1 dia ou 2 horas antes, e o portal mostra uma faixa com o que é hoje ou amanhã.
- **Aniversários:** calendário do mês com a lista ao lado; no portal aparecem só nome, dia e mês.
- **Você serve nesse dia:** quem está escalado vê o aviso com a equipe e a divisão ("Você serve no domingo, 20/12, na equipe Mídia"), no início, nos eventos do mesmo dia e, para o líder, na lista de cultos.
- Início com a escala da semana (com a equipe de cada função), banners, a célula da pessoa, os eventos reservados aos grupos dela e, no domingo, as crianças que estão nas salas, com o código para buscar.
- Bíblia completa, com busca por referência, tamanho de letra e destaque de versículos.
- Devocionais com passagem, anotação pessoal e marcação de leitura.
- Eventos com inscrição e cancelamento.
- Avisos da igreja e dos grupos da pessoa.
- Pedidos de oração, públicos ou só para a equipe pastoral.
- **Convide alguém:** cada membro tem um link e um QR próprios, com a mensagem pronta para o WhatsApp. Quem planeja a visita por esse link aparece para a recepção como convidado da pessoa, e o membro vê quem veio pelo convite dele.
- Inscrições e formulários abertos pela igreja.
- Células: a da pessoa, com próxima reunião, endereço no mapa e, para o líder, a chamada; e todas as outras, com busca por bairro e pedido para participar.
- **Equipe do líder:** quem lidera uma equipe vê os próximos cultos, monta a escala da equipe pelo celular, põe quantas pessoas precisar em cada divisão e acompanha quem confirmou.

| Início | Bíblia | Eventos |
| --- | --- | --- |
| ![Início do portal](public/prints/membro.jpg) | ![Leitor da Bíblia](public/prints/biblia.jpg) | ![Eventos no portal](public/prints/eventos-celular.jpg) |

| Células perto de casa | Pedido para participar | Chamada pelo líder |
| --- | --- | --- |
| ![Lista de células no celular](public/prints/celulas-celular.jpg) | ![Página de uma célula com o pedido para participar](public/prints/celula-celular.jpg) | ![Chamada da célula no celular](public/prints/chamada-celular.jpg) |

| Perfil e agenda pessoal | Aniversários no portal |
| --- | --- |
| ![Perfil do membro com lembretes e agenda](public/prints/perfil-celular.jpg) | ![Calendário de aniversários no celular](public/prints/aniversarios-celular.jpg) |

| Equipe do líder | Escala montada pelo líder |
| --- | --- |
| ![Próximos cultos da equipe de mídia, com o botão de montar a escala](public/prints/equipe-celular.jpg) | ![Divisões da mídia no celular, com quem serve em cada uma](public/prints/escala-celular.jpg) |

![Formulário de pedido de visita no celular](public/prints/formulario-celular.jpg)

### 4. Central de culto

Endereço na demonstração: `/culto` para o operador, `/culto/tela` para o telão, `/culto/palco` para o monitor de palco e `/culto/controle` para o celular.

- Roteiro do culto com músicas e passagens bíblicas.
- **Biblioteca de músicas da igreja:** cadastre e edite as letras ali mesmo. Basta colar a letra separando as partes com uma linha em branco; o nome da parte vai entre colchetes, como [Refrão]. Partes longas viram mais de um slide sozinhas. A busca encontra a música pelo título ou por um trecho da letra, sem precisar de acento. O que está sendo digitado fica como rascunho até salvar.
- **Telas rápidas:** logo da igreja entre um momento e outro, contagem regressiva até o início do culto e mensagem rápida (um recado da recepção, um carro com o farol aceso).
- **Tela de palco:** para quem canta e prega, com o que está no telão, o que vem a seguir e a hora.
- Prévia do que está no ar e atalhos de teclado: setas ou espaço passam, 1 a 9 vão direto ao slide, L mostra o logo, B escurece e Esc limpa.
- **Controle pelo celular:** o botão "Controlar pelo celular" mostra um QR code. No celular abre um controle com botões grandes embaixo, ao alcance do polegar: próximo, voltar, logo, escurecer e limpar, além da lista de slides e do roteiro.
- Com o servidor da igreja, central, celular, telão e tela de palco ficam ligados em tempo real, cada um no seu aparelho: o que um troca, os outros acompanham. Se a internet cair, aparece o aviso "Sem conexão" e tudo se reconecta sozinho quando ela volta. Só contas da equipe operam o telão. Na demonstração, sem servidor, funciona entre janelas do mesmo navegador.
- As letras de músicas de terceiros pedem licença para projeção (por exemplo, CCLI); cada igreja cuida da sua.

| | |
|---|---|
| ![Central de culto com a biblioteca de músicas e as telas rápidas](public/prints/culto.jpg) | ![Contagem regressiva no telão](public/prints/culto-contagem.jpg) |
| ![Tela de palco com o slide atual, o próximo e a hora](public/prints/culto-palco.jpg) | ![Cadastro de música com a letra separada em partes](public/prints/culto-musica.jpg) |

<img src="public/prints/culto-controle.jpg" alt="Controle do telão no celular, com o roteiro, os slides e os botões grandes embaixo" width="320">

### Tema claro e escuro

Todas as áreas funcionam nos dois temas.

![Painel no tema escuro](public/prints/painel-escuro.jpg)

## Como rodar

Você precisa do [Node.js](https://nodejs.org/) 24 ou mais novo.

```bash
git clone https://github.com/igorcf20/alicercados-na-igreja.git
cd alicercados-na-igreja
npm install
npm run dev
```

Abra `http://localhost:5310`. A página inicial apresenta o projeto e leva às quatro áreas.

Outros comandos:

| Comando | O que faz |
| --- | --- |
| `npm run build` | Confere os tipos e gera a versão de produção em `dist/` |
| `npm run preview` | Serve a versão de produção para conferência |
| `npm test` | Roda os testes |
| `npm run lint` | Roda o verificador de código |

Para voltar a demonstração ao estado inicial, use o botão **Demonstração** no canto da tela e escolha **Limpar dados**.

## Usar com servidor

O servidor guarda tudo num arquivo SQLite, sem banco de dados para instalar e sem nenhuma dependência além do Node.

```bash
npm install
npm run build
npm run criar-pastor -- pastor@suaigreja.org "Nome do pastor"
npm run servidor
```

O terceiro comando mostra uma senha provisória. Abra `http://127.0.0.1:3000/entrar`, entre com ela e troque a senha em "Sua conta". Os outros acessos são criados em **Painel > Acessos**.

Com o servidor, a igreja começa vazia: nenhuma pessoa, escala ou pedido de exemplo.

| Acesso | O que pode |
| --- | --- |
| Pastor | Tudo, inclusive os pedidos de oração "só equipe pastoral" |
| Secretaria | O painel inteiro, menos os pedidos pastorais |
| Membro | Só o portal: os próprios dados, avisos para ele, escalas e a sua resposta |
| Líder de equipe ou célula | O que o membro pode, mais as escalas da equipe e a chamada da célula. O sistema descobre pelo cadastro |
| Sem conta | O site público. Pode avisar que vai visitar, pedir uma célula e responder formulários abertos |

As regras ficam em `servidor/regras.ts` e o que não está liberado ali é negado.

| Variável | Padrão | Para quê |
| --- | --- | --- |
| `PORTA` | `3000` | porta do servidor |
| `ENDERECO` | `127.0.0.1` | só aceita conexões da própria máquina |
| `DADOS` | `./dados` | onde ficam o banco e as fotos enviadas |
| `PROXY` | | `1` atrás de um Nginx com HTTPS |

**Na internet, use sempre HTTPS**, com um Nginx ou outro proxy na frente, `PROXY=1` e os cabeçalhos `X-Real-IP` e `X-Forwarded-Proto` repassados. O telão ao vivo usa uma conexão que fica aberta (`/api/culto/sinal`); o servidor já pede ao Nginx para não segurar as mensagens e manda um sinal a cada 25 segundos, então o tempo de espera padrão do Nginx (60 s) basta. **Backup:** pare o servidor e copie a pasta de dados. Remover um acesso apaga também o que só aquela conta guardava (inscrições, avisos lidos, agenda pessoal).

## Como adaptar à sua igreja

| O que mudar | Onde |
| --- | --- |
| Nome, frase de abertura, endereço e horários dos cultos | **Painel > Igreja**, sem mexer no código |
| Eventos, ministérios e pessoas | pelo próprio painel; os dados de exemplo estão em `src/data/igreja.ts` |
| Cores, raios e tipografia | variáveis no começo de `src/index.css` |
| Fotos | `public/fotos/` |
| Marca | `src/componentes/Marca.tsx` e `public/favicon.svg` |
| Grupos de acesso (membros, líderes, voluntários) | `GRUPOS` em `src/data/igreja.ts` e `gruposDe` em `src/lib/dados.ts` |

## Estrutura do código

```
src/
  apresentacao/   página inicial do projeto
  site/           site público e páginas de evento e ministério
  painel/         gestão: agenda, membros, visitantes, grupos, crianças, oração, formulários, avisos, escalas, finanças, site
  membro/         portal do membro
  culto/          central do operador, telão e tela de palco
  componentes/    peças usadas por mais de uma área (fotos, galeria, banner)
  lib/            regras e dados: visibilidade por grupo, formulários, grupos e chamadas, visitantes, crianças, avisos, escalas, visitas e convites, rascunhos, imagens, Bíblia
  data/           a igreja fictícia da demonstração
  conta/          entrada, senha e saída (só com servidor)
servidor/         API, banco SQLite, contas e permissões
public/
  biblia/         os 66 livros em JSON
  fotos/          fotos da demonstração
  prints/         capturas de tela usadas aqui e na página inicial
scripts/
  gerar-biblia.mjs   converte o texto da Bíblia Livre para JSON
```

Feito com React 19, TypeScript, Vite, Tailwind CSS 4, GSAP e Lenis.

A regra de quem vê cada evento fica em `src/lib/dados.ts` (`ehPublico` e `podeVer`). A validação das respostas e a planilha ficam em `src/lib/formularios.ts`; datas das reuniões, frequência e faltas seguidas, em `src/lib/grupos.ts`. As salas e os códigos do ministério infantil ficam em `src/lib/criancas.ts`, a trilha e os alertas dos visitantes em `src/lib/visitantes.ts`, quem recebe cada aviso em `src/lib/avisos.ts`, as contas, divisões e alertas das escalas em `src/lib/escalas.ts`, e a data do próximo culto, o arquivo de agenda e os convites em `src/lib/visita.ts`, o código do Pix em `src/lib/pix.ts`, o endereço da transmissão em `src/lib/video.ts` e as novidades do painel em `src/lib/novidades.ts`. Todas têm testes (`*.test.ts`).

## O que falta

Para uma igreja usar no dia a dia, ainda falta:

- **Partes que ainda são de exemplo.** Lançamentos financeiros e gráficos, presença no culto e os eventos de fábrica ficam fora quando há servidor: eventos são só os que a igreja criar, e Finanças mostra apenas o Pix. Nome, endereço e horários de culto se mudam no código.
- **Recuperar senha por e-mail.** Hoje a secretaria gera uma senha nova.
- **Uso real.** O servidor foi testado por nós, mas ainda não passou por uma auditoria de segurança nem por uma igreja no dia a dia. Antes de guardar dados de pessoas, considere a LGPD.
- **Confirmação automática de ofertas.** O Pix vai direto para a conta da igreja; o sistema não sabe quem pagou e o lançamento é feito à mão.
- **Notificações fora do sistema**, por e-mail ou no celular, por exemplo para avisar a equipe de um pedido de oração novo ou de uma resposta de formulário.

Não coloque dados reais de pessoas na demonstração sem servidor.

## Quer isto pronto para a sua igreja?

Este projeto é mantido pela [KodeMI](https://www.kodemi.pt/). Fazemos a versão personalizada e entregamos pronta para a equipe usar no domingo:

- as cores, as fotos e os textos da sua igreja;
- instalação do servidor, com login para secretaria, pastores, líderes e membros;
- publicação no domínio da igreja;
- ajustes e módulos sob medida para o jeito da sua igreja trabalhar.

[Falar com a KodeMI](https://www.kodemi.pt/)

### Usar o sistema na sua igreja

Igrejas, ministérios e organizações sem fins lucrativos podem usar, instalar e adaptar este sistema sem pagar nada. A condição é manter o crédito "Sistema feito pela KodeMI", que aparece no rodapé do site, do painel, do portal e da central de culto, e o aviso do arquivo [NOTICE](NOTICE). Vender o sistema ou usá-lo para fins comerciais não é permitido.

## Créditos e licença

**Texto bíblico:** Bíblia Livre (BLIVRE). Copyright © Diego Santos, Mario Sérgio, e Marco Teles, http://sites.google.com/site/biblialivre/, fevereiro de 2018. Licença Creative Commons Atribuição 3.0 Brasil (CC BY 3.0 BR).

**Fotos:** as fotos da demonstração foram geradas por inteligência artificial. Não retratam pessoas reais.

**Dados:** a Igreja Alicerçados, as pessoas, os valores e os eventos da demonstração são fictícios.

**Código:** PolyForm Noncommercial License 1.0.0. Igrejas, ministérios e organizações sem fins lucrativos podem usar, instalar e adaptar o sistema de graça, mantendo o crédito à [KodeMI](https://www.kodemi.pt/). Não é permitido vender o sistema nem usá-lo para fins comerciais. O texto integral está em [LICENSE](LICENSE), o aviso obrigatório em [NOTICE](NOTICE) e o resumo em português em [LICENCA.md](LICENCA.md). As versões publicadas antes desta mudança continuam sob a AGPL-3.0-or-later.
