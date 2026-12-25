# Decisões de design

Situação: **proposta, esperando aprovação**. Nada de site foi feito.

- Direção sugerida: A (Acende a luz) com o final da B (parede de assinaturas) e os cartazes da C para os programas.
- Cenário pré-renderizado no Blender em camadas de luz. Blender ainda não instalado nem testado neste PC.
- Next.js, TypeScript, Tailwind e GSAP. Sem Three.js e sem Motion.
- Archivo (OFL) no lugar da Druk Wide, que é paga.
- Sem rosto e sem foto do Podpah. Aviso de conceito no rodapé e no vídeo, fora do Google.
- Equipe: conversa principal executa; `creative-director` critica duas vezes; `qa-engineer` testa uma vez.

## Etapa 02, Hero (2026-12-24)

- Cenário refeito a partir de fotos reais do estúdio: cimento com três desenhos de fita, TV amarela, estante com colecionáveis, mesa de madeira, microfones de corpo com ranhuras em braço baixo.
- Técnica: Blender (grátis, local) gera uma imagem por luz; o site soma as luzes ao vivo com WebGL2. Sem Three.js e sem custo.
- Bonecos, caixas, skates e pôsteres são artes próprias. Modelos e texturas do Poly Haven (CC0). Fonte Archivo (OFL).
- Abertura de cerca de 4 segundos, só na primeira entrada; clique ou tecla pula. "Rever abertura" repete.
- Vídeo por IA não foi usado: nenhum gasto feito.
- Creative Director avaliou a composição: luz lateral reduzida, mesa trocada por madeira, fita mais escura na penumbra, sombra só nos cantos.

## Sala nova (24/12/2026)
- O usuário mandou a foto da Casa e Jardim: "assim é o estúdio do podpah". A cena de tijolo, letreiro e luminárias saiu inteira.
- Agora é a sala da foto, em perspectiva: estante preta à esquerda, TV amarela e fitas no cimento ao fundo, mesa maciça comprida com quatro cadeiras, cortina preta à direita, teto preto com perfilados, dois refletores e câmeras penduradas.
- A TV faz o papel do letreiro na abertura. O mascote do Podpah não foi copiado: a tela usa o logo oval.
- Os bonecos da estante são criação própria; os objetos escaneados são do Poly Haven (CC0). A foto é só referência e não entra no site.

## Conceito Rasga (24/12/2026)

- Usuário escolheu **1 Rasga** e autorizou usar as capas reais dos episódios.
- `/` é o muro: hero, episódios, convidados, programas e porta do estúdio. `/estudio` é a sala 3D aprovada, sem mudança na cena.
- O rasgo é Canvas 2D próprio (`lib/papel.ts`, geometria em `lib/lingua.ts`), sem biblioteca nova. Só desenha quando algo se mexe: 5 ms por quadro durante o puxão no PC de teste.
- Celular: puxar de lado rasga, subir o dedo rola a página. Toque simples também rasga. Teclado tem botão para tudo; com movimento reduzido o papel some sem animação.
- Troca de página: View Transitions do navegador com recorte rasgado. Sem suporte, link comum.
- Fotos: capas do canal oficial, recortadas do fundo no próprio PC (rembg) e em retícula. Só entraram convidados sozinhos na capa, porque as capas em grupo têm texto sobre as pessoas.
- Dados do canal lidos em 24/12/2026 (`lib/dados.ts`). São fixos, não se atualizam sozinhos.
- Uso das capas em site público depende do Podpah: a página segue com `noindex` e sem publicação.

### Rasga limpo (24/12/2026)

- Usuário achou que havia coisa demais. Saíram palavras de fundo, fita, microfone, megafone, buraco pronto e botões coloridos. Primeira tela: PODPAH, papel que rasga, convidado escondido, estúdio no fundo.
- "Quem já colou" virou multidão: 23 convidados em três fileiras. No dedo, o primeiro toque mostra cor e nome; o segundo abre o episódio.
- Menu único de papel em todas as telas, também no estúdio. O estúdio não recebeu colagem, só o mesmo menu.

