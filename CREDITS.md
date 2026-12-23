# Credits and terms

The code and the original artwork (ground textures and little models) are under the [MIT licence](LICENSE). Everything below belongs to its authors and keeps their terms. Check those terms before you reuse the data elsewhere.

**Rivers, roads and railways are for non-commercial use only.** They come from the Global Map of Brazil © ISCGM/IBGE, which is free with this acknowledgement; commercial use needs permission from IBGE. They are in `data/lines.json`, and `art/water.png` and the river courses in `data/world.json` were made from them.

## Data

| What | Producer | How it was read |
| --- | --- | --- |
| Population 2026; crops, herds and forest products 2025 (PAM, PPM, PEVS), 68 products in all 853 municipalities; GDP 2023 | IBGE | IBGE's own pages and services |
| Mining titles in force, December 2026 | National Mining Agency (ANM), SIGMINE | [ANM's own map service](https://geo.anm.gov.br/arcgis/rest/services/SIGMINE/dados_anm/MapServer); the areas were read from pictures of the map |
| Mineral output 2024 and 2025, shares of Brazil | ANM | [Sumário Mineral Brasileiro 2026](https://www.gov.br/anm/pt-br/assuntos/economia-mineral/publicacoes/sumario-mineral/sumario-mineral-brasileiro-2026/sumario-mineral-2026-pt-completo-compactado.pdf) and [Anuário Mineral Brasileiro 2025](https://www.gov.br/anm/pt-br/assuntos/economia-mineral/publicacoes/anuario-mineral/anuario-mineral-brasileiro/amb_metalicos__rev_2.pdf) |
| Power plants | ANEEL | [Generation register, SIGA](https://www.gov.br/aneel/pt-br/centrais-de-conteudos/relatorios-e-indicadores/geracao), December 2026; small hydro and thermal plants from [IDE-Sisema](https://idesisema.meioambiente.mg.gov.br/) |
| Buildings protected by the state; public aerodromes; peaks | Iepha-MG; DECEA; Fundação João Pinheiro and IBGE | Layers of [IDE-Sisema](https://idesisema.meioambiente.mg.gov.br/), the environmental map of the state of Minas Gerais |
| Wages 2024, infant mortality, names of the people | IBGE Cidades | [IBGE's own service](https://cidades.ibge.gov.br/brasil/mg/panorama) |
| School scores, IDEB 2025 | INEP | IBGE Cidades |
| Census 2022 | IBGE | Census tracts and population grid, through IPEA's [censobr](https://github.com/ipeaGIT/censobr) and [geobr](https://github.com/ipeaGIT/geobr) |
| Limits, regions, districts, biomes, parks, Indigenous and Quilombola lands | IBGE, MMA, FUNAI, INCRA | IPEA's [geobr](https://github.com/ipeaGIT/geobr) |
| GDP by sector 2021 | IBGE | Copy in [financas_municipais](https://github.com/cleitonfranco74/financas_municipais) |
| Companies and other organisations 2024 (CEMPRE, table 9528) | IBGE | Copy in [economia-criativa-brasil](https://github.com/sgtmaninho/economia-criativa-brasil) (code MIT, data CC BY 4.0) |
| Students, higher education census 2025 | INEP | Copy in [observatorio-educacao-superior](https://github.com/esidiao/observatorio-educacao-superior) |
| Human development, life expectancy, inequality, degrees 2010 | UNDP, IPEA, Fundação João Pinheiro: Atlas Brasil | Copy in [IDHM](https://github.com/mauriciocramos/IDHM) |
| Museums 2026, with subject, entrance and opening hours | Ibram, MuseusBR | Copy in [Mouseion](https://github.com/rodrigosqrt3/Mouseion) |
| Land cover 1985 to 2025 | MapBiomas, Collection 11 | Totals by municipality by Marcos Cardoso, in [dashboard-mapbiomas-solo](https://github.com/CardosoMvs/dashboard-mapbiomas-solo) |
| Rivers, roads, railways | [Global Map of Brazil](https://github.com/globalmaps/gmbr10) © ISCGM/IBGE | The project's files |
| Relief | [Global Map, Global version, Version 2](https://github.com/globalmaps/gm_el_v2_west) | The project's files |
| Tree cover | [Vegetation (Percent Tree Cover), Global version, Version 2](https://github.com/globalmaps/gm_ve_v2) © Geospatial Information Authority of Japan, Chiba University and Collaborating Organizations | The project's files |
| Land cover by satellite | [Global Land Cover by National Mapping Organizations: GLCNMO Version 3](https://github.com/globalmaps/gm_lc_v3) © Geospatial Information Authority of Japan, Chiba University and Collaborating Organizations | The project's files |

Every place on the map names its own source page. The whole list, about 260 pages, is in [data/sources.json](data/sources.json) and in the map, under **Sources and method**. Some birthplaces were found only on Wikipedia, and their page says so.

MapBiomas data are under [CC BY](https://brasil.mapbiomas.org/en/termos-de-uso/) and ask for this citation: MapBiomas – Collection 11 of the annual series of Maps of Land Cover and Use of Brazil, accessed on 22 December 2026 through the link: https://github.com/CardosoMvs/dashboard-mapbiomas-solo

## Icons and letters

- Icons by Delapouite, Lorc, Skoll, Rihlsul, Caro Asercion, Pierre Leducq, Lord Berandas, Quoting, Sbed, Zeromancer, Cathelineau, John Redman, Badges and Faithtoken, from [game-icons.net](https://game-icons.net), under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). They were turned into single paths and recoloured, and some were changed. Others were drawn for this map.
- Interface icons: [Phosphor Icons](https://phosphoricons.com), MIT licence (same wording as in [LICENSE](LICENSE)), copyright (c) 2023 Phosphor Icons.
- Letters: Grenze, Barlow, Barlow Condensed and IM FELL DW Pica, SIL Open Font License, in [fonts/LICENSE.txt](fonts/LICENSE.txt).
