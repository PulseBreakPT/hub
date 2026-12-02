RS = "https://www.rockstargames.com/VI/only-in-leonida"
PS = "https://www.playstation.com/en-us/games/grand-theft-auto-vi/"
T2 = "https://taketwointeractivesoftwareinc.gcs-web.com/news-releases/news-release-details/rockstar-games-announces-grand-theft-auto-vi-now-available/"
PSB = "https://blog.playstation.com/2026/11/18/grand-theft-auto-vi-launches-tomorrow-november-19/"
CAST = "https://www.gamesradar.com/games/grand-theft-auto/gta-6-characters-cast/"
TROPH = ["https://www.gtabase.com/articles/gta-6/gta-6-achievements-trophies-list-ps5-xbox-series", "https://www.gamesradar.com/games/grand-theft-auto/gta-6-trophy-achievement-list/"]
MISS = ["https://www.polygon.com/gta-6-mission-chapter-list-how-many/", "https://www.pcgamer.com/games/grand-theft-auto/gta-6-mission-list/"]
CHEAT = ["https://whofinished.com/en/guides/gta-6-cheat-codes", "https://gta6basecamp.com/guides/gta-6-cheats/"]
COL = ["https://mobalytics.gg/gamebase/guides/grand-theft-auto-6-all-collectibles", "https://thetab.com/2026/11/26/a-full-list-of-every-collectable-in-gta-6-from-street-art-to-cards-and-meditations"]
REQ = "https://vicelegend.com/en/guide/collectibles"
GANG = ["https://www.keengamer.com/articles/guides/how-to-rob-illegal-operations-in-gta-6-all-9-gangs-and-the-pest-control-trophy/", "https://gtavimaps.com/guides/gang-operations/"]
WEAP = "https://www.gadgets360.com/games/features/gta-6-weapons-guide-full-list-of-all-guns-and-items-available-in-game-12367875"
CONF = "https://www.gta6everything.com/confirmed"

CATEGORIES = [
    {"slug": "personagens", "title": "Personagens", "kicker": "Elenco", "image": "duo", "layout": "poster", "blurb": "Os protagonistas e o elenco de Leonida, segundo os perfis oficiais."},
    {"slug": "veiculos-armas", "title": "Veículos e Armas", "kicker": "Garagem & arsenal", "image": "car", "layout": "accordion", "blurb": "Veículos confirmados e o arsenal disponível em Leonida."},
    {"slug": "missoes", "title": "Missões", "kicker": "História", "image": "crew", "layout": "chapters", "blurb": "93 missões principais divididas em cinco capítulos."},
    {"slug": "propriedades", "title": "Propriedades", "kicker": "Negócios & esconderijos", "image": "property", "layout": "media", "blurb": "Negócios, esconderijos e garagens."},
    {"slug": "vestuario", "title": "Vestuário e Personalização", "kicker": "Estilo", "image": "style", "layout": "media", "blurb": "Roupa, cabelo, tatuagens e personalização."},
    {"slug": "gangues", "title": "Gangues e Organizações", "kicker": "Submundo", "image": "crew", "layout": "gangs", "blurb": "Nove grupos criminosos e 39 operações ilegais."},
    {"slug": "fauna", "title": "Animais e Vida Selvagem", "kicker": "Natureza", "image": "wild", "layout": "counters", "blurb": "255 entradas de fauna no compêndio do jogo."},
    {"slug": "colecionaveis", "title": "Colecionáveis", "kicker": "Exploração", "image": "boat", "layout": "counters", "blurb": "Cartas, WAiNK, flamingos, acrobacias e muito mais."},
    {"slug": "trofeus", "title": "Troféus e Conquistas", "kicker": "55 troféus", "image": "hero", "layout": "tracklist", "blurb": "1 Platina, 2 Ouro, 6 Prata e 46 Bronze."},
    {"slug": "guias", "title": "Guias e Cheats", "kicker": "Ajuda", "image": "guide", "layout": "guides", "blurb": "Códigos verificados e guias essenciais."},
]

