# Site Alpes Canela

Site estático (HTML, CSS e JavaScript, sem etapa de build). Todo o conteúdo editável fica em `content/*.json` e é alterado pelo painel `/admin`.

## Ver no computador

```powershell
powershell -ExecutionPolicy Bypass -File ferramentas\servidor-local.ps1
```

Abra http://localhost:8080. No computador, a sincronização com Airbnb e Booking não roda: ela roda no GitHub. Os botões de WhatsApp funcionam normalmente.

## Site no ar (Cloudflare Pages)

- Endereço oficial: https://alpescanela.pages.dev/ (a Cloudflare publica sozinha a cada push na `main`)
- Endereço antigo: https://alpescanela.github.io/ leva os visitantes para o novo (desvio no começo de `assets/js/site.js`). **Não desligue o GitHub Pages:** o Airbnb e o Booking leem os calendários por ele.
- Repositório: https://github.com/alpescanela/alpescanela.github.io

Para atualizar, salve as alterações e rode:

```powershell
git add -A; git commit -m "Atualiza o site"; git push
```

A Cloudflare publica sozinha em cerca de 1 minuto.

No GitHub Pages, o formulário envia pelo WhatsApp. O painel `/admin` precisa de um provedor de login (Netlify, abaixo). A sincronização de calendários roda no GitHub Actions e funciona em qualquer hospedagem.

## Publicar (Netlify + GitHub)

1. Crie um repositório no GitHub com esta pasta (ex.: `alpes-canela`).
2. Em https://app.netlify.com, use **Add new site → Import from Git** e escolha o repositório. Não há comando de build. O `netlify.toml` já configura a pasta publicada e as funções.
3. Em **Forms**, ative a detecção de formulários e configure o e-mail que recebe as mensagens. Depois, no painel, mude "Formulário de contato envia por" para Netlify.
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
- **Calendários**: reservas diretas e bloqueios, separados por chalé
- **Contatos e redes**: WhatsApp, Instagram, e-mail, endereço, coordenadas, check-in/out, vídeo do topo
- **Instagram e Reels**: links de Reels (aparecem com o player oficial do Instagram)
- **Avaliações**: depoimentos reais, só publicados com autorização marcada
- **Mapa e atrações**: pontos do mapa e textos da página Conheça Canela
- **Fauna e flora**: avistamentos reais no terreno

## Calendários

O site funciona como central dos calendários. O GitHub Actions (`.github/workflows/calendarios.yml`) roda a cada 15 minutos:

1. Baixa os iCals do Airbnb e do Booking de cada chalé.
2. Junta com as reservas diretas de `content/disponibilidade/<chalé>.json`.
3. Grava `content/ocupacao/<chalé>.json`, que o calendário do site lê.
4. Gera os links para colar nas plataformas.

**Links para colar nas plataformas** (importar calendário):

| Chalé | No Airbnb, importe | No Booking, importe |
|---|---|---|
| Chalé Family | https://alpescanela.github.io/calendario/family-para-airbnb.ics | https://alpescanela.github.io/calendario/family-para-booking.ics |
| Loft White | https://alpescanela.github.io/calendario/loft-white-para-airbnb.ics | https://alpescanela.github.io/calendario/loft-white-para-booking.ics |
| Loft Wood | https://alpescanela.github.io/calendario/loft-wood-para-airbnb.ics | https://alpescanela.github.io/calendario/loft-wood-para-booking.ics |

O link "para o Airbnb" leva as reservas diretas e as do Booking; o "para o Booking" leva as diretas e as do Airbnb. Cada plataforma nunca recebe de volta as próprias reservas. `calendario/<chalé>.ics` tem tudo junto, para assinar no Google Agenda ou no celular.

**Links das plataformas para o site** (exportar calendário): ficam guardados como Secrets do repositório, porque o repositório é público e quem tem o link vê as reservas. Em GitHub → Settings → Secrets and variables → Actions:
`ICAL_FAMILY_AIRBNB`, `ICAL_FAMILY_BOOKING`, `ICAL_LOFT_WHITE_AIRBNB`, `ICAL_LOFT_WHITE_BOOKING`, `ICAL_LOFT_WOOD_AIRBNB`, `ICAL_LOFT_WOOD_BOOKING`.

- **Reserva direta (WhatsApp):** informe entrada e saída no painel ou no JSON. A noite da saída fica livre. Ela vai para o site e para as duas plataformas.
- **Sincronizar na hora:** GitHub → Actions → Sincronizar calendários → Run workflow.
- **Atraso:** o Airbnb e o Booking leem calendários importados de tempos em tempos (de 30 minutos a algumas horas). Um conflito de datas é raro, mas possível nesse intervalo.
- Se uma plataforma sair do ar, o site mantém as datas da última leitura boa: uma falha nunca libera datas.
- O site nunca confirma reserva sozinho. O visitante envia uma consulta pelo WhatsApp.

## Estrutura

```
index.html                 Página inicial
chales/<slug>/index.html   Páginas dos chalés (geradas a partir de ferramentas/modelo-chale.html)
conheca-canela/            Guia da cidade
content/                   Conteúdo editável (JSON)
assets/css, assets/js      Estilo e comportamento
assets/img                 Fotos e logo (uploads do painel vão para assets/img/uploads)
admin/                     Painel (Decap CMS)
.github/workflows/          Sincronização de calendários (GitHub Actions)
calendario/                iCals gerados para Airbnb e Booking
content/ocupacao/          Datas ocupadas sincronizadas (geradas)
ferramentas/               Servidor local e gerador das páginas de chalé
```

Se mudar o título ou a descrição de SEO de um chalé, ou o modelo das páginas, gere as páginas de novo:

```powershell
powershell -ExecutionPolicy Bypass -File ferramentas\gerar-paginas-chales.ps1
```

O planejamento completo (arquitetura, copy, SEO, pendências e blog) está em [PLANEJAMENTO.md](PLANEJAMENTO.md).
