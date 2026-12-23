# Credits and terms

The code and the original artwork (ground textures and little models) are under the [MIT licence](LICENSE). Everything below belongs to its authors and keeps their terms. Check those terms before you reuse the data elsewhere.

**Rivers, roads and railways are for non-commercial use only.** They come from the Global Map of Brazil © ISCGM/IBGE, which is free with this acknowledgement; commercial use needs permission from IBGE. They are in `data/lines.json`, and `art/water.png` and the river courses in `data/world.json` were made from them.

## Data

| What | Producer | How it was read |
| --- | --- | --- |
| Population 2026; crops, herds and forest products 2025 (PAM, PPM, PEVS), 68 products in all 853 municipalities; GDP 2023 and by sector 2021; wages, companies and other organisations 2024 (CEMPRE, tables 9509 and 9528) | IBGE | [IBGE's own services](https://sidra.ibge.gov.br/) |
| Mining titles in force and exploration permits, December 2026: outlines, substances and holders | National Mining Agency (ANM), SIGMINE | [ANM's own map service](https://geo.anm.gov.br/arcgis/rest/services/SIGMINE/dados_anm/MapServer) |
| Mining dams, December 2026; mines of critical and strategic minerals, 2025 | ANM | ANM's map services: [dams](https://geo.anm.gov.br/arcgis/rest/services/Producao/Barragens_Dashboard_Publico/MapServer), [mines](https://geo.anm.gov.br/arcgis/rest/services/PEM_Minas_MinCriticos2025_v1/MapServer) |
| Mineral output 2024 and 2025, shares of Brazil | ANM | [Sumário Mineral Brasileiro 2026](https://www.gov.br/anm/pt-br/assuntos/economia-mineral/publicacoes/sumario-mineral/sumario-mineral-brasileiro-2026/sumario-mineral-2026-pt-completo-compactado.pdf) and [Anuário Mineral Brasileiro 2025](https://www.gov.br/anm/pt-br/assuntos/economia-mineral/publicacoes/anuario-mineral/anuario-mineral-brasileiro/amb_metalicos__rev_2.pdf) |
| Power plants | ANEEL | [Generation register, SIGA](https://www.gov.br/aneel/pt-br/centrais-de-conteudos/relatorios-e-indicadores/geracao), December 2026; small hydro and thermal plants from [IDE-Sisema](https://idesisema.meioambiente.mg.gov.br/) |
| Ethanol and biodiesel plants | EPE, with data of ANP | [EPE's web map](https://gisepeprd2.epe.gov.br/WebMapEPE/) |
| Accounts of the 853 town halls, 2025 | National Treasury, Siconfi | [Treasury's open service](https://siconfi.tesouro.gov.br/) |
| Protected places and living traditions, 2026 | Iepha-MG | [Lists of the state's heritage programme](https://www.mg.gov.br/iepha), PDF files |
| Waterfalls, sights and their heights, December 2026 | State department of culture and tourism of Minas Gerais | [Portal Minas Gerais](https://www.minasgerais.com.br/), public pages of each town |
| Caves; archaeological sites; geological sites | ICMBio, CANIE; IPHAN; Geological Survey of Brazil, GEOSSIT | Public map services; archaeological sites only by hexagon |
| Buildings protected by the state; public aerodromes; peaks | Iepha-MG; DECEA; Fundação João Pinheiro and IBGE | Layers of [IDE-Sisema](https://idesisema.meioambiente.mg.gov.br/), the environmental map of the state of Minas Gerais |
| Infant mortality, names of the people | IBGE Cidades | [IBGE's own service](https://cidades.ibge.gov.br/brasil/mg/panorama) |
| School scores, IDEB 2025 | INEP | IBGE Cidades |
| Census 2022 | IBGE | Final results on income, schooling, work and moves, from [SIDRA](https://sidra.ibge.gov.br/); address register, [CNEFE](https://ftp.ibge.gov.br/Cadastro_Nacional_de_Enderecos_para_Fins_Estatisticos/); census tracts and population grid, through IPEA's [censobr](https://github.com/ipeaGIT/censobr) and [geobr](https://github.com/ipeaGIT/geobr) |
| Limits, regions, districts, biomes, parks, Indigenous and Quilombola lands | IBGE, MMA, FUNAI, INCRA | IPEA's [geobr](https://github.com/ipeaGIT/geobr) |
| Students, higher education census 2025 | INEP | [INEP's open data](https://www.gov.br/inep/pt-br/areas-de-atuacao/pesquisas-estatisticas-e-indicadores/censo-da-educacao-superior) |
| Master's and doctoral students 2024 | CAPES | [CAPES open data](https://dadosabertos.capes.gov.br/) |
| Municipal development index (IFDM) 2023 | Firjan | [IFDM](https://www.firjan.com.br/ifdm/), edition of 2025 |
| Human development and life expectancy 2010 | UNDP, IPEA, Fundação João Pinheiro: Atlas Brasil | Copy in [IDHM](https://github.com/mauriciocramos/IDHM) |
| Museums 2026, with address, subject and entrance | Ibram, MuseusBR | [National museum register](https://cadastro.museus.gov.br/); weekly hours from the copy in [Mouseion](https://github.com/rodrigosqrt3/Mouseion) |
| Temperature and rainfall, 1981 to 2010 | CHELSA V2.1, Swiss Federal Research Institute WSL (Karger and others, 2017) | [Global grids of 1 km](https://doi.org/10.16904/envidat.228), averaged by hexagon and by municipality |
| Land cover 1985 to 2025 | MapBiomas, Collection 11 | Totals by municipality by Marcos Cardoso, in [dashboard-mapbiomas-solo](https://github.com/CardosoMvs/dashboard-mapbiomas-solo) |
| Rivers, roads, railways | [Global Map of Brazil](https://github.com/globalmaps/gmbr10) © ISCGM/IBGE | The project's files |
| Relief | [Global Map, Global version, Version 2](https://github.com/globalmaps/gm_el_v2_west) | The project's files |
| Tree cover | [Vegetation (Percent Tree Cover), Global version, Version 2](https://github.com/globalmaps/gm_ve_v2) © Geospatial Information Authority of Japan, Chiba University and Collaborating Organizations | The project's files |
| Land cover by satellite | [Global Land Cover by National Mapping Organizations: GLCNMO Version 3](https://github.com/globalmaps/gm_lc_v3) © Geospatial Information Authority of Japan, Chiba University and Collaborating Organizations | The project's files |

Every place on the map names its own source page. The whole list, about 250 pages, is in [data/sources.json](data/sources.json) and in the map, under **Sources and method**. Some birthplaces were found only on Wikipedia, and their page says so.

MapBiomas data are under [CC BY](https://brasil.mapbiomas.org/en/termos-de-uso/) and ask for this citation: MapBiomas – Collection 11 of the annual series of Maps of Land Cover and Use of Brazil, accessed on 22 December 2026 through the link: https://github.com/CardosoMvs/dashboard-mapbiomas-solo

## Icons and letters

- Icons by Delapouite, Lorc, Skoll, Rihlsul, Caro Asercion, Pierre Leducq, Lord Berandas, Quoting, Sbed, Zeromancer, Cathelineau, John Redman, Badges and Faithtoken, from [game-icons.net](https://game-icons.net), under [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). They were turned into single paths and recoloured, and some were changed. Others were drawn for this map.
- Interface icons: [Phosphor Icons](https://phosphoricons.com), MIT licence (same wording as in [LICENSE](LICENSE)), copyright (c) 2023 Phosphor Icons.
- Letters: Grenze, Barlow, Barlow Condensed and IM FELL DW Pica, SIL Open Font License, in [fonts/LICENSE.txt](fonts/LICENSE.txt).