REGIONS = [
    {"slug": "mount-kalaga", "title": "Mount Kalaga National Park", "x": 47, "y": 17, "summary": "Parque nacional no norte de Leonida: trilhos, montanha e natureza selvagem."},
    {"slug": "port-gellhorn", "title": "Port Gellhorn", "x": 22, "y": 31, "summary": "Cidade costeira esquecida; o Capítulo 2 começa num motel local."},
    {"slug": "ambrosia", "title": "Ambrosia", "x": 50, "y": 40, "summary": "Região do interior de Leonida."},
    {"slug": "grassrivers", "title": "Grassrivers", "x": 52, "y": 70, "summary": "Pântanos e zonas húmidas, lar de jacarés e aves aquáticas."},
    {"slug": "vice-city", "title": "Vice City", "x": 72, "y": 74, "summary": "A metrópole de Leonida: Ocean Beach, vida noturna e Only Raw Records."},
    {"slug": "leonida-keys", "title": "Leonida Keys", "x": 50, "y": 88, "summary": "Cadeia de ilhas onde vivem Jason e Brian Heder."},
]


def e(category, slug, title, subtitle, summary, image, sources, verified="oficial", **kw):
    return {"category": category, "slug": slug, "title": title, "subtitle": subtitle, "summary": summary,
            "image": image, "sources": sources if isinstance(sources, list) else [sources], "verified": verified, **kw}


CHARACTERS = [
    e("personagens", "jason-duval", "Jason Duval", "Protagonista", "Ex-militar que trabalha para traficantes locais nas Keys. Procura uma vida mais fácil — e talvez Lucia seja a sua saída.", "duo", [RS, CAST], region="leonida-keys", facts=[["Voz", "Dylan Rourke"], ["Base", "Leonida Keys"], ["Papel", "Protagonista jogável"]]),
    e("personagens", "lucia-caminos", "Lucia Caminos", "Protagonista", "Acabada de sair da Leonida Penitentiary, Lucia está determinada a não voltar. Aprendeu com o pai a lutar desde cedo.", "duo", [RS, CAST], region="vice-city", facts=[["Voz", "Manni L. Perez"], ["Origem", "Leonida Penitentiary"], ["Papel", "Protagonista jogável"]]),
    e("personagens", "cal-hampton", "Cal Hampton", "Amigo de Jason", "Amigo e associado de Jason que passa o tempo a monitorizar as comunicações da Guarda Costeira.", "guide", [RS, CAST], region="leonida-keys", facts=[["Voz", "Bobby Moynihan"], ["Ligação", "Jason Duval"]]),
    e("personagens", "boobie-ike", "Boobie Ike", "Empresário de Vice City", "Lenda local de Vice City com negócios no imobiliário, num strip club e na editora Only Raw Records.", "property", [RS, CAST], region="vice-city", facts=[["Voz", "Mike Forbs"], ["Negócios", "Imobiliário, strip club, Only Raw Records"]]),
    e("personagens", "dre-quan-priest", "Dre'Quan Priest", "Magnata da música", "Sócio de Boobie na Only Raw Records, à procura do próximo grande nome do rap.", "property", [RS, CAST], region="vice-city", facts=[["Voz", "Naiqui Macabroad"], ["Editora", "Only Raw Records"]]),
    e("personagens", "real-dimez", "Real Dimez", "Duo de rap", "Bae-Luxe e Roxy, duo de rap assinado com a Only Raw Records.", "style", [RS, CAST], region="vice-city", facts=[["Membros", "Bae-Luxe e Roxy"], ["Vozes", "Hood Brat e Krissy Celess"], ["Editora", "Only Raw Records"]]),
    e("personagens", "raul-bautista", "Raul Bautista", "Assaltante veterano", "Ladrão de bancos experiente à procura de talento para a sua equipa.", "crew", [RS], region="vice-city", facts=[["Especialidade", "Assaltos a bancos"]]),
    e("personagens", "brian-heder", "Brian Heder", "Contrabandista veterano", "Contrabandista das Keys que arrenda uma propriedade a Jason. Casado com Lori.", "boat", [RS, CAST], region="leonida-keys", facts=[["Voz", "Stephen Root"], ["Base", "Leonida Keys"]]),
]

