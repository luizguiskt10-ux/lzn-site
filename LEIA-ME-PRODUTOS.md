# LZN FILMS — Como cadastrar produções e links da Hotmart

A página **contratar.html** lista as produções que o cliente pode contratar.
Todo o conteúdo vem de um único arquivo: **`data/produtos.js`**.
Para criar, editar, ocultar ou remover uma oferta, edite só esse arquivo. Não é preciso mexer no código das páginas.

## 1. Campos de cada produção

| Campo | O que é |
|---|---|
| `id` | Identificador curto, sem espaços (ex.: `athlete-film`). Aparece no rastreio da venda. |
| `publicado` | `true` mostra no site · `false` esconde sem apagar. |
| `nome` | Nome da produção. |
| `categoria` | Ex.: Atletas, Lançamento, Institucional. |
| `tipo` | `"direta"` = preço fechado + checkout Hotmart · `"personalizado"` = orçamento individual. |
| `preco` | Texto livre, ex.: `"R$ 4.900"` ou `"12x de R$ 490"`. Vazio = "Valor em breve". |
| `checkout` | Link de pagamento da Hotmart (ex.: `https://pay.hotmart.com/A12345678B`). |
| `hotmart_produto_id` | ID numérico do produto na Hotmart (usado pelo webhook). |
| `resumo` | Frase curta do card. |
| `descricao` | Texto comercial do detalhe. |
| `prazo` | Prazo estimado. Vazio esconde o campo. |
| `capa` | Imagem do card (`media/...jpg`). |
| `video` | Vídeo principal (`media/...mp4`). |
| `galeria` | Lista de `{ img, video, legenda }`. `video` vazio mostra a imagem. |
| `inclui` / `entregaveis` / `etapas` | Listas de textos. |

## 2. Como o botão se comporta

* **direta + checkout preenchido** → "Contratar produção →" abre o checkout da Hotmart numa nova aba.
  O site adiciona `?sck=site_lzn_<id>` ao link, para a Hotmart registrar de qual produção veio a venda.
* **direta sem checkout** → "Solicitar esta produção →" leva ao orçamento (checkout em configuração).
* **personalizado** → "Pedir orçamento →" leva à página de orçamento, sem cobrança antecipada.
* Todas têm "Falar no WhatsApp" com mensagem já preenchida com o nome da produção.

## 3. Cadastrar uma nova produção

1. Crie o produto na Hotmart e copie o **link de pagamento** (Produtos > seu produto > Links).
2. Coloque as imagens/vídeos na pasta `media/` (vídeo h264 .mp4, imagem .jpg).
3. Em `data/produtos.js`, copie um bloco `{ ... }` existente, cole no final da lista e troque os campos.
4. Envie os arquivos para a hospedagem. Pronto.

> Atenção à vírgula entre os blocos `{ ... },` e às aspas. Para testar, abra `contratar.html` no navegador.
> Rodar o build de novo **não** sobrescreve `data/produtos.js` (só com `RESEED=1`).

## 4. Webhook da Hotmart (identificar compras aprovadas)

Arquivo preparado: **`api/hotmart-webhook.js`**. Ele confere o *Hottok*, lê o evento
(`PURCHASE_APPROVED`) e relaciona a compra à produção pelo `hotmart_produto_id` ou pelo `sck`.

* Requer hospedagem com funções (ex.: **Vercel**, pasta `/api`). Em hospedagem só estática ele não roda;
  nesse caso use as notificações de venda por e-mail/app da própria Hotmart.
* Na Vercel, defina as variáveis `HOTMART_HOTTOK` e, se quiser, `LZN_NOTIFY_URL`
  (Make, Zapier, n8n ou Slack para receber o aviso da venda).
* Na Hotmart: **Ferramentas > Webhook (API e notificações)** → URL `https://SEU-DOMINIO/api/hotmart-webhook`,
  versão 2.0, evento "Compra aprovada".
* Preencha o mapa `CATALOGO` no arquivo com `"ID_HOTMART": "id-da-producao"`.

## 5. LZN Project Awards

A seção fica no fim de `contratar.html` (âncora `#awards`). É uma iniciativa própria da LZN FILMS,
sem vínculo com a Hotmart. Para lançar a 1ª edição, edite os textos da seção na página Contratar do canvas.

## 6. Pendências antes de vender

* Definir `preco` e `checkout` das produções diretas (Athlete Film e Creative Direction).
* Revisar prazos, inclusos e entregáveis de cada produção (são uma proposta inicial).
* Decidir quais formatos ficam como "direta" ou "personalizado".

## 7. Inglês e espanhol

O site tem três idiomas: português na raiz (`index.html`…), inglês em `en/` e espanhol em `es/`.
O seletor **PT · EN · ES** fica no menu de cada página (em Cursos, no canto inferior direito).

* Preço, link da Hotmart, mídia e `publicado` vêm sempre de `data/produtos.js` (um lugar só).
* Os textos traduzidos das produções ficam em `data/produtos.en.js` e `data/produtos.es.js`,
  organizados pelo `id` da produção. Ao criar uma produção nova, copie um bloco e traduza.
  Se faltar a tradução, o site mostra o texto em português.
