/* Alterosas: the riches of Minas. Crops, fruit, herds, trees, metals, rocks, gems and energy: their names, colours, figures and maps. */
(function(){
'use strict';
const P=window.P=window.P||{},T=P.T;
/* categories: icon, colour, name, ramp of the maps by municipality, IBGE survey */
P.RCAT=[
 {id:'lav',ic:'corn',c:'#557A18',n:['Crops','Lavouras'],r:'campo',s:'PAM'},
 {id:'fru',ic:'orange',c:'#B9501F',n:['Fruit','Frutas'],r:'industria',s:'PAM'},
 {id:'cri',ic:'cattle',c:'#2C6AA8',n:['Livestock','Criação'],r:'gente',s:'PPM'},
 {id:'mat',ic:'birch',c:'#2B7D3F',n:['Trees','Mata'],r:'natureza',s:'PEVS'},
 {id:'met',ic:'mine',c:'#8F3B2B',n:['Metals','Metais']},
 {id:'roc',ic:'rock',c:'#59627A',n:['Rocks and minerals','Rochas e minerais'],s_:['Rocks','Rochas']},
 {id:'gem',ic:'gem',c:'#7C3C9E',n:['Gems','Pedras preciosas'],s_:['Gems','Gemas']},
 {id:'ene',ic:'bolt',c:'#9A6500',n:['Energy','Energia']},
 {id:'tes',ic:'chest',c:'#0F766E',n:['Treasures','Tesouros']}];
/* farm products: name, icon when it is not the key, other words people may search for */
const FA={lav:{coffee:['Coffee','Café'],corn:['Corn','Milho'],soy:['Soybeans','Soja'],sugarcane:['Sugarcane','Cana-de-açúcar'],beans:['Beans','Feijão'],potato:['Potatoes','Batata'],tomato:['Tomatoes','Tomate'],garlic:['Garlic','Alho'],onion:['Onions','Cebola'],sorghum:['Sorghum','Sorgo'],wheat:['Wheat','Trigo'],cassava:['Cassava','Mandioca','','aipim macaxeira'],sweet_potato:['Sweet potatoes','Batata-doce'],cotton:['Cotton','Algodão'],peanut:['Peanuts','Amendoim'],rice:['Rice','Arroz'],oats:['Oats','Aveia'],sunflower:['Sunflower','Girassol'],annatto:['Annatto','Urucum'],pepper:['Black pepper','Pimenta-do-reino','black_pepper'],tobacco:['Tobacco','Fumo'],cocoa:['Cocoa','Cacau']},
 fru:{orange:['Oranges','Laranja'],tangerine:['Tangerines','Tangerina','','mexerica ponkan'],lemon:['Lemons and limes','Limão'],banana:['Bananas','Banana'],pineapple:['Pineapples','Abacaxi'],avocado:['Avocados','Abacate'],mango:['Mangoes','Manga'],papaya:['Papayas','Mamão'],passionfruit:['Passion fruit','Maracujá'],guava:['Guavas','Goiaba'],grapes:['Grapes','Uva'],peach:['Peaches','Pêssego'],olive:['Olives','Azeitona','','azeite oliva'],persimmon:['Persimmons','Caqui'],fig:['Figs','Figo'],pear:['Pears','Pera'],apple:['Apples','Maçã'],coconut:['Coconuts','Coco-da-baía'],watermelon:['Watermelons','Melancia']},
 cri:{dairy:['Milk','Leite'],cattle:['Cattle','Gado bovino','','boi vaca bovinos'],chickens:['Chickens','Galinhas e frangos','','galinaceos aves'],eggs:['Eggs','Ovos'],pigs:['Pigs','Porcos','','suinos'],horses:['Horses','Cavalos','horse','equinos'],sheep:['Sheep','Ovelhas','','ovinos carneiro'],goats:['Goats','Cabras','','caprinos bode'],buffalo:['Buffalo','Búfalos','','bubalinos'],quail:['Quail','Codornas'],quail_eggs:['Quail eggs','Ovos de codorna'],honey:['Honey','Mel'],tilapia:['Tilapia','Tilápia'],trout:['Trout','Truta'],tambaqui:['Tambaqui','Tambaqui']},
 mat:{eucalyptus_area:['Eucalyptus forest','Floresta de eucalipto','birch'],eucalyptus:['Timber','Madeira em tora'],charcoal:['Charcoal','Carvão vegetal'],pulpwood:['Wood for paper','Madeira para papel','','celulose'],firewood:['Firewood','Lenha'],rubber:['Rubber','Borracha'],pequi:['Pequi','Pequi'],umbu:['Umbu','Umbu'],mangaba:['Mangaba','Mangaba'],palm_heart:['Palm hearts','Palmito','palm'],native_firewood:['Firewood from native land','Lenha nativa','campfire'],native_charcoal:['Charcoal from native land','Carvão nativo','coalcar']}};
/* a colour for each, from which its map takes seven steps of the same hue */
const FC=Object.fromEntries('coffee #7A4B2A corn #B98200 soy #6E8B1F sugarcane #3E8E41 beans #8E3B46 potato #A9743A tomato #CF3A2B garlic #857AA6 onion #A8506E sorghum #B4552D wheat #A9801A cassava #7C5A3C sweet_potato #B0492F cotton #5F88A5 peanut #A5692B rice #7A8B4A oats #9A8344 sunflower #C98200 annatto #C2371F pepper #42464D tobacco #6B6B2A cocoa #5C3222 orange #DB6A00 tangerine #D9541E lemon #7A9600 banana #B98A00 pineapple #A87D12 avocado #4E7A2E mango #CF6D22 papaya #DB5F35 passionfruit #7D3C7E guava #C94F6D grapes #6A3D8F peach #CF6A50 olive #6F7A2A persimmon #CC4F1A fig #6B3A5B pear #7F9429 apple #C0282D coconut #6E5140 watermelon #2F8F4E dairy #3A7EA0 cattle #8A5A44 chickens #C05E2A eggs #B27C3B pigs #C05A77 horses #7A4E2D sheep #74808E goats #857350 buffalo #4B4A52 quail #8F6B3E quail_eggs #8F7F49 honey #C08300 tilapia #2F7F9E trout #3E7C6B tambaqui #3F5F8F eucalyptus_area #2C7A4B eucalyptus #8A5D3B charcoal #3D3D43 pulpwood #9A7048 firewood #9A5A2E rubber #5B6E63 pequi #93820F umbu #558F33 mangaba #B96527 palm_heart #3F8F5F native_firewood #B5512B native_charcoal #5A5450'.split(' ').reduce((a,v,i,s)=>i%2?a:[...a,[v,s[i+1]]],[]));
/* what is counted, by unit */
const WHAT={coffee:['Tonnes harvested','Toneladas colhidas'],cri:['Head','Cabeças'],eucalyptus_area:['Hectares planted','Hectares plantados'],dairy:['Litres a year','Litros por ano'],eggs:['Dozen a year','Dúzias por ano'],quail_eggs:['Dozen a year','Dúzias por ano'],kg:['Kilos a year','Quilos por ano'],m:['Cubic metres a year','Metros cúbicos por ano'],un:['Fruits harvested','Frutos colhidos'],t:['Tonnes a year','Toneladas por ano']};
/* minerals: name, symbol, icon, colour on the map, text */
const MI={met:{
 iron:['Iron','Ferro','Fe','mine','#B5342A','The raw material of steel. The hills of the Iron Quadrangle, around Belo Horizonte, hold the oldest mines; the belt runs north through Conceição do Mato Dentro and Guanhães.','Matéria-prima do aço. As serras do Quadrilátero Ferrífero, em volta de Belo Horizonte, têm as minas mais antigas; a faixa segue para o norte por Conceição do Mato Dentro e Guanhães.'],
 gold:['Gold','Ouro','Au','mine','#BD8400','The metal that gave birth to Ouro Preto, Mariana and Sabará in the 18th century is still mined underground around them, and in a large open pit in Paracatu.','O metal que fez nascer Ouro Preto, Mariana e Sabará no século XVIII ainda sai de minas subterrâneas em volta delas e de uma grande mina a céu aberto em Paracatu.'],
 bauxite:['Bauxite','Bauxita','Al','mine','#DF6A20','The ore of aluminium. It lies on the hilltops of the Zona da Mata, from Miraí to Descoberto, and on the high plain of Poços de Caldas.','O minério do alumínio. Fica no alto dos morros da Zona da Mata, de Miraí a Descoberto, e no planalto de Poços de Caldas.'],
 manganese:['Manganese','Manganês','Mn','mine','#6B4A9E','It makes steel harder and goes into batteries. The hills between Entre Rios de Minas and Conselheiro Lafaiete have been mined for over a century.','Deixa o aço mais duro e entra nas pilhas. Os morros entre Entre Rios de Minas e Conselheiro Lafaiete são minerados há mais de um século.'],
 niobium:['Niobium','Nióbio','Nb','mine','#00838F','A little of it makes steel stronger and lighter. Araxá has the largest niobium mine in the world.','Um pouco dele deixa o aço mais forte e mais leve. Araxá tem a maior mina de nióbio do mundo.'],
 lithium:['Lithium','Lítio','Li','mine','#D81B60','The metal of batteries. It comes from the spodumene and petalite of the Jequitinhonha valley, between Araçuaí and Itinga.','O metal das baterias. Vem do espodumênio e da petalita do vale do Jequitinhonha, entre Araçuaí e Itinga.'],
 tin:['Tin and tantalum','Estanho e tântalo','Sn','mine','#587887','Cassiterite, the ore of tin, comes with tantalum from the pegmatites around São João del-Rei.','A cassiterita, minério do estanho, sai junto com o tântalo dos pegmatitos em volta de São João del-Rei.'],
 zinc:['Zinc and lead','Zinco e chumbo','Zn','mine','#2B6FD6','Zinc keeps steel from rusting. The mines are in Vazante and Paracatu, in the northwest.','O zinco protege o aço da ferrugem. As minas ficam em Vazante e Paracatu, no Noroeste.'],
 nickel:['Nickel and copper','Níquel e cobre','Ni','mine','#2E8E57','Found in few places: Fortaleza de Minas and Liberdade have the largest titles.','Aparecem em poucos lugares: Fortaleza de Minas e Liberdade têm os maiores títulos.'],
 chromium:['Chromium','Cromo','Cr','mine','#779A31','It makes steel stainless. Five of the six titles are around Alvorada de Minas and Serro.','Deixa o aço inoxidável. Cinco dos seis títulos ficam em volta de Alvorada de Minas e do Serro.'],
 titanium:['Titanium','Titânio','Ti','mine','#3E53A4','Used in white paint and light alloys. The titles are in Patrocínio, in Tapira and along the Sapucaí valley.','Usado em tinta branca e em ligas leves. Os títulos ficam em Patrocínio, em Tapira e no vale do Sapucaí.'],
 zirconium:['Zirconium','Zircônio','Zr','mine','#B56BE0','It stands heat and corrosion. Three in four of the country’s titles are in Caldas and Poços de Caldas.','Resiste ao calor e à corrosão. Três em cada quatro títulos do país ficam em Caldas e Poços de Caldas.'],
 beryllium:['Beryl','Berilo','Be','mine','#00A88F','Beryl is the ore of the light metal beryllium, and the mineral of emeralds and aquamarines. It comes from the pegmatites of the northeast and the east.','O berilo é o minério do berílio, metal leve, e o mineral das esmeraldas e águas-marinhas. Sai dos pegmatitos do Nordeste e do Leste de Minas.'],
 uranium:['Uranium','Urânio','U','atom','#8A9500','Brazil’s first uranium mine worked in Caldas. It has been closed since the 1990s and is being cleaned up.','A primeira mina de urânio do Brasil funcionou em Caldas. Está fechada desde os anos 1990 e em recuperação.'],
 rare_earths:['Rare earths','Terras raras','TR','mine','#C2185B','Metals for magnets, motors and screens. There is no mining title yet: companies are studying the Poços de Caldas plateau, Araxá and a large area around Patos de Minas and Presidente Olegário.','Metais de ímãs, motores e telas. Ainda não há título de lavra: empresas estudam o planalto de Poços de Caldas, Araxá e uma área grande em volta de Patos de Minas e Presidente Olegário.']},
roc:{
 limestone:['Limestone','Calcário','','wallstone','#4A92C6','It turns into cement, lime, steel and food for the soil. The same rock holds the caves of Pains, Arcos and Matozinhos.','Vira cimento, cal, aço e corretivo para a lavoura. A mesma rocha guarda as grutas de Pains, Arcos e Matozinhos.'],
 clay:['Clay','Argila','','clay','#C25B2B','For bricks, tiles and furnace linings.','Para tijolos, telhas e revestimento de fornos.'],
 sand:['Sand and gravel','Areia e cascalho','','sand','#B98B1F','The mineral with most titles in the state. It is taken from river beds and banks for building.','O mineral com mais títulos no estado. Sai do leito e das margens dos rios, para construção.'],
 granite:['Ornamental granite','Granito ornamental','','stone','#B2476B','Granites, syenites and other rocks sawn into slabs, above all in the northeast and in the west.','Granitos, sienitos e outras rochas serradas em chapas, sobretudo no Nordeste e no Centro-Oeste de Minas.'],
 gneiss:['Crushed stone','Pedra britada','','gravel','#6B7A85','Gneiss, basalt and diabase crushed for concrete and roads.','Gnaisse, basalto e diabásio moídos para concreto e estradas.'],
 slate:['Slate','Ardósia','','slate','#2F465C','Floors, roofs and table tops. Nearly four in five of Brazil’s titles are in Minas, most of them around Papagaios, Pompéu and Felixlândia.','Pisos, telhados e mesas. Quase quatro em cada cinco títulos do Brasil ficam em Minas, a maioria em volta de Papagaios, Pompéu e Felixlândia.'],
 quartzite:['Quartzite','Quartzito','','rock','#9C8563','The light stone of floors and pool sides. It comes from São Thomé das Letras and from the Espinhaço range.','A pedra clara de pisos e beiras de piscina. Sai de São Thomé das Letras e da Serra do Espinhaço.'],
 quartz:['Quartz','Quartzo','','quartz','#9A6BD0','It becomes silicon, glass and electronics. The largest title, of 746 km², is on the Serra do Cabral, in Lassance and Francisco Dumont.','Vira silício, vidro e eletrônicos. O maior título, de 746 km², fica na Serra do Cabral, em Lassance e Francisco Dumont.'],
 marble:['Marble','Mármore','','marble','#7295AF','Limestone changed by heat and pressure. The largest title is in Santana de Pirapama.','Calcário transformado por calor e pressão. O maior título fica em Santana de Pirapama.'],
 soapstone:['Soapstone','Pedra-sabão','','pan','#5E8C68','Soft enough to carve: it became the prophets of Aleijadinho and still becomes pans. The titles follow the hills from Ouro Preto to Piranga.','Macia para esculpir: virou os profetas de Aleijadinho e ainda vira panela. Os títulos seguem as serras de Ouro Preto a Piranga.'],
 agalmatolite:['Agalmatolite','Agalmatolito','','powder','#CF7191','A soft stone ground for paint, paper and ceramics. Almost all of Brazil’s titles are in Minas, above all between Pará de Minas and Pitangui.','Pedra macia, moída para tinta, papel e cerâmica. Quase todos os títulos do Brasil ficam em Minas, sobretudo entre Pará de Minas e Pitangui.'],
 graphite:['Graphite','Grafita','C','mine','#2A2F36','The mineral of pencils, brakes and batteries. It comes from Itapecerica, Pedra Azul and Salto da Divisa.','O mineral do lápis, dos freios e das baterias. Sai de Itapecerica, Pedra Azul e Salto da Divisa.'],
 phosphate:['Phosphate','Fosfato','P','mine','#8C6A22','The base of fertilisers. The mines are in the Alto Paranaíba, from Araxá and Tapira to Patos de Minas.','A base dos adubos. As minas ficam no Alto Paranaíba, de Araxá e Tapira a Patos de Minas.'],
 potash:['Potassium rock','Rocha potássica','K','mine','#2E9A74','Green rock rich in potassium, ground to feed the soil, from São Gotardo and Serra da Saudade. There is more on the Poços de Caldas plateau.','Rocha verde rica em potássio, moída para adubar a terra, em São Gotardo e Serra da Saudade. Há mais no planalto de Poços de Caldas.'],
 kaolin:['Kaolin','Caulim','','kaolin','#C97C5C','White clay for porcelain and paper, from the Zona da Mata and the Espinhaço range.','Argila branca da porcelana e do papel, na Zona da Mata e na Serra do Espinhaço.'],
 feldspar:['Feldspar','Feldspato','','feldspar','#B07A86','It goes into glass and into the glaze of ceramics. It comes from the pegmatites of the Jequitinhonha valley.','Entra no vidro e no esmalte das cerâmicas. Sai dos pegmatitos do vale do Jequitinhonha.'],
 kyanite:['Kyanite','Cianita','','kyanite','#2447C9','A blue mineral that stands great heat, used to line furnaces. All of Brazil’s titles are in Minas.','Mineral azul que aguenta muito calor, usado para revestir fornos. Todos os títulos do Brasil ficam em Minas.'],
 water:['Mineral water','Água mineral','','bottle','#1B9CC4','From the springs of Caxambu, São Lourenço and Cambuquira to wells all over the state.','Das fontes de Caxambu, São Lourenço e Cambuquira a poços em todo o estado.']},
gem:{
 diamond:['Diamonds','Diamante','','jewel','#2F98C9','Diamonds gave birth to Diamantina in the 18th century. Today Coromandel, Diamantina and Romaria have the largest areas with a title.','O diamante fez nascer Diamantina no século XVIII. Hoje Coromandel, Diamantina e Romaria têm as maiores áreas com título.'],
 emerald:['Emerald','Esmeralda','','emerald','#118A48','Green beryl. The titles are in Itabira and Nova Era.','Berilo verde. Os títulos ficam em Itabira e Nova Era.'],
 topaz:['Imperial topaz','Topázio imperial','','topaz','#D87700','From gold to pink. All of Brazil’s topaz titles are around Ouro Preto.','Do dourado ao rosa. Todos os títulos de topázio do Brasil ficam em volta de Ouro Preto.'],
 tourmaline:['Tourmaline','Turmalina','','tourmaline','#D6337C','Green, pink or two colours in one stone, from the pegmatites of the Jequitinhonha and Mucuri valleys.','Verde, rosa ou duas cores na mesma pedra, dos pegmatitos do Jequitinhonha e do Mucuri.'],
 aquamarine:['Aquamarine','Água-marinha','','aquamarine','#1D9FAB','Blue beryl. The largest titles are in Santa Maria de Itabira and Nova Era.','Berilo azul. Os maiores títulos ficam em Santa Maria de Itabira e Nova Era.'],
 alexandrite:['Alexandrite','Alexandrita','','alexandrite','#7A4EC9','It changes colour with the light: green by day, red under a lamp. The titles are in Antônio Dias, Nova Era and Novo Oriente de Minas.','Muda de cor com a luz: verde de dia, vermelha sob a lâmpada. Os títulos ficam em Antônio Dias, Nova Era e Novo Oriente de Minas.'],
 gems:['Other gems','Outras gemas','','gem','#A8443E','Amethyst, garnet, kunzite, chalcedony and titles that only say “coloured stone”.','Ametista, granada, kunzita, calcedônia e títulos que dizem só “pedra corada”.']}};
const EN={
 hydro:['Large dams','Grandes hidrelétricas','hydro','#1F6FA8','Dams of 30 MW or more, those on the state’s borders included.','Usinas de 30 MW ou mais, incluindo as que ficam nas divisas do estado.'],
 pch:['Small dams','Pequenas hidrelétricas','mill','#2A8CB0','Plants between 5 and 30 MW, most of them without a large lake.','Usinas entre 5 e 30 MW, quase sempre sem grande lago.'],
 cgh:['Micro hydro','Micro-hidrelétricas','turbine','#3E9A92','Plants of up to 5 MW. Many light a farm or a factory.','Usinas de até 5 MW. Muitas atendem uma fazenda ou uma fábrica.'],
 solar:['Solar power','Energia solar','solar','#C27A00','The sun of the north turned Janaúba, Arinos, Pirapora and Jaíba into power stations.','O sol do Norte transformou Janaúba, Arinos, Pirapora e Jaíba em usinas.'],
 ethanol:['Ethanol','Etanol','pump','#5E8A1E','Mills that turn sugarcane, and some corn, into fuel. Nearly all of them are in the Triângulo and in the west; Montes Claros has a biodiesel plant.','Usinas que transformam cana, e um pouco de milho, em combustível. Quase todas ficam no Triângulo e no oeste; Montes Claros tem uma usina de biodiesel.'],
 thermal:['Thermal power','Termelétricas','thermal','#B4472F','More than half of the capacity burns sugarcane bagasse; steel mills use the gas of their furnaces. Diesel generators are left out.','Mais da metade da potência vem da queima do bagaço de cana; as siderúrgicas usam o gás dos fornos. Geradores a diesel ficam de fora.']};
/* waterfalls, caves, old sites, protected places and living traditions. pt: points on hexagons; ct: a number per town; st: the towns where a tradition is registered */
const TE={
 falls:['pt','Waterfalls','Cachoeiras','falls','#1F7FA6','The waterfalls of the state’s tourism inventory, each one at its place. Many are on private land: ask before you go in.','As cachoeiras do inventário turístico do estado, cada uma no seu lugar. Muitas ficam em terra particular: pergunte antes de entrar.'],
 caves:['pt','Caves','Cavernas','cave','#7A5A3C','No other state has so many registered caves. Many opened in the limestone around Pains, Arcos and Matozinhos, others in the iron hills of the Quadrilátero.','Nenhum outro estado tem tantas cavernas no cadastro nacional. Muitas se abriram no calcário, em volta de Pains, Arcos e Matozinhos; outras, nas serras de ferro do Quadrilátero.'],
 geosites:['pt','Geological sites','Sítios geológicos','trilobite','#8A6D1B','Rocks and fossils that tell the story of the Earth, on the list of the Geological Survey of Brazil.','Rochas e fósseis que contam a história da Terra, no cadastro do Serviço Geológico do Brasil.'],
 archaeology:['pt','Archaeological sites','Sítios arqueológicos','arrowhead','#A44A2F','Painted shelters, old villages and ruins registered by IPHAN. The map shows the hexagon, not the exact spot. The law protects them: look, and leave all as it is.','Abrigos pintados, aldeias antigas e ruínas registrados pelo Iphan. O mapa mostra o hexágono, não o ponto exato. São protegidos por lei: veja e deixe tudo como está.'],
 protected:['ct','Protected places','Lugares tombados','barroco','#A63A2B','Buildings, town centres and landscapes that the town, the state or the country protects by law.','Imóveis, centros históricos e paisagens que o município, o estado ou a União protege por lei.'],
 folia:['st','Folias','Folias de Minas','crown','#B4552D','Groups that go from house to house singing for the Three Kings, the Holy Spirit or a saint. State heritage.','Grupos que vão de casa em casa cantando aos Santos Reis, ao Divino ou a um santo. Patrimônio do estado.'],
 congado:['st','Congado','Congados e reinados','drum','#8E3B8E','Drums, crowns and flags for Our Lady of the Rosary, a tradition of the Black brotherhoods of Minas. State and national heritage.','Tambores, coroas e bandeiras para Nossa Senhora do Rosário, tradição das irmandades negras de Minas. Patrimônio do estado e do Brasil.'],
 viola:['st','Viola','Violas de Minas','guitar','#7A4E2D','The ten-string guitar of the countryside: how it is made and how it is played. State heritage.','A viola de dez cordas: o jeito de fazer e o jeito de tocar. Patrimônio do estado.'],
 capoeira:['st','Capoeira','Capoeira','kick','#2F7D5B','Towns with capoeira circles or masters on the register. National heritage.','Municípios com roda ou mestre de capoeira no registro. Patrimônio do Brasil.'],
 cooking:['st','Mineiro cooking','Cozinha mineira','stew','#B03A2E','The kitchens of corn and cassava, from the wood stove to the backyard. State heritage.','As cozinhas do milho e da mandioca, do fogão a lenha ao quintal. Patrimônio do estado.'],
 bands:['st','Marching bands','Bandas de música','tuba','#A9780A','The town bands that play at feasts and processions. State heritage.','As bandas das cidades, que tocam nas festas e procissões. Patrimônio do estado.'],
 cheesemaking:['st','Artisanal cheesemaking','Fazer queijo artesanal','cheese','#C08300','The way of making Minas artisanal cheese, from raw milk. State and national heritage, on UNESCO’s list since 2024.','O modo de fazer o queijo Minas artesanal, de leite cru. Patrimônio do estado e do Brasil, na lista da Unesco desde 2024.'],
 clay_art:['st','Clay art','Arte em barro','doll','#B5512B','The dolls, jars and figures of the Jequitinhonha valley. State heritage.','As bonecas, moringas e figuras do vale do Jequitinhonha. Patrimônio do estado.'],
 everlastings:['st','Everlasting flowers','Sempre-vivas','flowers','#A8506E','The pickers of everlasting flowers on the Espinhaço range, and the way they farm. State heritage.','As apanhadoras de sempre-vivas da Serra do Espinhaço e o seu jeito de plantar. Patrimônio do estado.'],
 bells:['st','Bell ringing','Toque dos sinos','bell','#5D6B7A','In the old gold towns the bells still talk: each ring says who died or which feast is coming. National heritage.','Nas antigas cidades do ouro, os sinos ainda falam: cada toque diz quem morreu ou que festa vem. Patrimônio do Brasil.'],
 forro:['st','Forró','Forró','accordion','#C2416B','Accordion, triangle and drum. Towns where the roots of forró are registered. National heritage.','Sanfona, triângulo e zabumba. Municípios onde as matrizes do forró estão registradas. Patrimônio do Brasil.']};
const TS={bands:'band',clay_art:'clay',everlastings:'everlasting'};
/* the kind of mine marker that belongs to a mineral */
const ORE={uranium_closed:'uranium',tantalum:'tin',slate:'slate',gems:'gems',diamond:'diamond'};
P.oreOf=t=>ORE[t]||t;

const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},hexOf=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join(''),mix=(h,w,k)=>{const a=rgb(h),b=rgb(w);return hexOf(a.map((v,i)=>v+(b[i]-v)*k))};
/* seven steps, light to dark, in the hue of a colour (OKLCH: equal steps of lightness for every hue) */
const lin=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4},gam=v=>255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055),steps=h=>{const[r,g,b]=rgb(h).map(lin),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b),A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s,C=Math.max(.03,Math.min(.17,Math.hypot(A,B))),H=Math.atan2(B,A);
  return[[.955,.24],[.89,.5],[.80,.8],[.70,1],[.585,1.05],[.46,.95],[.335,.75]].map(([L,k])=>{for(let c=C*k;;c*=.94){const a=c*Math.cos(H),b2=c*Math.sin(H),x=(L+.3963377774*a+.2158037573*b2)**3,y=(L-.1055613458*a-.0638541728*b2)**3,z=(L-.0894841775*a-1.291485548*b2)**3,q=[4.0767416621*x-3.3077115913*y+.2309699292*z,-1.2684380046*x+2.6097574011*y-.3413193965*z,-.0041960863*x-.7034186147*y+1.707614701*z];if(q.every(v=>v>-.002&&v<1.002)||c<.004)return hexOf(q.map(v=>Math.max(0,Math.min(255,gam(Math.max(0,v))))))}})};
