# Fontes do Jornal

> Lista oficial das fontes, testada em 01/12/2026. Todas gratuitas.
> "Link de notícias (RSS)" = a assinatura automática que o site oferece. "Testado" = o link respondeu e trouxe notícias.

---

## Etiqueta de lado político (aparece em cada cartão)

Cada notícia mostra uma bolinha colorida dizendo de que tipo de fonte ela veio:

| Bolinha | Nome | O que quer dizer |
|---|---|---|
| 🟢 | **Neutro** | Avaliadores independentes consideram a fonte de centro / sem lado. |
| 🔵 | **Científica** | Fonte de ciência (revista científica, universidade, agência espacial). Não trata de política. |
| 🟡 | **Centro-esquerda** ou **Centro-direita** | Os fatos são confiáveis, mas a fonte puxa um pouco pra um lado na escolha dos assuntos ou no tom. |
| 🟠 | **Oficial de governo** | Mídia pública, paga por um governo. Bom pra dados e anúncios oficiais; pode evitar criticar quem está no poder. |
| ⚪ | **Comunicado** | Texto escrito pela própria universidade ou empresa que fez o estudo. Bom pra saber da novidade, mas tende a "vender" o resultado. |

**De onde vêm as etiquetas:** de avaliadores independentes de imprensa, principalmente o Media Bias/Fact Check e o AllSides. Eles são americanos e a avaliação deles tem um pouco de opinião também, então a etiqueta é um **aviso**, não uma sentença. Além disso, a IA que escreve o jornal tem ordem de escrever só fatos, sem adjetivo e sem tomar lado, seja qual for a fonte.

---

## Fontes principais (as que o Vitor pediu pra guardar)

| Fonte | Temas | Etiqueta | Confiável? | Link de notícias (RSS) | Testado |
|---|---|---|---|---|---|
| **BBC** (Reino Unido) | Tecnologia, Ciência, Economia, Mundo | 🟢 Neutro | Sim. AllSides: Centro. MBFC: "menos tendencioso", fatos "na maioria corretos". | tecnologia: https://feeds.bbci.co.uk/news/technology/rss.xml · ciência: https://feeds.bbci.co.uk/news/science_and_environment/rss.xml · economia: https://feeds.bbci.co.uk/news/business/rss.xml · mundo: https://feeds.bbci.co.uk/news/world/rss.xml · em português: https://feeds.bbci.co.uk/portuguese/rss.xml | ✅ |
| **The Guardian** (Reino Unido) | Tecnologia, Ciência, Economia, Mundo | 🟡 Centro-esquerda | Sim nos fatos (MBFC: fatos "altos"), mas puxa pra esquerda. | O RSS bloqueou o teste automático. Usar a **API gratuita** deles (Open Platform, precisa de uma chave grátis). | ⚠️ via API |
| **MIT Technology Review** (EUA) | Tecnologia, Inovação | 🔵 Científica | Muito. MBFC: "pró-ciência", fatos "muito altos". | https://www.technologyreview.com/feed/ | ✅ |
| **Nature** (revista científica) | Ciência, Estudos | 🔵 Científica | Muito. Uma das revistas científicas mais respeitadas do mundo. | https://www.nature.com/nature.rss | ✅ |
| **NASA** (agência espacial dos EUA) | Ciência, Inovação, Curiosidades | 🔵 Científica | Muito, em ciência e espaço. É do governo americano, mas fala de ciência, não de política. | https://www.nasa.gov/news-release/feed/ | ✅ |
| **Agência Brasil** (EBC) | Economia, Brasil, Mundo | 🟠 Oficial de governo | Boa pra dados oficiais. Já houve denúncias de interferência de vários governos (Temer, Bolsonaro, e críticas atuais). | geral: https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml · economia: https://agenciabrasil.ebc.com.br/rss/economia/feed.xml | ✅ |
| **Agência FAPESP** (fundação de pesquisa de SP) | Ciência, Estudos, Inovação (Brasil) | 🔵 Científica | Muito. Divulga pesquisas financiadas pela FAPESP. | https://agencia.fapesp.br/rss/ | ✅ |
| **EurekAlert!** (da AAAS, associação científica dos EUA) | Estudos novos | ⚪ Comunicado | Confiável como "aviso de estudo novo", mas os textos são escritos pelas próprias universidades. | Endereço do RSS mudou; precisa achar o novo na Etapa 1. | ⚠️ a confirmar |

## Fontes extras (testadas, pra completar)

| Fonte | Temas | Etiqueta | Observação | Link de notícias (RSS) | Testado |
|---|---|---|---|---|---|
| **Ars Technica** (EUA) | Tecnologia, Ciência | 🟢 Neutro | MBFC: "menos tendencioso", fatos "altos". AllSides: Centro. | https://feeds.arstechnica.com/arstechnica/index | ✅ |
| **ScienceDaily** | Estudos, Ciência | ⚪ Comunicado | Republica comunicados de universidades. Ótimo volume de estudos. | https://www.sciencedaily.com/rss/all.xml | ✅ |
| **Phys.org** | Ciência, Curiosidades, Estudos | ⚪ Comunicado | Mistura notícia própria e comunicados de universidades. | https://phys.org/rss-feed/ | ✅ |
| **Jornal da USP** | Ciência, Estudos (Brasil) | 🔵 Científica | Da Universidade de São Paulo. | https://jornal.usp.br/feed/ | ✅ |
| **Tecnoblog** (Brasil) | Tecnologia | 🟢 Neutro | Site de tecnologia, sem avaliação externa de lado político (não cobre política). | https://tecnoblog.net/feed/ | ✅ |
| **Olhar Digital** (Brasil) | Tecnologia, Curiosidades | 🟢 Neutro | Idem Tecnoblog. Às vezes sensacionalista nos títulos; a IA reescreve. | https://olhardigital.com.br/feed/ | ✅ |
| **DW Brasil** (Alemanha, em português) | Mundo, Economia | 🟡 Centro-esquerda | Mídia pública alemã. MBFC: centro-esquerda, fatos "altos". AllSides: Centro. | https://rss.dw.com/xml/rss-br-all | ✅ |
| **New Scientist** (Reino Unido) | Ciência, Curiosidades | 🔵 Científica | O RSS recusou o teste automático; tentar de novo na Etapa 1. | https://www.newscientist.com/feed/home/ | ⚠️ |

## Fontes descartadas (por enquanto)

| Fonte | Motivo |
|---|---|
| Reuters | Ótima e neutra (AllSides: Centro), mas o acesso pra programas é pago e caro. Os fatos dela chegam pelas outras fontes. |
| AP (Associated Press) | Mesmo motivo da Reuters. |

---

## Onde conferir as avaliações
- Media Bias/Fact Check (MBFC): https://mediabiasfactcheck.com (ex.: BBC, The Guardian, MIT Technology Review, Ars Technica, DW)
- AllSides: https://www.allsides.com/media-bias (ex.: BBC News, Reuters, Ars Technica)
- Ad Fontes Media: https://adfontesmedia.com
