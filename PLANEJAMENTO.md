# Alpes Canela: planejamento do site

Eixo da comunicação: **"No meio do mato, perto de tudo, longe do estresse."**

---

## 1. Arquitetura das páginas

| URL | Página | Conteúdo |
|---|---|---|
| `/` | Início | Topo com foto, manifesto, os três chalés, experiência, fauna e flora, chamada para Canela, entorno com mapa, Instagram, avaliações, contato |
| `/chales/family/` | Chalé Family | Topo, descrição, ficha, posição no terreno, galeria, destaques, comodidades, **calendário próprio**, solicitação de reserva, outros chalés |
| `/chales/loft-white/` | Loft White | Mesma estrutura, com calendário próprio |
| `/chales/loft-wood/` | Loft Wood | Mesma estrutura, com calendário próprio |
| `/conheca-canela/` | Conheça Canela | A cidade, clima, gastronomia, arquitetura, cultura, natureza, atrações de Canela e Gramado |
| `/obrigado/` | Confirmação | Página exibida depois do envio de um formulário |
| `/admin/` | Painel | Edição de todo o conteúdo sem programar |
| `/blog/…` | Blog (fase 2) | Veja a seção 7 |

Elementos fixos em todas as páginas: menu, botão flutuante do WhatsApp e rodapé com links para os três chalés.

---

## 2. Copy por seção (versão publicada)

**Topo**
- Linha de apoio: Chalés e lofts em Canela · Serra Gaúcha
- Título: *Existe um lugar onde o tempo passa mais devagar.*
- Subtítulo: Lofts de vidro e um chalé para a família, cercados pela mata nativa e perto do centro de Canela. No meio do mato, perto de tudo, longe do estresse.
- Botões: Conheça nossos chalés · Consultar disponibilidade · WhatsApp · Instagram

**Manifesto**: as três partes da frase, cada uma com um parágrafo:
- *No meio do mato*: a mata, o musgo, as samambaias e o vidro que traz o verde para dentro.
- *Perto de tudo*: o centro de Canela, Gramado e os parques, e a volta para o silêncio.
- *Longe do estresse*: hospedagens independentes, com privacidade e um ritmo próprio.

**Chalés**
- Chalé Family: *Duas suítes, a mata ao redor e tempo para estar junto.*
- Loft White: *A mata pela janela e a rotina na mão.* (internet rápida, Netflix, home office, perto do centro)
- Loft Wood: *Madeira, vidro e a floresta inteira do lado de fora.*

**Experiência**: *Não é só um lugar para dormir. É um jeito de passar o tempo.* São oito momentos: pássaros, verde, chimarrão, fogo de chão, família, chuva, natureza e privacidade. A lareira aparece sozinha quando algum chalé for marcado com lareira no painel.

**Fauna e flora**: *A mata não é cenário. É vizinha.* Espécies que ocorrem na região, com nome científico, mais um aviso de que não são necessariamente vistas no terreno. Os avistamentos reais entram pelo painel, com foto.

**Canela**: *Cascatas, cânions e cafés coloniais.*

**Entorno**: *Perto de tudo. Longe do barulho.*

**Instagram**: *Acompanhe o dia a dia na mata.*

**Avaliações**: *Quem já esteve aqui.* Enquanto não houver depoimentos reais, a seção convida hóspedes a enviar o seu.

**Contato**: *Planeje sua próxima experiência.*

## 3. Alternativas de títulos e chamadas

Títulos para o topo:
1. Existe um lugar onde o tempo passa mais devagar. *(em uso)*
2. Acorde dentro da mata. Durma perto de tudo.
3. Paredes de vidro, mata lá fora e nenhuma pressa.
4. Seu refúgio na Serra Gaúcha começa onde a cidade termina.
5. No meio do mato, perto de tudo, longe do estresse.

Subtítulos:
- Lofts e chalé em meio à mata nativa de Canela, a poucos passos de tudo o que a Serra tem de melhor.
- Hospedagem para desacelerar, contemplar a natureza e aproveitar Canela e Gramado.

Chamadas usadas ao longo do site: Encontre seu refúgio na Serra Gaúcha · Escolha seu chalé · Consulte as datas disponíveis · Planeje sua próxima experiência · Fale com o anfitrião · Ver datas · Conhecer o Loft Wood.

---

## 4. Informações que o proprietário precisa fornecer

Tudo isso se edita no painel `/admin`. Enquanto um campo estiver vazio, o site mostra "Consulte o anfitrião" ou simplesmente esconde o item. **Nada foi inventado.**

**Essenciais (antes de publicar)**
- [ ] Número de WhatsApp com DDI e DDD
- [ ] Endereço do Instagram
- [ ] E-mail de contato
- [ ] Coordenadas da propriedade (com elas aparecem o pino no mapa e as distâncias)
- [ ] **Confirmar quais fotos são de qual chalé.** A divisão atual foi feita pela aparência:
  - Loft Wood: fotos com teto e paredes de madeira
  - Loft White: a foto de teto branco e armários cinza
  - Chalé Family: ainda sem fotos