- 24/12/2026: usuário aprovou o Rasga limpo como ponto de partida.
- 24/12/2026: prévia no ar com OK do usuário, para testar no celular e ir ajustando: https://podpah-conceito-coding.vercel.app (Vercel grátis, fora do Google, sem divulgar enquanto não houver OK do Podpah). Atualizar: `vercel deploy --prod` dentro de `site/`.

## Letras (24/12/2026, substitui o Rasga)

- Rasga reprovado no geral depois de ver no celular. O usuário achou as três aberturas novas "muito melhor"; construída a 3 (Letras), com a turma da 1 (Elenco) em "Quem já colou". Ainda falta o OK dele no resultado.
- Cada letra de PODPAH é uma faixa com um convidado. Mouse, toque ou Tab abre; na faixa aberta o clique assiste. No celular as faixas deitam.
- Saíram: papel, pontilhado, borda de figurinha e o motor de rasgo (está no Git, commit `ca1aed3`). Uma fonte só (Archivo) e cor lisa.
- Abertura animada só na primeira entrada (`data-visto`).
- A foto cresce no hover, nunca o link: se a área do mouse anda junto, a pessoa treme.
- Convidados das letras escolhidos por terem a cabeça inteira na capa.

## A dupla (24/12/2026, substitui as Letras na abertura)

- Pedido do usuário: "ficou legal mas faz algo mais focado no igao e no mítico pq são os casters". A tela se divide em diagonal: POD com o Igão, PAH com o Mítico. O nome troca de cor na divisa.
- Mouse, toque ou Tab escolhe um lado: ele cresce, muda de cor, a foto séria vira a de óculos e o clique abre o episódio só dele (807 e 797).
- Quem é quem vem do título dos vídeos do canal, nunca do rosto. Fotos das capas 807, 797 e 1094. A capa corta o topo do cabelo reto; o recorte arredonda (`assets/dupla/acaba.py`).
- As seis letras com convidados saíram: convidado agora só em "Quem já colou" (código das Letras no commit `ce34a6e`).

## Estúdio como primeira tela, com entrada (24/12/2026)

- Pedido do usuário: "deixa essa parte do estúdio como o hero e a animação q vc fez faz de entrada logo quando entra no site ja fica a tela tremendo e aparece o studio como se tivesse se abrindo".
- Entrada (`Entrada.tsx`): a dupla ocupa a tela tremendo, põe os óculos, a tela racha na divisa e abre como porta no estúdio. Cerca de 2 a 3 s com internet boa; espera as fotos por no máximo 4 s. Só na primeira entrada da visita; toque, tecla ou rolagem pula. Não roda com movimento reduzido, sem JavaScript nem quando se chega por âncora.
- A dupla interativa continua, logo abaixo do estúdio. `Metade.tsx` é o miolo usado nos dois lugares.
- O tremor fica no conteúdo, não na caixa: tremendo a caixa inteira, aparecia uma fresta nas bordas.

## Entrada com faixas e luzes (24/12/2026, substitui a entrada da dupla tremendo)

- Pedido do usuário: estúdio chega apagado, com pelo menos 5 faixas de segurança cruzadas; elas caem, as luzes piscam e acendem, e só então aparece a tela ligada, "sem treme treme". A TV também começa desligada.
- Seis faixas em Canvas 2D (`lib/faixas.ts`): corrente de pontos que solta uma ponta, balança e cai. Teste em `lib/faixas.test.ts`.
- Luzes de verdade: quatro fotos da cena 3D com menos luz (`cena/*/luz0..3.webp`), empilhadas sobre a foto acesa; cada uma que some acende a próxima (esquerda, direita, teto, TV). Geradas por `assets/luz/`.
- Piscadas espaçadas: no máximo três por segundo, por segurança de quem tem epilepsia fotossensível.
- Quem viu a entrada encontra o `/estudio` já aceso, para não repetir a cena da fita. Indo direto ao `/estudio`, a abertura de lá continua (e ainda tem um tranco curto quando a fita arrebenta).

## Estúdio vivo na primeira tela (24/12/2026, substitui as fotos de luz e a página /estudio)