const UW={t:['tonnes','toneladas','t','t'],l:['litres','litros','litres','litros'],dz:['dozen','dúzias','dozen','dúzias'],un:['fruits','frutos','fruits','frutos'],head:['head','cabeças','head','cabeças'],kg:['kilos','quilos','kg','kg'],'m³':['m³','m³','m³','m³'],ha:['hectares','hectares','ha','ha']};
/* 1564072, t -> 1,56 milhão de t */
P.amount=(f,v,long)=>{const n=v*(f.x||1),w=UW[f.u];return P.short(n)+(P.lang!=='en'&&n>=1e6?' de ':' ')+(long?T(w[0],w[1]):T(w[2],w[3]))};

P.uword=f=>T(UW[f.u][0],UW[f.u][1]);

P.riches=(D,R)=>{
  const K=R.riches,M=D.M,RES=P.RES={},V=D.T;if(!K)return;D.br=K.br;
  /* values of the farm products: 4 planes of bytes */
  const u=K.fv.bytes,n=K.farm.length*M,at=i=>u[i]|u[n+i]<<8|u[2*n+i]<<16|u[3*n+i]<<24;const cat={};for(const c in FA)for(const k in FA[c])cat[k]=c;
  D.farm=K.farm.map((f,j)=>{const v=new Uint32Array(M);for(let m=0;m<M;m++)v[m]=at(j*M+m)>>>0;const c=cat[f.k],q=FA[c][f.k],o=[...v.keys()].filter(m=>v[m]>0).sort((a,b)=>v[b]-v[a]||V.p26[b]-V.p26[a]),C=P.RCAT.find(z=>z.id===c),r={k:f.k,cat:c,kind:'farm',n:[q[0],q[1]],ic:q[2]||f.k,al:q[3]||'',c:FC[f.k]||C.c,u:f.u,x:f.x||1,t:f.t,b:f.b,r:f.r,w:f.w,v,o,ramp:steps(FC[f.k]||C.c),s:'IBGE, '+(f.k==='rubber'||f.k==='palm_heart'?'PAM':C.s)+' 2025',what:WHAT[f.k]||(f.u==='head'?WHAT.cri:f.u==='kg'?WHAT.kg:f.u==='m³'?WHAT.m:f.u==='un'?WHAT.un:c==='lav'||c==='fru'?WHAT.coffee:WHAT.t)};return RES[f.k]=r});
  /* mining titles: one list of hexagons per mineral */
  const b=K.mc.bytes,L=b.length/3;let p=0,c=0,cells=[];const lists=[];for(let i=0;i<L;i++){const d=b[i]|b[L+i]<<8,s=b[2*L+i];if(d===65535){lists.push(cells);cells=[];c=0;continue}c+=d;if(s)cells.push([c,s/50])}
  const mc={};for(const g in MI)for(const k in MI[g])mc[k]=g;const min=Object.fromEntries(K.min.map((q,i)=>[q.k,{...q,cells:lists[i]}]));
  for(const g in MI)for(const k in MI[g]){const q=MI[g][k],z=min[k]||{n:0,km:0,m:[],cells:[]},r=RES[k]={k,cat:g,kind:'min',n:[q[0],q[1]],sym:q[2]||null,ic:q[3],al:'',c:q[4],e:q[5],d:q[6],no:z.n,km:z.km,bn:z.b,m:z.m,cells:z.cells,s:'ANM',pr:K.prod&&K.prod[k]};r.per=K.per&&K.per[k]||null;r.v=new Float32Array(M);for(const[m,a]of z.m)r.v[m]=a;r.o=z.m.map(a=>a[0])}
  /* rare earths: no title yet, but companies study the ground; km2 by town */
  if(K.ree&&RES.rare_earths){const s=RES.rare_earths.sty=new Float32Array(M);for(let i=0;i<K.ree.length;i+=2)s[K.ree[i]]=K.ree[i+1]}
  for(const k in EN){const q=EN[k];RES[k]={k,cat:'ene',kind:'ene',n:[q[0],q[1]],ic:q[2],al:'',c:q[3],e:q[4],d:q[5],s:k==='hydro'||k==='solar'?'ANEEL':k==='ethanol'?'EPE':'IDE-Sisema, ANEEL'}}
  /* treasures */
  const pts=u=>{const f=P.reader(u),L=[];let p=0;while(!f.end())L.push([p+=f(),f()]);return L},tally=S=>{const c=new Map(),v=new Float32Array(M);for(const s of S){const i=P.cellAt(s.x,s.z);if(i>=0)c.set(i,(c.get(i)||0)+1);v[s.m]++}return[[...c],v]};
  for(const k in TE){const q=TE[k],r=RES[k]={k,cat:'tes',kind:'tes',sub:q[0],n:[q[1],q[2]],ic:q[3],al:'',c:q[4],e:q[5],d:q[6],ramp:steps(q[4]),cells:[],v:new Float32Array(M)};
    if(k==='falls'||k==='geosites'){r.sites=D.sites.filter(k==='falls'?s=>s.k==='cach':s=>s.k==='geo'||s.gs);[r.cells,r.v]=tally(r.sites);r.s=k==='falls'?'Secult-MG':'SGB'}
    else if(k==='caves'){r.cells=pts(K.cav.bytes);r.v.set(V.cav);r.s='ICMBio, CANIE'}else if(k==='archaeology'){r.cells=pts(K.arc.bytes);r.v.set(V.arc);r.s='Iphan'}
    else if(k==='protected'){r.v.set(V.her);r.s='Iepha-MG'}else{let p=0;for(const d of K.set[TS[k]||k])r.v[p+=d]=1;r.s='Iepha-MG'}
    r.o=[...r.v.keys()].filter(m=>r.v[m]>0).sort((a,b)=>r.v[b]-r.v[a]||V.p26[b]-V.p26[a]);r.t=r.v.reduce((a,b)=>a+b,0);r.m=r.o.map(m=>[m,r.v[m]])}
  for(const C of P.RCAT)C.L=[...Object.keys(FA[C.id]||{}),...Object.keys(MI[C.id]||{}),...(C.id==='ene'?Object.keys(EN):[]),...(C.id==='tes'?Object.keys(TE):[])].filter(k=>RES[k]).map(k=>RES[k]);
  /* a figure per municipality that the rest of the app can read like any measure */
  for(const r of Object.values(RES)){r.id='r:'+r.k;r.cat_=P.RCAT.find(z=>z.id===r.cat);
    if(r.kind==='farm'){const mk=per=>{const den=per?m=>V.km[m]:()=>1,X=r.o.map(m=>r.v[m]*r.x/den(m)).sort((a,b)=>a-b),nice=v=>{if(v<=0)return 0;const e=10**Math.floor(Math.log10(v)),z=v/e,s=[1,1.5,2,3,4,5,6,8,10];return s.reduce((a,b)=>Math.abs(b-z)<Math.abs(a-z)?b:a)*e},qs=[.1,.3,.5,.7,.85,.95].map(f=>nice(X[Math.floor(f*(X.length-1))]||0));for(let i=1;i<6;i++)if(qs[i]<=qs[i-1])qs[i]=nice(qs[i-1]*1.6);return{id:r.id+(per?':km':''),res:r,n:r.n,l:per?[r.what[0]+' per km² of territory, 2025',r.what[1]+' por km² de território, 2025']:[r.what[0]+', 2025',r.what[1]+', 2025'],num:m=>r.v[m],get:m=>{const v=r.v[m];return v?per?v*r.x/V.km[m]:v:null},f:per?v=>P.num(v,v<10?1:0)+' '+T(UW[r.u][2],UW[r.u][3])+'/km²':v=>P.amount(r,v),t:per?v=>P.num(v,v<10?1:0):v=>P.tiny(v*r.x),bx:qs,b:per?qs:qs.map(v=>v/r.x),ramp:r.ramp,col:r.c,s:r.s}};r.q=mk(0);r.qk=mk(1)}
    else if(r.kind==='tes'){const st=r.sub==='st',X=[...new Set(r.o.map(m=>r.v[m]))].sort((a,b)=>a-b),Q=r.o.map(m=>r.v[m]).sort((a,b)=>a-b),qs=[.3,.5,.7,.82,.92,.98].map(f=>Q[Math.floor(f*(Q.length-1))]||1);for(let i=0;i<6;i++)qs[i]=Math.max(qs[i],i?qs[i-1]+1:2);r.q={id:r.id,res:r,n:r.n,l:st?['Towns where it is registered, 2026','Municípios com registro, 2026']:['Number in each town, 2026','Quantidade em cada município, 2026'],...(st?{}:{num:m=>r.v[m]||null}),get:m=>r.v[m]||null,f:v=>P.int(v),t:v=>P.int(v),b:qs,bx:qs,ramp:r.ramp,col:r.c,s:r.s}}
    else if(r.kind==='min')r.q={id:r.id,res:r,n:r.n,l:['Area with a mining title in force, December 2026','Área com título de lavra em vigor, dezembro de 2026'],num:m=>r.v[m]||null,get:m=>r.v[m]||null,f:v=>v<.05?T('under ','menos de ')+P.num(.1,1)+' km²':P.num(v,v<10?1:0)+' km²',t:v=>v<.05?'<'+P.num(.1,1)+' km²':P.num(v,v<10?1:0)+' km²',col:r.c,s:'ANM, SIGMINE'}}
  /* top ten in Minas, by municipality */
  D.ranks=new Map();for(const f of D.farm)f.o.slice(0,10).forEach((m,i)=>{const l=D.ranks.get(m)||[];l.push({f,r:i+1,v:f.v[m]});D.ranks.set(m,l)});for(const l of D.ranks.values())l.sort((a,b)=>a.r-b.r||b.v/b.f.t-a.v/a.f.t);
};
P.resName=r=>T(r.n[0],r.n[1]);
/* one of them: 1 cave, 1 caverna */
const ONE={falls:['waterfall','cachoeira'],caves:['cave','caverna'],geosites:['geological site','sítio geológico'],archaeology:['archaeological site','sítio arqueológico'],protected:['protected place','lugar tombado']};P.resCount=(r,n)=>n===1&&ONE[r.k]?T(...ONE[r.k]):P.resName(r).toLowerCase();
/* the colour of a marker: mines and power plants wear that of what they give */
P.siteColour=s=>{const r=P.RES&&(s.k==='mina'?P.RES[P.oreOf(s.t)]:s.k==='usi'?P.RES[P.plantOf(s)]:null);return r?r.c:P.colour(s.k)};
/* rank of a municipality in a resource, 1 = first; 0 when it has none */
P.resRank=(r,m)=>{if(!r.v||!r.v[m])return 0;if(!r.rk){r.rk=new Uint16Array(P.D.M);let p=0;r.o.forEach((k,i)=>{if(!i||r.v[k]<r.v[r.o[i-1]])p=i+1;r.rk[k]=p})}return r.rk[m]};
/* everything a municipality has: what weighs most in the state comes first */
P.resOf=m=>Object.values(P.RES).filter(r=>r.kind!=='tes'&&r.v&&r.v[m]>0).map(r=>({r,p:P.resRank(r,m),s:r.v[m]/(r.kind==='min'?r.sum||(r.sum=r.v.reduce((a,b)=>a+b,0)):r.t)})).map(q=>({...q,o:q.p<=10&&q.p*2<=q.r.o.length+1?q.p*(q.r.kind==='min'?1.6:1)-Math.min(.5,q.s):99-q.s})).sort((a,b)=>a.o-b.o);
/* sums by region */
P.resRegions=r=>{if(r.rg)return r.rg;const n=P.D.reg.me.length,a=new Float64Array(n);if(r.v)for(let m=0;m<P.D.M;m++)a[P.D.T.me[m]]+=r.v[m];return r.rg=a};
/* any measure by its id, and the one on the map now */
P.active=()=>{const A=P.app;return A.tab==='maps'?P.M[A.meas]:A.tab==='riq'&&A.res&&P.RES[A.res].kind!=='ene'?(A.per==='km'&&P.RES[A.res].qk)||P.RES[A.res].q:null};
P.q=id=>P.M[id]||(/^r:/.test(id)&&P.RES&&Object.hasOwn(P.RES,id.slice(2))?P.RES[id.slice(2)].q:null);

