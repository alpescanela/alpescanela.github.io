# Site Alpes Canela

Site estático (HTML, CSS e JavaScript, sem etapa de build). Todo o conteúdo editável fica em `content/*.json` e é alterado pelo painel `/admin`.

## Ver no computador

```powershell
powershell -ExecutionPolicy Bypass -File ferramentas\servidor-local.ps1
```

Abra http://localhost:8080. No computador, os formulários e a sincronização iCal não funcionam: eles só rodam no site publicado. Os botões de WhatsApp funcionam normalmente.

## Site no ar (GitHub Pages)

- Endereço: https://danielbruzacaferreira-cell.github.io/alpes-canela/
- Repositório: https://github.com/danielbruzacaferreira-cell/alpes-canela

Para atualizar, salve as alterações e rode:

```powershell
git add -A; git commit -m "Atualiza o site"; git push
```

O GitHub publica sozinho em cerca de 1 minuto.

No GitHub Pages, os formulários e a sincronização iCal não funcionam: o formulário oferece o envio pelo WhatsApp. O painel `/admin` também precisa de um provedor de login. Para ter tudo isso, use a Netlify (abaixo).

## Publicar (Netlify + GitHub)

1. Crie um repositório no GitHub com esta pasta (ex.: `alpes-canela`).
2. Em https://app.netlify.com, use **Add new site → Import from Git** e escolha o repositório. Não há comando de build. O `netlify.toml` já configura a pasta publicada e as funções.
3. Em **Forms**, ative a detecção de formulários e configure o e-mail que recebe as mensagens.
4. Em **Domain management**, conecte o domínio.

## Painel administrativo (`/admin`)

1. Em `admin/config.yml`, troque `SEU-USUARIO/alpes-canela` pelo repositório real.
2. No GitHub, crie um OAuth App em **Settings → Developer settings → OAuth Apps**:
   - Homepage: o endereço do site
   - Callback URL: `https://api.netlify.com/auth/done`
3. Na Netlify, em **Site configuration → Access & security → OAuth**, instale o provedor GitHub com o Client ID e o Client Secret.
4. Acesse `https://SEU-SITE/admin` e entre com o GitHub.

Cada alteração salva no painel vira um commit, e a Netlify publica sozinha em cerca de 1 minuto.

O que se edita no painel:
- **Chalés**: fotos, textos, comodidades, capacidade, pets, lareira, preço, estadia mínima, link de reserva, SEO
- **Calendários**: links iCal (Airbnb, Booking, outro) e períodos ocupados manuais, separados por chalé
- **Contatos e redes**: WhatsApp, Instagram, e-mail, endereço, coordenadas, check-in/out, vídeo do topo
- **Instagram e Reels**: links de Reels (aparecem com o player oficial do Instagram)
- **Avaliações**: depoimentos reais, só publicados com autorização marcada
- **Mapa e atrações**: pontos do mapa e textos da página Conheça Canela
- **Fauna e flora**: avistamentos reais no terreno

## Calendários

- Cada chalé tem o próprio arquivo, em `content/disponibilidade/<chalé>.json`.
- **Sincronização automática:** no Airbnb, abra *Calendário → Disponibilidade → Sincronizar calendários → Exportar calendário* e cole o link no painel. No Booking.com, use *Tarifas e disponibilidade → Sincronizar calendários*. A função `netlify/functions/disponibilidade.js` lê esses links a cada visita, com cache de 15 minutos.
- **Manual:** informe entrada e saída. A noite da saída fica livre.
- O site nunca confirma reserva sozinho. O visitante envia uma consulta pelo WhatsApp ou pelo formulário.

## Estrutura

```
index.html                 Página inicial
chales/<slug>/index.html   Páginas dos chalés (geradas a partir de ferramentas/modelo-chale.html)
conheca-canela/            Guia da cidade
content/                   Conteúdo editável (JSON)
assets/css, assets/js      Estilo e comportamento
assets/img                 Fotos e logo (uploads do painel vão para assets/img/uploads)
admin/                     Painel (Decap CMS)
netlify/functions/         Sincronização iCal
ferramentas/               Servidor local e gerador das páginas de chalé
```

Se mudar o título ou a descrição de SEO de um chalé, ou o modelo das páginas, gere as páginas de novo:

```powershell
powershell -ExecutionPolicy Bypass -File ferramentas\gerar-paginas-chales.ps1
```

O planejamento completo (arquitetura, copy, SEO, pendências e blog) está em [PLANEJAMENTO.md](PLANEJAMENTO.md).