- Pedido do usuário: o movimento não pode depender de clicar em "Entrar no estúdio", tem que ser o tempo todo; e uma animação antes das fitas de perigo.
- A cena WebGL2 que ficava em `/estudio` virou a abertura da página (`components/hero/Hero.tsx`). O botão "Entrar no estúdio" saiu; `/estudio` redireciona para `/`.
- Sem ninguém mexer: a câmera passeia, a TV recebe um brilho de tempos em tempos e a dupla se reveza. Fora da tela a cena pausa. Com movimento reduzido no aparelho, tudo fica parado.
- Entrada: Igão e Mítico se encontram, põem os óculos e se abrem como porta; atrás, seis faixas; elas caem, as luzes acendem e a TV liga. Uma vez por visita, qualquer toque pula, "Rever abertura" repete.
- As fotos `cena/*/luz*.webp` e a fita antiga (`lib/fita.ts`) saíram: agora a luz e a TV desligada são calculadas na própria cena. `assets/luz/` fica só como histórico.

## Entrada só com a sala acendendo (24/12/2026, substitui a dupla e as faixas)

- Pedido do usuário: "faz animação só da sala escura e ir ascendendo quando entra no site". Saíram a dupla em porta e as faixas caindo (`lib/faixas.ts`).
- Sequência: sala apagada, refletor da esquerda, da direita, teto, estante e por último a TV. Cada lâmpada falha uma vez e sobe de laranja para branco; a câmera avança devagar.
- `cena/*/escuro.webp` (cerca de 20 KB) mostra a sala apagada desde o primeiro instante, enquanto a cena 3D carrega. O título fica escondido por CSS até tudo acender.

## Entrada aprovada e mergulho na TV (24/12/2026)

- Entrada só com a sala acendendo: aprovada ("ficou top").
- Pedido do usuário: ao rolar, o zoom vai na televisão como se entrasse nela e cai direto numa parte com todos os canais.
- A tela fica presa (`.mergulho` em `globals.css`) e a rolagem controla a câmera (`mergulho()` em `lib/geometria.ts`, com teste). O mosaico de canais já é a página de verdade, recortada no retângulo da TV: quando ela cobre a tela, você já está nele, sem troca.
- Conferido no YouTube em 24/12/2026: canais do próprio Podpah são só dois, Podpah TV e Cortes Podpah [OFICIAL]. Quebrada F.C., Rango Brabo e os outros são listas do canal principal; canais avulsos com esses nomes são de fã. "Podpah Melhores Momentos" é gerido por uma agência e ficou de fora.
- A seção Programas saiu, porque o mosaico já traz todos os programas dela. Fotos: capas oficiais recortadas por `assets/canais/corta.py`.
- Movimento reduzido ou sem JavaScript: os canais vêm logo abaixo do estúdio, sem mergulho.
- Rolagem suave só liga depois de carregar: ligada desde o início, abrir o link direto numa parte às vezes não chegava lá.

## Abertura com as letras no lugar da foto escura (24/12/2026)

- Pedido do usuário: em vez da imagem parada enquanto carrega, uma animação de entrada do site; depois o estúdio já aparece ligando e piscando.
- PODPAH gigante sobe e desce como nível de voz (podcast). É só CSS, então mexe desde o primeiro instante e serve de carregamento. Quando a cena 3D chega, as letras enchem a tela, ela desliga como TV antiga (vira um risco e some) e as luzes já vêm piscando. A TV liga por último.
- Combina com o mergulho: o site abre e continua pela TV. No celular em pé, POD em cima e PAH embaixo.
- Cada luz falha duas vezes, com 0,36 s entre piscadas (menos de três por segundo). `escuro.webp` saiu.

## Abertura "Começaremos em breve" (24/12/2026)