- [ ] Fotos do Chalé Family

**Por chalé**
- [ ] Capacidade máxima, camas e área em m²
- [ ] Aceita pets? (há uma foto de cachorro no deck, mas isso não foi tratado como confirmação)
- [ ] Tem lareira?
- [ ] Comodidades completas. Os itens do Loft Wood vieram das fotos (ar-condicionado, Smart TV com Netflix, cozinha equipada etc.) e precisam ser conferidos.
- [ ] Preço "a partir de" (opcional) e estadia mínima
- [ ] Horários de check-in e check-out

**Conteúdo**
- [ ] Links dos Reels a destacar
- [ ] Depoimentos reais, com autorização
- [ ] Animais e aves realmente vistos no terreno, de preferência com foto
- [ ] Restaurantes, cafés e mercados que vocês recomendam (com coordenadas)
- [ ] Vídeo para o topo do site (opcional)
- [ ] Domínio (ex.: alpescanela.com.br)

---

## 5. Funcionalidades e integrações externas

| Funcionalidade | Situação | Depende de |
|---|---|---|
| Calendário por chalé, seleção de datas, WhatsApp com chalé e datas | **Funciona** | Nenhuma integração |
| Datas ocupadas marcadas manualmente | **Funciona** | Painel → Calendários |
| Sincronização com Airbnb / Booking.com (iCal) | **Pronta** | Hospedagem na Netlify + colar os links iCal no painel |
| Formulários de contato e de solicitação de reserva | **Prontos** | Netlify Forms (avisa por e-mail). Sem Netlify, o botão de WhatsApp funciona sempre. |
| Mapa interativo | **Funciona** | OpenStreetMap + Leaflet (gratuito) |
| Reels do Instagram | **Pronto** | Embed oficial do Instagram (basta colar o link no painel) |
| Painel administrativo | **Pronto** | Repositório no GitHub + Netlify (veja o README) |
| Reserva com pagamento online | Futuro | Motor de reservas ou channel manager. O campo "Link de reserva online" de cada chalé já troca o botão para "Reservar agora". |
| Avaliações automáticas do Google/Airbnb | Futuro | API do Google Places ou widget de terceiros. Por ora, os depoimentos são cadastrados manualmente e há botões para as páginas de avaliação. |

O calendário **nunca confirma uma reserva sozinho**. Ele é uma ferramenta de consulta, e a confirmação é sempre do anfitrião.

---

## 6. SEO

| Página | Título | Palavras-chave principais |
|---|---|---|
| Início | Alpes Canela \| Chalés e lofts em Canela RS, em meio à natureza | chalés em Canela RS, hospedagem em Canela, hospedagem em meio à natureza |
| Chalé Family | Chalé Family em Canela RS \| Duas suítes na mata | chalé na Serra Gaúcha, chalé para família em Canela |
| Loft White | Loft White em Canela RS \| Internet rápida e home office | loft em Canela, hospedagem com home office |
| Loft Wood | Loft Wood em Canela RS \| Loft de vidro na mata | loft em Canela, chalé de vidro Serra Gaúcha |
| Conheça Canela | Conheça Canela RS \| O que fazer em Canela e Gramado | o que fazer em Canela, hospedagem próxima a Gramado |

Já implementado:
- Meta descriptions
- URLs amigáveis
- Textos alternativos em todas as fotos
- Dados estruturados: `LodgingBusiness` na página inicial, `Accommodation` e `BreadcrumbList` nos chalés
- Open Graph para compartilhamento
- `robots.txt`

"Pet friendly" só entra na copy depois da confirmação no painel.

Quando houver domínio: acrescentar `canonical` e `sitemap.xml`, e cadastrar o site no Google Search Console e no Perfil da Empresa no Google.

## 7. Estratégia de blog (fase 2)

São artigos que respondem ao que o hóspede procura no Google antes de reservar. Cada um termina com uma chamada para um chalé.

1. O que fazer em Canela em 3 dias: roteiro completo
2. Canela ou Gramado: onde se hospedar?
3. Canela no inverno: frio, fondue e onde ficar
4. Cascata do Caracol: como visitar e dicas
5. Trabalhar de onde quiser: home office na Serra Gaúcha (Loft White)
6. Viagem em família para Canela (Chalé Family)
7. Fim de semana romântico na Serra Gaúcha (Loft Wood)
8. Natal em Canela e Gramado: Sonho de Natal e Natal Luz
9. Aves e natureza da Serra Gaúcha: o que observar
10. Viajar com pet para Canela (somente se algum chalé aceitar pets)

Frequência sugerida: 2 artigos por mês, com fotos próprias e links internos para os chalés.