VEHICLES = [
    ("95-grotti-cheetah", "'95 Grotti Cheetah", "Desportivo", "Incluído na Ultimate Edition.", "car", PS),
    ("67-vapid-dominator-buggy", "'67 Vapid Dominator Buggy", "Buggy", "Incluído na Ultimate Edition.", "car", PS),
    ("vapid-ganado", "Vapid Ganado", "Carro", "Veículo confirmado em Leonida.", "car", CONF),
    ("vapid-ganado-retro-build", "Vapid Ganado Retro Build", "Carro", "Versão retro do Ganado, incluída na Ultimate Edition.", "car", PS),
    ("dinka-enduro", "Dinka Enduro", "Mota", "Mota confirmada em Leonida.", "boat", CONF),
    ("shitzu-squalo", "Shitzu Squalo", "Embarcação", "Incluída na Ultimate Edition.", "boat", PS),
    ("rhino", "Rhino", "Tanque", "Usar o Rhino desbloqueia o troféu Challenging Tank.", "car", TROPH[0]),
]
WEAPONS = [
    ("girardi-es9", "Girardi ES9", "Pistola", "Tem variante personalizada na Ultimate Edition.", PS),
    ("klose-k17", "Klose K17", "Pistola", "Tem variante personalizada na Ultimate Edition.", PS),
    ("hawk-little-morgan-revolvers", "Hawk & Little Morgan Revolvers", "Revólveres", "Par de revólveres incluído na Ultimate Edition.", PS),
    ("scorpio-nipper-38", "Scorpio Nipper .38", "Arma de fogo", "Arma disponível em Leonida.", WEAP),
    ("wortham-w-10", "Wortham W-10", "Arma de fogo", "Arma disponível em Leonida.", WEAP),
    ("fortune-son-moreland-850", "Fortune & Son Moreland 850", "Arma de fogo", "Arma disponível em Leonida.", WEAP),
    ("duke-556", "Duke 556", "Arma de fogo", "Arma disponível em Leonida.", WEAP),
    ("hillinger-m306", "Hillinger M306", "Arma de fogo", "Arma disponível em Leonida.", WEAP),
    ("deever-tech-glr40", "Deever Tech GLR40", "Arma de fogo", "Arma disponível em Leonida.", WEAP),
    ("faca-de-caca", "Hunting Knife", "Corpo a corpo", "Faca de caça.", WEAP),
    ("faca-bushcraft", "Bushcraft Knife", "Corpo a corpo", "Faca bushcraft.", WEAP),
]

CHAPTERS = [
    ("capitulo-1-just-like-paradise", "Just Like Paradise", 22, ["Prologue", "Gone Fishing", "Lab Fees", "Discharge Time"], "leonida-keys"),
    ("capitulo-2-paradise-lost", "Paradise Lost", 13, ["What's in the Bag?", "Checking Out"], "port-gellhorn"),
    ("capitulo-3-tits-ass-drug-money", "T**s Ass Drug Money", 26, ["Breakfast Run", "Race Against Yago (perdível)", "The Cartel Heist"], "vice-city"),
    ("capitulo-4-vice-city-baby", "Vice City, Baby!", 25, ["Ocean Beach", "Starting From Zero"], "vice-city"),
    ("capitulo-5-top-of-the-world-ma", "Top Of The World, Ma", 7, ["Bird in the Hand", "The End of the Road"], "vice-city"),
]

PROPERTIES = [
    ("rideout-customs-mod-shop", "Rideout Customs Mod Shop", "Negócio", "Oficina de modificação incluída na Ultimate Edition.", "property", PS),
    ("saras-unisex-salon", "Sara's Unisex Salon", "Negócio", "Salão de cabeleireiro incluído na Ultimate Edition.", "style", PS),
    ("stock-305-clothing-store", "Stock 305 Clothing Store", "Negócio", "Loja de roupa incluída na Ultimate Edition.", "style", PS),
    ("electric-fang-tattoo-parlor", "Electric Fang Tattoo Parlor", "Negócio", "Estúdio de tatuagens incluído na Ultimate Edition.", "property", PS),
    ("jasons-safehouse", "Esconderijo de Jason", "Esconderijo", "Propriedade nas Keys arrendada por Brian Heder; a Ultimate Edition inclui veículos para este esconderijo.", "boat", [RS, PS]),
    ("garagens", "Garagens", "Garagem", "Comprar 8 garagens desbloqueia o troféu Little Boxes.", "car", TROPH),
]
STYLE = [
    ("vice-city-style", "Vice City Style", "Roupa", "Coleção de vestuário incluída na Ultimate Edition.", "style", PS),
    ("goodtime-gear", "Goodtime Gear", "Roupa", "Conjunto de equipamento incluído na Ultimate Edition.", "style", PS),
    ("personalized-weapon-variants", "Variantes de armas personalizadas", "Armas", "Versões personalizadas da Girardi ES9 e da Klose K17 para Jason e Lucia.", "crew", PS),
    ("cabelo-e-tatuagens", "Cabelo e tatuagens", "Aparência", "Sara's Unisex Salon e Electric Fang Tattoo Parlor permitem mudar o visual dos protagonistas.", "property", PS),
    ("perfil-de-acoes", "Ações que mudam o perfil", "Progressão", "O troféu Actions Speak Louder pede 500 ações que alteram o perfil.", "guide", TROPH),
]