* A apresentação GEN2RISE é um documento para cliente brasileiro e fica só em português.

## 8. LZN Loja: links da Hotmart (`data/cursos.js`)

Toda a oferta comercial fica em uma página só: `cursos.html` (menu "Loja", botão ≡ "Produtos" leva a cada bloco). Ordem: cabeçalho em vídeo, cartas dos 4 produtos, "processo aberto" do LZN Color System (produções, visor LOG → cor, nodes, frames), o que está incluído, PowerGrade (antes/depois), LUT, Creative Process, método LZN e perguntas frequentes.

| Produto | ID Hotmart | Preço mostrado | Chave em `data/cursos.js` |
|---|---|---|---|
| 01 · LZN Color System | 9148120 | 12x R$ 258,56 (ou R$ 2.500) | `color_system` |
| 02 · LZN PowerGrade Collection | 9148162 | 12x R$ 61,95 (ou R$ 599) — valor estimado, confirmar | `powergrades` |
| 03 · LZN LUT Collection | 9148163 | 12x R$ 20,37 (ou R$ 197) | `luts` |
| 04 · LZN Creative Process | 9148166 | R$ 197 / mês (assinatura) | `breakdown.chevrolet`, `.fiat`, `.ktm` (mesmo link) |

Os links já estão preenchidos. Campo vazio = o botão abre o WhatsApp com mensagem pronta.
Os valores das parcelas estão no gerador (`tools/comercial.py`, dicionário `PX`): se a Hotmart mudar o parcelamento, ajuste lá e gere de novo.
`color_system_parcelas` é só um texto extra opcional abaixo do preço (deixe vazio, o 12x já aparece em destaque).
LZN Creative Production (produtora) continua em Produções, sob orçamento.

## 9. Estudos de produção (`data/projetos.js`)

Cada produção tem uma página `case.html?p=ID` (o link "Ver estudo de produção →" em Produções). Em `data/projetos.js` dá para preencher por ID:
`cli` (marca/cliente), `conceito`, `direcao` (direção criativa), `visual` (desenvolvimento visual), `producao`.
Campo vazio = usa o texto padrão ou esconde a seção. Preencha só com informação real do projeto. Atenção: o texto preenchido aqui aparece igual em EN/ES.

### Visual da Loja (versão de 04/12/2026)
- Paleta vintage em preto, branco e cromado, sem amarelo, dourado, verde ou roxo. As fotos ficam em preto e branco e ganham cor quando o cursor passa por cima. No topo, a cor aparece ao redor do cursor.
- As estrelas são azul cromado, no estilo Y2K.
- A página abre com uma intro rápida: o logo, os pôsteres dos filmes e "> lzn_loja · abrindo o processo". Ela some sozinha em cerca de 4 s.
- O LZN Color System aparece como categoria **Premium**: carta maior com moldura cromada e selo ★ Premium.
- Cada carta lista tudo o que vem no produto e mostra o preço por extenso ("12x de … / ou R$ … à vista").
- A seção do Color System tem: a história do Luiz (desde 2023, do CapCut ao DaVinci), os 9 módulos, os PowerGrades abertos, as 2 mentorias, os 2 projetos futuros (só como material educacional), para quem é e a filosofia da LZN.
- Os textos ficam em `comercial.py` (módulo neo3). Para mudar algum, edite lá e rode o build de novo.

### Atualização (04/12/2026, tarde): padrão do site todo
- A versão em preto e branco foi descartada. A paleta agora é **azul + ciano + verde-água**, sem amarelo, dourado ou roxo, e vale para o site inteiro.
- O `build_site.py` troca as cores antigas de todas as páginas e liga `assets/lzn-theme.css`. Esse arquivo deixa os botões principais com o gradiente animado das molduras.
- Na Loja:
  - o topo conta a história do Luiz (desde 2023, do celular ao método), com os filmes de fundo e uma onda que colore sozinha;
  - logo abaixo vêm os **valores da LZN** e só depois os preços;
  - o LZN Color System aparece numa carta horizontal com moldura nova, a lista do que está incluso, o preço e o botão da Hotmart;
  - os outros produtos aparecem em cartas verticais.

### Correções (04/12/2026)
- O **Creative Process** não é assinatura: é um **curso de 1 hora sobre um projeto específico**, por R$ 197 ou 12x de R$ 20,37.
- Quem assina o **LZN Color System** também recebe PowerGrade Collection, LUT Collection e Creative Process. Isso aparece na carta principal, no quadro de preço e em cada produto ("Já incluso no LZN Color System").
- Os links da Hotmart também estão fixos no código da página. Antes, o canvas abria o WhatsApp porque lá não existe `data/cursos.js`. O arquivo `data/cursos.js` continua valendo no site e tem prioridade sobre os links fixos.
- A fonte dos títulos agora é "Big Shoulders". A antiga "Big Shoulders Display" não carregava mais.