- As letras esticadas foram reprovadas ("animação feia"). O usuário pediu para partir de um exemplo real, com a cara do Podpah.
- Referência principal: a tela de espera que abre os episódios no YouTube, vista nos episódios 807 (Igão) e 797 (Mítico). Fundo preto gasto com poeira, foto na moldura amarela com cruzes de registro, selo redondo, título cheio e vazado, tarja com o nome embaralhando, código de barras, zebra e clarão de filme queimado. Refeita do zero em código; o mascote do selo não foi copiado, entrou um microfone simples.
- Passagem: a moldura da foto cresce até virar o site, como em raviklaassens.com e balanskitchen.pl (vistos no Awwwards).
- Convidados rápidos, Igão e Mítico no fim e com mais tempo, porque são os principais. Fundo vermelho neles, para a letra amarela não sumir.
- Com internet lenta os convidados repetem até a sala chegar. Código em `components/hero/Vinheta.tsx`; fotos em `assets/vinheta/gera.py`.

### Ajuste: só a dupla (24/12/2026)

- "Ficou legal, mas tem muita gente": saíram os convidados. Na moldura só Igão e Mítico; os programas aparecem na tarja (Quebrada F.C., Podpah Visita, Rango Brabo, Podpaquera) e fecha com os dois juntos.

## A tela da TV (24/12/2026)

- **Pedido:** a TV com cara de aplicativo, no estilo do exemplo (`referencias/capturas/tv-exemplo-do-usuario.png`): canais andando para o lado e, para baixo, os convidados.
- **Troca:** o mosaico saiu. Entrou `TV.tsx`: destaque com foto e nome em pincel, fileira de 12 cartões e, logo abaixo, "Quem já colou" (`Convidados.tsx`) no mesmo estilo.
- **Navegar:** mouse por cima ou setas da tela, setas do teclado e arrastar com o dedo. No toque, o primeiro escolhe e o segundo abre. Sozinha, passa um canal a cada 5 s até alguém mexer; com movimento reduzido, não passa.
- **Só dado real:** ficaram de fora "Ao vivo", "Podpah Music" e o slogan do exemplo, porque não foram confirmados. O nome certo é "Rango Brabo". Só Podpah TV e Cortes são canais; os outros são playlists.
- **Artes próprias:** cartões feitos em `assets/tv/cartoes.py`, letra Knewave (Google Fonts, grátis). Nada foi recortado da imagem de exemplo.
- **Ordem:** TV, convidados, dupla. A dupla fecha a página.

## Episódios e ambiente por canal (24/12/2026)

- **Pedido:** ele achou a grade "Quem já colou" meio ruim. Queria os últimos episódios de cada categoria, em fileira lateral, e o ambiente mudando junto.
- **Tudo na mesma tela:** destaque, canais e episódios cabem juntos, para a troca aparecer na hora. A grade de convidados saiu (está no Git, commit `021ef4f`).
- **Episódios reais:** feed público do YouTube (`lib/feed.ts`), conferido a cada hora pelo servidor. Se o YouTube falhar, entra a cópia `lib/episodios.json`. As capas vêm do servidor de imagens do YouTube.
- **Ambiente:** `cor`, `tinta`, `texto` em `dados.ts` e o desenho do canal em `public/tv/riscos`. Podcast e Aldeia são amarelos com letra escura.
- **Escolher não abre:** clicar no canal só escolhe. Quem abre é "Assistir agora", o episódio ou o Enter. O mouse precisa parar no cartão, para não trocar no caminho até os episódios.

## Quem apresenta em cada canal (24/12/2026)

- **Pedido:** no celular o nome tampava o rosto, e cada canal devia ter pelo menos a foto dos apresentadores.
- **Fotos:** saíram os convidados e entrou quem apresenta, recortado sem fundo sobre a cor do canal. Quem é quem vem dos créditos e do nome escrito na capa: `assets/canais/fontes.md`. Recorte em `gente.py`, montagem em `monta.py`.
- **Rosto livre:** em pé, a foto ocupa só o que sobra acima do nome. O texto pega no máximo a barra da roupa, que já some em degradê.
- **Botão e número na mesma linha** no celular, para dar mais altura à foto.

- **25/12/2026, fotos do Instagram:** a pedido, sete canais trocaram a capa do YouTube por foto do perfil oficial de quem apresenta (até 4.000 px). Origem em `assets/canais/fontes.md`; recorte em `ig.py` e `retoque.py`.