/* ------------------------------------------------ maps */
/* a quiet place inside a municipality, away from the town and from the markers already there */
let CE=null;const cellsOf=m=>{if(!CE){const D=P.D;CE=Array.from({length:D.M},()=>[]);for(let i=0;i<D.N;i++)if(D.own[i]<D.M)CE[D.own[i]].push(i)}return CE[m]};
const spot=(m,used)=>{const D=P.D,V=D.T,L=cellsOf(m),R=Math.sqrt(L.length)*.62;let b=V.cell[m],bs=-1;for(const c of L){if(D.vis[8][c]===17||D.siteAt.has(c)||D.seatAt.has(c))continue;const p=P.centre(c);let d=Math.hypot(p[0]-V.cx[m],p[1]-V.cz[m]);for(const q of used)d=Math.min(d,Math.hypot(p[0]-q[0],p[1]-q[1]));let e=0;for(let k=0;k<6;k++){const j=P.nb(c,k);if(j>=0&&D.own[j]===m)e++}const s=Math.min(d,R)+e*.22+(c*7919%97)/600;if(s>bs){bs=s;b=c}}return P.centre(b)};
/* markers for a category: where each product is grown most */
const SP={};const spots=C=>{if(SP[C.id])return SP[C.id];const O=[],used=new Map();for(let p=0;p<3;p++)for(const r of C.L){const m=r.o[p];if(m==null)continue;let U=used.get(m);if(!U)used.set(m,U=[]);const[x,z]=spot(m,U);U.push([x,z]);O.push({i:'v'+C.id+r.k+p,k:'prod',m,x,z,pr:p?p===1?2:1:3,L:[{k:'prod',ic:r.ic,c:r.c,n:r.n[1],ne:r.n[0],m,res:r.k,place:p+1}]})}return SP[C.id]=O};
/* the largest producer of each farm product, for the maps of the farming theme */
let TOPS=null;P.resTops=()=>TOPS||(TOPS=P.RCAT.filter(c=>['lav','fru','cri'].includes(c.id)).flatMap(c=>spots(c).filter(s=>s.pr===3).map(s=>({...s,i:'t'+s.i,pr:1}))));
/* the map of a category, or of one resource: colour of each hexagon, figures of the towns, markers */
/* markers whose first place is the one asked for; the others of the same spot step back */
const only=(k,ok)=>{const O=[];for(const m of P.D.marks){if(m.k!==k)continue;const L=m.L.filter(ok);if(L.length)O.push(L.length===m.L.length?m:{...m,L})}return O};
/* a mineral seen through its exploration permits: always for those that have no title yet, on request for the others */
P.study=r=>r&&r.kind==='min'&&(P.app.stu||!r.no)&&!!(P.D.deep?P.D.deep.per[r.k]:!r.no);
/* the hexagons to show of a resource */
P.resCells=r=>P.study(r)?P.D.deep?P.D.deep.per[r.k].cells:[]:r.cells.map(c=>c[0]);
P.resMap=(C,r,per)=>{const D=P.D,M=D.M,V=D.T,own=D.own,none=[214,213,204];
  if(C.id==='tes'){if(!r)return{fn:null,nature:1,marks:D.marks.filter(m=>['cach','gruta','geo','hist','fest','arte'].includes(m.k)&&(m.pr>0||m.k==='geo'||m.k==='fest')),dots:1,kinds:['cach','gruta','geo','hist','fest','arte']};
    const full=rgb(r.c),pale=rgb(mix(r.c,'#E4E1D6',.74)),text=m=>r.v[m]?r.q.t(r.v[m]):null;
    if(r.sub==='st')return{fn:i=>{const m=own[i];return m<M?r.v[m]?full:none:null},value:null,marks:[],dots:0,kinds:[]};
    if(r.sub==='ct'){const cols=r.ramp.map(rgb),ix=new Int8Array(M).fill(-1);for(const m of r.o)ix[m]=P.binOf(r.q.b,r.v[m]);return{fn:i=>{const m=own[i];return m<M?ix[m]>=0?cols[ix[m]]:none:null},value:{text,col:m=>r.v[m]?r.ramp[ix[m]]:null},marks:[],dots:0,kinds:[]}}
    const on=new Uint8Array(D.N);for(const[c]of r.cells)on[c]=1;const S=r.sites&&new Set(r.sites);
    return{fn:i=>{const m=own[i];return m>=M?null:on[i]?full:r.v[m]?pale:none},value:S?null:{text,col:m=>r.v[m]?r.c:null},marks:S?(r.gm||(r.gm=D.marks.filter(g=>g.L.some(s=>S.has(s))).map(g=>({...g,L:[{...g.L[0],c:r.c},...g.L.slice(1)]})))):[],dots:1,kinds:S?[...new Set(r.sites.map(s=>s.k))]:[]}}
  if(P.study(r)){const p=D.deep&&D.deep.per[r.k],on=new Uint8Array(D.N),marks=only('mina',s=>P.oreOf(s.t)===r.k);if(p)for(const c of p.cells)on[c]=1;const deep=rgb(mix(r.c,'#FFFFFF',.18)),pale=rgb(mix(r.c,'#E4E1D6',.80));
    return{fn:i=>{const m=own[i];return m>=M?null:on[i]?deep:p&&p.v[m]>0?pale:none},value:p?{text:m=>p.v[m]>=.1?P.num(p.v[m],p.v[m]<10?1:0)+' km²':null,col:m=>p.v[m]>=.1?r.c:null}:null,marks,dots:0,kinds:[]}}
  if(C.id==='ene'){const L=only('usi',s=>!r||P.plantOf(s)===r.k).sort((a,b)=>P.mw(b)-P.mw(a));return{fn:null,nature:1,marks:L,dots:1,kinds:['usi'],extra:1}}
  if(r&&r.kind==='farm'){const q=per==='km'?r.qk:r.q,cols=q.ramp.map(rgb),ix=new Int8Array(M).fill(-1);for(let m=0;m<M;m++){const v=q.get(m);if(v!=null)ix[m]=P.binOf(q.b,v)}
    const marks=r.o.slice(0,10).map((m,i)=>({i:'f'+r.k+i,k:'prod',m,x:V.cx[m],z:V.cz[m],pr:i<3?3:1,seat:1,L:[{k:'prod',c:r.c,ic:r.ic,n:V.n[m],m,rank:i+1}]}));
    return{q,fn:i=>{const m=own[i];return m<M?ix[m]>=0?cols[ix[m]]:none:null},value:{text:m=>ix[m]<0?null:q.t(q.get(m)),col:m=>ix[m]<0?null:q.ramp[ix[m]]},marks,dots:0,kinds:[]}}
  if(!r&&C.L[0].kind==='farm')return{fn:null,nature:1,marks:spots(C),dots:0,kinds:[]};
  /* minerals: a pale tint for the municipality, full colour for the hexagons with a title */
  const L=r?[r]:C.L.filter(x=>x.cells.length),big=new Float32Array(D.N),who=new Int8Array(D.N).fill(-1),tb=new Float32Array(M),tw=new Int8Array(M).fill(-1);
  L.forEach((x,j)=>{for(const[c,s]of x.cells)if(s>big[c]){big[c]=s;who[c]=j}for(let m=0;m<M;m++)if(x.v[m]>tb[m]){tb[m]=x.v[m];tw[m]=j}});
  const pale=L.map(x=>rgb(mix(x.c,'#E4E1D6',.74))),mid=L.map(x=>rgb(mix(x.c,'#FFFFFF',.30))),full=L.map(x=>rgb(x.c));
  const marks=only('mina',s=>r?P.oreOf(s.t)===r.k:P.RES[P.oreOf(s.t)]&&P.RES[P.oreOf(s.t)].cat===C.id);
  return{q:r?r.q:null,fn:i=>{const m=own[i];if(m>=M)return null;const w=who[i];return w>=0?(big[i]>=1.2?full[w]:mid[w]):tw[m]>=0?pale[tw[m]]:none},value:r?{text:m=>r.v[m]?r.q.t(r.v[m]):null,col:m=>r.v[m]?r.c:null}:null,marks,dots:0,kinds:[]}};