GANGS = [
    ("kingfishers", "Kingfishers", ["Fishing Shacks", "Sunrise RV Park", "Manatee Motel"]),
    ("kolts-associates", "Kolts & Associates", ["Kingpin Bowling", "June Warehouse", "La Cascara Motel", "Brooks Boatworks", "Stash House"]),
    ("m7", "M7", ["M7 Compound", "Weed Grow"]),
    ("la-polilla-negra", "La Polilla Negra", ["Palmer Fishing Warehouse", "Watson Bay Safehouse"]),
    ("final-chapter", "Final Chapter", ["Farm Fix Meth Lab", "Biker Hideout", "Hog Stars Garage", "Irons Building Supply"]),
    ("san4san", "San4San", ["Sound4Sond Studio", "La Perle Trap House", "Illegal Sneaker Trade", "JanJak's Garage", "Parlor Apartments"]),
    ("ptt-youngins", "PTT Youngin$", ["Southside Trap House", "Kamar Devon Community Center"]),
    ("guardia-brothers", "The Guardia Brothers", ["Saber Shipping Yard", "Casa Guardia", "Saber Shipping Facility"]),
    ("outros-criminosos", "Outros Criminosos", ["Exotic Animals Front", "Mill Station Radar Base", "Industrial Weed Grow", "Slator Towing Inc", "Leonida Carrier Warehouse", "Cigar Import Front", "Chatfield Storage & Logistics", "Ocean Beach Lab", "Vespucci Mansion", "Gas Station Meth Front", "Walker Farm", "Backroom Weed Front", "Carter Mining Boathouse"]),
]

WILDLIFE = [
    ("compendio-fauna", "Compêndio de fauna", "Total", 255, None, "Todas as entradas de animais registadas no compêndio do jogo."),
    ("animais-de-caca", "Animais de caça", "Caça", 61, None, "Alvos de caça espalhados por Leonida."),
    ("especies-de-peixe", "Espécies de peixe", "Pesca", 35, None, "Espécies capturáveis na pesca."),
    ("animal-unico-bret", "Animal único para Bret", "Caça", 1, 1, "Caçar o animal único pedido por Bret desbloqueia o troféu Fair Game."),
]
COLLECTIBLES = [
    ("cartas-colecionaveis", "Cartas colecionáveis", "Cartas", 18, 15, "480 cartas em 18 coleções (Vice City Flamingos, Narcos, Manatees, Liberty City, Los Santos, entre outras). Conta coleções completas."),
    ("locais-wainк", "Locais WAiNK", "WAiNK", 108, None, "Marcos, curiosidades, esculturas e tags No Flusher digitalizados com a app WAiNK. O troféu You WAiNKer! pede 100."),
    ("street-art-ahol", "Street art Ahol", "WAiNK", 112, 0, "Peças de street art. Não contam para os 100%."),
    ("murais-1010", "Murais 1010", "WAiNK", 5, None, "Perdíveis: exigem ver uma publicação Snapmatic no início do Capítulo 3."),
    ("flamingos-de-cocaina", "Flamingos de cocaína", "Exploração", 125, 100, "Escondidos por Leonida."),
    ("descobertas-subaquaticas", "Descobertas subaquáticas", "Exploração", 33, None, "Achados no fundo do mar."),
    ("revistas-e-livros", "Revistas e livros", "Exploração", 34, None, "Publicações espalhadas pelo mapa."),
    ("pontos-de-meditacao", "Pontos de meditação", "Exploração", 18, 18, "O troféu Positive Mental Attitude pede os 18."),
    ("acrobacias", "Acrobacias", "Acrobacias", 397, 300, "130 saltos, 202 passagens sob pontes, 40 knife flights e 25 base jumps."),
    ("cestos-de-basquetebol", "Cestos de basquetebol", "Atividades", 100, None, "Cestos espalhados por Leonida."),
    ("desafios-de-tiro", "Desafios de carreira de tiro", "Atividades", 14, 14, "Medalhas de ouro em todas desbloqueiam The Shootist."),
    ("corridas-de-drone", "Contrarrelógios de drone", "Atividades", 42, None, "O troféu Top Fun pede vitórias em 14 locais."),
]

T = [
    ("P", "Vice Got a Price!", "Obtém todos os outros troféus."),
    ("G", "A Long Road", "Alcança 100% de conclusão."),
    ("G", "You Gotta Know When to Get Off", "Conclui a missão final."),
    ("S", "Cunning Stunts", "Completa 250 acrobacias."),
    ("S", "The Shootist", "Medalhas de ouro em todas as carreiras de tiro."),
    ("S", "Strangers & Freaks", "Conclui 8 linhas de missões Strangers & Freaks."),
    ("S", "Don't Touch My Deck", "Completa 3 coleções de cartas."),
    ("S", "You WAiNKer!", "Digitaliza 100 locais WAiNK."),
    ("S", "Maximum Withdrawal", "Rouba 5 cofres de bancos."),
    ("B", "Just Like Paradise", "Conclui Gone Fishing."),
    ("B", "Paradise Lost", "Conclui o Capítulo 1."),
    ("B", "T**s Ass Drug Money", "Conclui o Capítulo 2."),
    ("B", "Vice City, Baby!", "Conclui o Capítulo 3."),
    ("B", "Top Of The World, Ma", "Conclui o Capítulo 4."),
    ("B", "Trust", "Conclui Breakfast Run."),
    ("B", "Break the Bank", "Conclui The Cartel Heist."),
    ("B", "Family Matters", "Conclui Child's Play."),
    ("B", "DWNFALL", "Conclui Headliners."),
    ("B", "Hi-Jacked", "Conclui VCIA Takedown."),
    ("B", "Snow Storm", "Conclui Operation Savage Glory."),
    ("B", "Top Fun", "Vence corridas de drone em 14 locais."),
    ("B", "Earn Cash, Not Kudos", "Vence 20 corridas."),
    ("B", "Baited My Tackle", "Vence Cal."),
    ("B", "Stick Fiddler", "Conclui um jogo de arcade."),
    ("B", "Road to Rehabilitation", "Conclui a missão final de Andy."),
    ("B", "This Was No Boat Accident", "Conclui a missão final de Kenton."),
    ("B", "The Lone Rider", "Conclui a missão final de Billy."),
    ("B", "Supply & Demand", "Conclui a missão final de Randy."),
    ("B", "Spin On This!", "Conclui a missão final de Tyrone."),
    ("B", "Positive Mental Attitude", "Medita nos 18 pontos de meditação."),
    ("B", "Fair Game", "Caça o animal único para Bret."),
    ("B", "One Last Thing", "Conclui 50 desafios."),
    ("B", "Hot Together", "Escapa a um nível de procurado de 4 estrelas."),
    ("B", "Retail Therapy", "Rouba 3 lojas seguidas."),
    ("B", "Whip It Good", "Descobre 100 veículos."),
    ("B", "Gunslinger", "Faz 5 abates com Combat Focus."),
    ("B", "Catch Me If You Can", "Uma partida não agendada do VCIA."),
    ("B", "Challenging Tank", "Usa o Rhino."),
    ("B", "Sneakthief", "Rouba uma joalharia sem ser detetado."),
    ("B", "A Classic Blitz Play", "Rouba uma carrinha blindada."),
    ("B", "The Goodtime State", "Explora Leonida."),
    ("B", "Pest Control", "Rouba operações ilegais dos 9 grupos criminosos."),
    ("B", "In The Beginning…", "Bebe um cocktail em Ocean Beach."),
    ("B", "Capital Offense", "Sai de um stand a partir a montra."),
    ("B", "Let's Go Bowling", "Bowling com a Kolts & Associates."),
    ("B", "Personal Best", "Troféu de parceria."),
    ("B", "Actions Speak Louder", "Realiza 500 ações que mudam o perfil."),
    ("B", "Bad Luck, I Guess", "À segunda é de vez."),
    ("B", "The Truth Is Out There", "Testemunha um evento estranho."),
    ("B", "Ten Pin", "Faz um ataque corpo a corpo em andamento."),
    ("B", "Dime on the Dollar", "Branqueia 250 000 $."),
    ("B", "Treat Yo Self", "Gasta 100 000 $."),
    ("B", "Little Boxes", "Compra 8 garagens."),
    ("B", "On the Spot", "Regista 10 veículos."),
    ("B", "Master of None", "Experimenta 9 atividades."),
]
TIER = {"P": "Platina", "G": "Ouro", "S": "Prata", "B": "Bronze"}