P.palest=r=>[mix(r.c,'#E4E1D6',.74),mix(r.c,'#FFFFFF',.30),r.c];
/* power plants */
P.plantOf=s=>s.t==='hydro'||!s.t?s.v>=30?'hydro':s.v>5?'pch':'cgh':s.t;P.mw=m=>m.L.reduce((a,s)=>a+(s.v||0),0);
P.plants=k=>P.D.sites.filter(s=>s.k==='usi'&&P.plantOf(s)===k).sort((a,b)=>(b.v||0)-(a.v||0));
P.power=mw=>mw>=1000?P.num(mw/1000,mw>=1e4?1:2)+' GW':mw>0&&mw<1?P.num(mw*1000,0)+' kW':P.num(mw,mw<10?1:0)+' MW';
/* where a resource is, to bring it into view */
P.resBox=r=>{if(r.kind==='tes'&&r.sub!=='pt')return null;let a=1e9,b=1e9,c=-1e9,d=-1e9;const add=(x,z)=>{a=Math.min(a,x);b=Math.min(b,z);c=Math.max(c,x);d=Math.max(d,z)};if(r.cells)for(const i of P.resCells(r)){const p=P.centre(i);add(p[0],p[1])}if(r.kind==='min'&&!r.cells.length)for(const m of P.D.marks)if(m.k==='mina'&&m.L.some(s=>P.oreOf(s.t)===r.k))add(m.x,m.z);return c<a?null:[a,b,c,d]};
})();