CHEATS = [
    ("250 000 $", "U R D L U L D R"),
    ("Foco ilimitado", "D U U D U D U D U R"),
    ("Aumentar nível de procurado", "L D R D U D U"),
    ("Munição máxima", "D U R D L L U U D L"),
    ("Munição infinita", "D U R D L L U D D D"),
    ("Filtro Cataclysm", "D D U R R U L L R R"),
    ("Alternar meteorologia", "D R U D R U R"),
]

GUIDES = [
    ("como-introduzir-cheats", "Como introduzir cheats", "Cheats", "Os cheats não usam números de telefone.", ["Tira o telemóvel com Cima no D-pad.", "Mantém L1 + R1 (PS5) ou LB + RB (Xbox) e introduz a sequência no D-pad.", "Com um cheat ativo, gravar fica desativado e os troféus bloqueados até recarregares o jogo.", "Muitos cheats têm de ser desbloqueados através de desafios, vários apenas após a história."], CHEAT),
    ("guardar-antes-de-decisoes", "Grava antes de decisões importantes", "Missões", "Não existe menu de repetição de missões.", ["Cria gravações manuais antes de pontos de decisão e de conteúdo perdível.", "No mapa, a lista Story pode mostrar a próxima tarefa (ex. Go See Cal) em vez do título oficial da missão.", "No Capítulo 3, a Race Against Yago é perdível."], MISS),
    ("inventario-de-armas", "Inventário de armas", "Combate", "Limite de transporte e onde guardar o resto.", ["Podes transportar no máximo duas armas longas, duas armas pequenas e uma seleção de arremessáveis.", "As armas a mais podem ficar na mala do veículo ou nos cofres de loadout das lojas de armas.", "Armas obtêm-se em lojas, como recompensa de missões ou ao explorar (exclusivos da Ultimate Edition)."], WEAP),
    ("operacoes-de-gangues", "Roubar operações de gangues", "Atividades", "Como contam para os 100%.", ["As operações aparecem como ícones amarelos no mapa depois de descobertas; antes disso surgem como Robbery Opportunity.", "Para contar, tens de saquear todos os valores principais: cofres, relógios de luxo e armas ou veículos únicos.", "O PTT Youngin$ Illegal Goods Store da Ultimate Edition não conta para as 39 operações."], GANG),
    ("requisitos-100", "O que conta para os 100%", "Progressão", "Não precisas de tudo em todas as categorias.", ["Basta 100 dos 125 flamingos de cocaína.", "Basta completar 15 das 18 coleções de cartas.", "Basta 300 das 397 acrobacias.", "Acompanha tudo no menu Progress do jogo e na página Progressão deste companion."], [REQ]),
]

NEWS = [
    ("the-album-deluxe-edition", "2026-11-23", "Grand Theft Auto VI: The Album (Deluxe Edition)", "Com 23 faixas adicionais", "A edição Deluxe do álbum chegou às plataformas de streaming com faixas bónus de The Dare, Slayyyter, Denzel Curry, HEALTH, Power Trip, Real Dimez x Sexyy Red e outros.", "hero", ["https://www.rockstargames.com/newswire"]),
    ("lancamento-gta-vi", "2026-11-19", "Grand Theft Auto VI já está disponível", "PlayStation 5 e Xbox Series X|S", "A Rockstar Games lançou Grand Theft Auto VI a 19 de novembro de 2026 para PlayStation 5 e Xbox Series X|S.", "hero", [T2, PSB]),
    ("adiamento-novembro-2026", "2025-11-06", "Lançamento adiado para 19 de novembro de 2026", "Mais tempo de polimento", "A Rockstar anunciou um novo adiamento, fixando o lançamento a 19 de novembro de 2026.", "guide", ["https://www.rockstargames.com/newswire"]),
    ("trailer-2", "2025-05-06", "Trailer 2 de Grand Theft Auto VI", "Jason e Lucia em destaque", "O segundo trailer revelou mais de Leonida e foi acompanhado pelos perfis oficiais das personagens e regiões.", "duo", [RS]),
    ("adiamento-maio-2026", "2025-05-02", "Lançamento adiado para 26 de maio de 2026", "Primeiro adiamento", "A Rockstar adiou o lançamento de 2025 para 26 de maio de 2026.", "car", ["https://www.rockstargames.com/newswire"]),
    ("trailer-1", "2023-12-04", "Trailer 1 de Grand Theft Auto VI", "A primeira visita a Vice City", "O primeiro trailer foi publicado antecipadamente após uma fuga de informação, revelando Lucia, Vice City e o regresso a Leonida.", "hero", ["https://www.rockstargames.com/newswire"]),
]


def build_entries():
    out = list(CHARACTERS)
    for i, (s, t, sub, d, img, src) in enumerate(VEHICLES):
        out.append(e("veiculos-armas", s, t, sub, d, img, src, sub_group="Veículos", order=i))
    for i, (s, t, sub, d, src) in enumerate(WEAPONS):
        out.append(e("veiculos-armas", s, t, sub, d, "crew", src, "comunidade" if src == WEAP else "oficial", sub_group="Armas", order=i))
    for i, (s, t, total, known, reg) in enumerate(CHAPTERS):
        out.append(e("missoes", s, t, f"Capítulo {i + 1}", f"{total} missões. Missões conhecidas: {', '.join(known)}.", ["boat", "property", "crew", "hero", "car"][i], MISS, "comunidade", order=i, total=total, items=known, region=reg, facts=[["Capítulo", str(i + 1)], ["Missões", str(total)]]))
    for i, (s, t, sub, d, img, src) in enumerate(PROPERTIES):
        out.append(e("propriedades", s, t, sub, d, img, src, "comunidade" if src == TROPH else "oficial", order=i, sub_group=sub))
    for i, (s, t, sub, d, img, src) in enumerate(STYLE):
        out.append(e("vestuario", s, t, sub, d, img, src, "comunidade" if src == TROPH else "oficial", order=i, sub_group=sub))
    for i, (s, t, ops) in enumerate(GANGS):
        out.append(e("gangues", s, t, f"{len(ops)} operações", f"{t} controla {len(ops)} operação(ões) ilegal(is) em Leonida.", "crew", GANG, "comunidade", order=i, items=ops, facts=[["Operações", str(len(ops))]]))
    for i, (s, t, sub, total, req, d) in enumerate(WILDLIFE):
        out.append(e("fauna", s, t, sub, d, "wild", COL, "comunidade", order=i, total=total, required=req, sub_group=sub, region="grassrivers"))
    for i, (s, t, sub, total, req, d) in enumerate(COLLECTIBLES):
        s = s.replace("к", "k")
        out.append(e("colecionaveis", s, t, sub, d, ["boat", "hero", "style"][i % 3], COL + ([REQ] if req else []), "comunidade", order=i, total=total, required=req, sub_group=sub))
    for i, (tier, t, d) in enumerate(T):
        slug = "trofeu-" + "".join(c if c.isalnum() else "-" for c in t.lower()).strip("-").replace("--", "-")
        out.append(e("trofeus", slug, t, TIER[tier], d, "hero", TROPH, "comunidade", order=i, tier=TIER[tier], sub_group=TIER[tier]))
    for i, (t, code) in enumerate(CHEATS):
        out.append(e("guias", "cheat-" + str(i + 1), t, "Cheat", "Sequência no D-pad com o telemóvel aberto.", "guide", CHEAT, "comunidade", order=i, code=code.split(), sub_group="Cheats"))
    for i, (s, t, sub, d, steps, src) in enumerate(GUIDES):
        out.append(e("guias", s, t, sub, d, "guide", src, "comunidade", order=100 + i, items=steps, sub_group="Guias"))
    for i, r in enumerate(REGIONS):
        out.append(e("mapa", r["slug"], r["title"], "Região", r["summary"], "map", [RS], order=i, x=r["x"], y=r["y"]))
    for i, (s, date, t, sub, d, img, src) in enumerate(NEWS):
        out.append(e("noticias", s, t, sub, d, img, src, order=i, date=date))
    for idx, item in enumerate(out):
        item.setdefault("order", idx)
    return out
