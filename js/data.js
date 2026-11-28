// ============================================================
//  DATA.JS — Le Bocage aux Sorts · RPG
//  Objets, herbes, recettes, équipement, sorts, compétences,
//  ennemis, factions, améliorations de la cabane, personnages.
// ============================================================

const DATA = {};

// ------------------------------------------------------------------ tuiles
DATA.T = {
    GRASS: 0, TALL_GRASS: 1, FLOWERS: 2, PATH: 3, ROAD: 4,
    WATER: 5, DEEP_WATER: 6, TREE: 7, DENSE_TREE: 8, ROCK: 9,
    FLOOR: 10, WALL: 11, BRIDGE: 12, FENCE: 13,
    GARDEN_SOIL: 14, WHEAT: 15, SAND: 16, BUSH: 17,
    ROOF_RED: 18, ROOF_BLUE: 19, DOOR: 20, SIGN: 21,
    BIKE_PATH: 22, BENCH: 23, WELL: 24, CHAPEL: 25,
    ORCHARD: 26, MARSH: 27, BROOK: 28,
    CABANE: 29,     // entrée du clos, sur la carte du monde
    WOODWALL: 30,   // mur de la cabane (vue en coupe)
    RUBBLE: 31,     // gravats (cabane en ruine)
    EXIT: 32,       // sortie du clos
    CAMP: 33,       // tente de brigands
};
DATA.WALKABLE = new Set([0,1,2,3,4,10,12,14,15,16,20,22,26,27,28,29,32]);

DATA.TILE_COLORS = {
    0:['#7BA65A','#729E52','#80AC60'], 1:['#6A9548','#628C42','#70994E'], 2:['#7BA65A','#7BA65A','#7BA65A'],
    3:['#B8936A','#AE8A62','#C09B72'], 4:['#A89480','#9C8A76','#B09C88'], 5:['#4E7FA8','#47779F','#5687B0'],
    6:['#355F8A','#2F5880','#3B6692'], 7:['#6A9548','#6A9548','#6A9548'], 8:['#4F7A36','#4F7A36','#4F7A36'],
    9:['#7BA65A','#7BA65A','#7BA65A'], 10:['#8A6A48','#82623F','#927250'], 11:['#E6D7BC','#DFCFB2','#ECDDC4'],
    12:['#9C7A55','#92714D','#A6835D'], 13:['#6E5638','#655033','#77603F'], 14:['#6E5230','#654A2A','#775A36'],
    15:['#C9B060','#C0A656','#D2BA6A'], 16:['#D8C8A0','#D0C098','#E0D0A8'], 17:['#7BA65A','#7BA65A','#7BA65A'],
    18:['#8E4A36','#84422F','#98523C'], 19:['#9C8048','#927642','#A68A50'], 20:['#8A6A48','#8A6A48','#8A6A48'],
    21:['#7BA65A','#7BA65A','#7BA65A'], 22:['#A09A8E','#989286','#A8A296'], 23:['#7BA65A','#7BA65A','#7BA65A'],
    24:['#909090','#909090','#909090'], 25:['#7BA65A','#7BA65A','#7BA65A'], 26:['#7FA65C','#77A054','#86AC62'],
    27:['#5E7E66','#58775F','#64856C'], 28:['#7BA65A','#729E52','#80AC60'], 29:['#7BA65A','#7BA65A','#7BA65A'],
    30:['#4A3624','#45321F','#503A28'], 31:['#7A6A58','#706050','#847462'], 32:['#B8936A','#B8936A','#B8936A'],
    33:['#7BA65A','#7BA65A','#7BA65A'],
};

// ------------------------------------------------------------------ calendrier
DATA.JOURS = ['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'];
DATA.MOIS = ['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
DATA.MIN_PER_SEC = 3;            // 1 seconde réelle = 3 minutes de jeu
DATA.START = { year: 1833, month: 3, day: 1, hour: 7 };   // lundi 1er avril 1833, 7 h

// ------------------------------------------------------------------ objets
// cat : ingredient, materiau, nourriture, potion, jet, equip, quete, graine, livre
DATA.ITEMS = {
    // herbes et ingrédients
    consoude:    { name:'Consoude',           cat:'ingredient', icon:'#7FAF6A', price:3, desc:'Grande consoude, l\'herbe aux coupures.' },
    sureau:      { name:'Fleurs de sureau',   cat:'ingredient', icon:'#F2EED0', price:3, desc:'Il faut remercier l\'arbre avant de cueillir.' },
    millepertuis:{ name:'Millepertuis',       cat:'ingredient', icon:'#F2C830', price:4, desc:'L\'herbe de la Saint-Jean. Chasse les esprits.' },
    armoise:     { name:'Armoise',            cat:'ingredient', icon:'#A8B8A0', price:2, desc:'Herbe des voyageurs et des rêves.' },
    ortie:       { name:'Ortie',              cat:'ingredient', icon:'#4E8A3A', price:1, desc:'Cueillie à main nue, un vendredi.' },
    verveine:    { name:'Verveine',           cat:'ingredient', icon:'#B080D0', price:4, desc:'L\'herbe sacrée des sorcières.' },
    menthe:      { name:'Menthe aquatique',   cat:'ingredient', icon:'#5ABF8A', price:2, desc:'Pousse les pieds dans l\'eau.' },
    jusquiame:   { name:'Jusquiame',          cat:'ingredient', icon:'#8A6A9A', price:9, desc:'Herbe des cimetières. Dangereuse.' },
    champignon:  { name:'Champignons',        cat:'ingredient', icon:'#C4A060', price:3, desc:'Des cèpes. Enfin, on espère.' },
    gui:         { name:'Gui de pommier',     cat:'ingredient', icon:'#E0F0C0', price:6, desc:'Cueilli avec une serpe, sans toucher le sol.' },
    genet:       { name:'Genêt',              cat:'ingredient', icon:'#F0D840', price:5, desc:'Le genêt des landes, dont on fait les balais.' },
    jonc:        { name:'Moelle de jonc',     cat:'ingredient', icon:'#9AA870', price:2, desc:'Pour les chandelles... et les fourolles.' },
    saule:       { name:'Écorce de saule',    cat:'ingredient', icon:'#A89878', price:3, desc:'Le saule prend la fièvre.' },
    aubepine:    { name:'Aubépine',           cat:'ingredient', icon:'#F0E0E8', price:2, desc:'L\'épine blanche des haies.' },
    mousse:      { name:'Mousse des bois',    cat:'ingredient', icon:'#3E7A3A', price:2, desc:'Douce comme un chat.' },
    pomme:       { name:'Pommes à cidre',     cat:'ingredient', icon:'#E04030', price:1, desc:'Amères. Parfaites pour le cidre.' },
    fleur:       { name:'Fleurs des talus',   cat:'ingredient', icon:'#FF88AA', price:1, desc:'Primevères et stellaires.' },
    miel:        { name:'Miel',               cat:'ingredient', icon:'#FFB347', price:4, desc:'Miel de bruyère et de sarrasin.' },
    oeuf:        { name:'Œuf',                cat:'ingredient', icon:'#F8F0E0', price:1, desc:'Pondu ce matin.' },
    crapaud:     { name:'Bave de crapaud',    cat:'ingredient', icon:'#7A6A3A', price:5, desc:'On la recueille sans faire de mal au crapaud.' },
    plume:       { name:'Plume de fresaie',   cat:'ingredient', icon:'#E8D8B8', price:8, desc:'Plume d\'effraie, tombée d\'elle-même.' },
    sel:         { name:'Sel',                cat:'ingredient', icon:'#F4F4F4', price:2, desc:'Sel de contrebande, bien sûr.' },
    eau_benite:  { name:'Eau bénite',         cat:'ingredient', icon:'#C8E0F8', price:3, desc:'De la fontaine bénie par l\'abbé.' },
    poivre:      { name:'Poivre',             cat:'ingredient', icon:'#3A2A20', price:4, desc:'Du poivre de Paris, hors de prix.' },
    // matériaux
    bois:        { name:'Bois',               cat:'materiau', icon:'#8B6E4E', price:2, desc:'Du chêne et du châtaignier.' },
    pierre:      { name:'Pierre',             cat:'materiau', icon:'#909090', price:2, desc:'Du granit du pays.' },
    laine:       { name:'Laine',              cat:'materiau', icon:'#EEEEDD', price:4, desc:'Une toison du Houlme.' },
    fer:         { name:'Fer d\'Halouze',     cat:'materiau', icon:'#5A5A60', price:10, desc:'Le fer qui coupe les sortilèges.' },
    // nourriture
    pain:        { name:'Pain de seigle',     cat:'nourriture', icon:'#C8A060', price:2, heal:12, desc:'Rend 12 Vie.' },
    galette:     { name:'Galette de sarrasin',cat:'nourriture', icon:'#8A5A30', price:3, heal:18, desc:'Rend 18 Vie.' },
    navet:       { name:'Navet',              cat:'nourriture', icon:'#E8E0F0', price:1, heal:6, desc:'Rend 6 Vie.' },
    chou:        { name:'Chou',               cat:'nourriture', icon:'#88BB66', price:2, heal:8, desc:'Rend 8 Vie.' },
    calva:       { name:'Calva',              cat:'nourriture', icon:'#D8A040', price:12, heal:5, fl:15, desc:'Rend 15 Fluide. Fort.' },
    // graines
    g_navet:     { name:'Graines de navet',   cat:'graine', icon:'#E8E0F0', price:1, crop:'navet' },
    g_chou:      { name:'Graines de chou',    cat:'graine', icon:'#88BB66', price:1, crop:'chou' },
    g_consoude:  { name:'Racines de consoude',cat:'graine', icon:'#7FAF6A', price:2, crop:'consoude' },
    g_verveine:  { name:'Graines de verveine',cat:'graine', icon:'#B080D0', price:3, crop:'verveine' },
    g_armoise:   { name:'Graines d\'armoise', cat:'graine', icon:'#A8B8A0', price:2, crop:'armoise' },
    g_menthe:    { name:'Pieds de menthe',    cat:'graine', icon:'#5ABF8A', price:2, crop:'menthe' },
    // potions
    onguent:     { name:'Onguent de consoude',cat:'potion', icon:'#9FCF7A', price:10, effect:{heal:35}, desc:'Rend 35 Vie.' },
    tisane:      { name:'Tisane de sureau',   cat:'potion', icon:'#E8E0B0', price:10, effect:{fl:35}, desc:'Rend 35 Fluide.' },
    eau_mille:   { name:'Eau de millepertuis',cat:'potion', icon:'#F8D850', price:16, effect:{buff:'mille', dur:150}, desc:'Les créatures de l\'Autre Monde font 40 % de dégâts en moins (2 h 30).' },
    philtre_nuit:{ name:'Philtre de nuit',    cat:'potion', icon:'#5060A0', price:14, effect:{buff:'nuit', dur:300}, desc:'On voit dans le noir comme une chouette (5 h).' },
    onguent_veillee:{ name:'Onguent de la veillée', cat:'potion', icon:'#5A3A6A', price:25, effect:{buff:'veillee', dur:60}, desc:'Personne ne vous voit pendant 1 h. Jusquiame : ne pas en abuser.' },
    cidre_verite:{ name:'Cidre de vérité',    cat:'potion', icon:'#D89040', price:18, effect:{buff:'verite', dur:120}, desc:'+3 en Parole pendant 2 h. Les langues se délient (la vôtre, et celle des autres).' },
    remede_fievre:{ name:'Remède contre la fièvre', cat:'potion', icon:'#C0B090', price:12, desc:'Écorce de saule et verveine.' },
    remede_verrues:{ name:'Sel aux verrues',  cat:'potion', icon:'#E0D8D0', price:8, desc:'Neuf grains de sel dans un papier.' },
    fil_lait:    { name:'Fil de lait',        cat:'potion', icon:'#FAFAF0', price:12, desc:'Pour rendre le lait à une vache tarie.' },
    onguent_vol: { name:'Onguent volant',     cat:'potion', icon:'#B0E0F0', price:60, desc:'L\'onguent des sorcières qui volent. Ne pas en mettre sur le chat.' },
    // jets
    sel_benit:   { name:'Sel bénit',          cat:'jet', icon:'#FFFFFF', price:6, throw:{dmg:5, dmgSurn:18}, desc:'À lancer (18 dégâts aux revenants, 5 aux autres).' },
    poudre_ortie:{ name:'Poudre d\'ortie et de poivre', cat:'jet', icon:'#6A5A30', price:6, throw:{dmg:8, stun:4}, desc:'À lancer : 8 dégâts, et étourdit hommes et bêtes 4 s.' },
    // livres
    petit_albert:{ name:'Le Petit Albert',    cat:'livre', icon:'#6A3A2A', price:35, teaches:['philtre_nuit','cidre_verite'], desc:'Le livre bleu des colporteurs. Apprend 2 recettes.' },
    // objets de quête
    page1:       { name:'Page du grimoire (I)', cat:'quete', icon:'#E8D8B0', desc:'« Le mauvais œil »' },
    page2:       { name:'Page du grimoire (II)',cat:'quete', icon:'#E8D8B0', desc:'« Le sel du seuil »' },
    page3:       { name:'Page du grimoire (III)',cat:'quete', icon:'#E8D8B0', desc:'« L\'écheveau de brume »' },
    contrat:     { name:'Contrat signé Lecœur', cat:'quete', icon:'#F0E8D8', desc:'« Reçu de M. Lecœur, filateur, cent francs, pour effrayer les fermiers du Hazé. » Une preuve.' },
    lettre_abbe: { name:'Lettre de l\'abbé',  cat:'quete', icon:'#F0E8D8', desc:'L\'abbé Vautier se porte garant de la Mère Hamel.' },
    petition:    { name:'Pétition des paroissiens', cat:'quete', icon:'#F0E8D8', desc:'Des croix et des noms, pour la Mère Hamel.' },
    appui_maire: { name:'Mot du maire',       cat:'quete', icon:'#F0E8D8', desc:'Maître Jouenne demande la libération de la Mère Hamel.' },
    battant:     { name:'Battant de cloche',  cat:'quete', icon:'#4A4A50', desc:'Un battant neuf, en fer d\'Halouze, forgé pour faire sonner Hazéline.' },
    manche_frene:{ name:'Manche de frêne',    cat:'quete', icon:'#C8A878', desc:'Coupé un vendredi, d\'un seul coup.' },
    crin_blanc:  { name:'Crin de la jument blanche', cat:'quete', icon:'#FFFFFF', desc:'Il brille un peu dans le noir.' },
    paquet:      { name:'Paquet ficelé',      cat:'quete', icon:'#A88858', desc:'Le paquet de Jacquot. Ne pas l\'ouvrir.' },
    anneau:      { name:'Anneau d\'argent',   cat:'quete', icon:'#D8D8E0', desc:'Perdu par une pèlerine.' },
    drap:        { name:'Drap mouillé de rosée', cat:'quete', icon:'#E0E8F0', desc:'La preuve : on a volé la rosée de Margot.' },
    dragon_rouge:{ name:'Le Dragon Rouge',    cat:'quete', icon:'#8A1A1A', desc:'Le livre rouge de Lecœur : un grimoire pour commander aux morts. À brûler.' },
    cierge:      { name:'Cierge',             cat:'quete', icon:'#F8F0D0', price:3, desc:'Un cierge de cire d\'abeille.' },
    chaudron_cuivre:{ name:'Chaudron de cuivre', cat:'quete', icon:'#C87840', price:30, desc:'Forgé par Mathurin. À installer dans la cabane.' },
};

// ------------------------------------------------------------------ équipement
// stats : def, flMax, regen, dmg, discret, speed, light, resSurn, parole, herbo, soupMul
DATA.EQUIP = {
    capuche:      { name:'Capuche de laine',        slot:'tete',   price:8,  stats:{def:1}, desc:'Chaude et discrète.' },
    coiffe:       { name:'Coiffe de Normande',      slot:'tete',   price:15, stats:{parole:1, soupMul:-0.25}, desc:'On a l\'air d\'une honnête femme.' },
    chapeau_pointu:{ name:'Chapeau pointu',         slot:'tete',   price:0,  stats:{flMax:20, regen:0.3, soupMul:0.5}, desc:'Celui de la Mère Hamel. Le fluide y tient chaud, mais tout le monde sait ce que c\'est.' },
    capuche_noire:{ name:'Capuche de la brebis noire', slot:'tete', price:0, stats:{def:1, discret:2}, desc:'Tissée de la laine d\'une brebis noire.' },
    robe:         { name:'Robe de droguet',         slot:'corps',  price:5,  stats:{def:1}, desc:'Solide, rêche.' },
    mante:        { name:'Mante de laine',          slot:'corps',  price:22, stats:{def:3}, desc:'La grande cape des femmes du bocage.' },
    tablier:      { name:'Tablier d\'herboriste',   slot:'corps',  price:18, stats:{def:1, herbo:1}, desc:'Plein de poches. +1 herbe à chaque cueillette.' },
    chale:        { name:'Châle brodé',             slot:'corps',  price:20, stats:{def:1, parole:2}, desc:'Brodé à Alençon. On vous écoute.' },
    mante_noire:  { name:'Mante de la brebis noire',slot:'corps',  price:0,  stats:{def:3, discret:2}, desc:'Dans la nuit, on ne la voit pas.' },
    sabots:       { name:'Sabots',                  slot:'pieds',  price:2,  stats:{}, desc:'Clac, clac.' },
    galoches:     { name:'Galoches cloutées',       slot:'pieds',  price:12, stats:{def:1, speed:0.1}, desc:'Plus rapides sur les chemins.' },
    bottes:       { name:'Bottes de cuir',          slot:'pieds',  price:30, stats:{def:2, speed:0.05, marais:1}, desc:'On traverse le marais sans s\'enliser.' },
    houx:         { name:'Bâton de houx',           slot:'baton',  price:6,  stats:{dmg:3}, desc:'Coupé d\'un seul coup, à jeun.' },
    sureau_b:     { name:'Bâton de sureau',         slot:'baton',  price:18, stats:{dmg:2, regen:0.5}, desc:'Le bois de la Dame du Sureau. Le fluide revient vite.' },
    coudrier:     { name:'Coudrier fourchu',        slot:'baton',  price:20, stats:{dmg:2, herbo:1, light:1}, desc:'Il tremble près des herbes rares.' },
    frene_ferre:  { name:'Bâton de frêne ferré',    slot:'baton',  price:40, stats:{dmg:6}, desc:'Ferré par Mathurin Bisson.' },
    fil_rouge:    { name:'Fil rouge',               slot:'charme', price:6,  stats:{ward:1}, desc:'Absorbe un coup toutes les 30 s.' },
    fer_cheval:   { name:'Fer à cheval',            slot:'charme', price:12, stats:{resSurn:0.3}, desc:'Pointes en haut. -30 % de dégâts surnaturels.' },
    chapelet:     { name:'Chapelet d\'ambre',       slot:'charme', price:20, stats:{soupMul:-0.35, resSurn:0.1}, desc:'Les gens vous croient pieuse.' },
    oeil_heron:   { name:'Œil de héron séché',      slot:'charme', price:25, stats:{light:2, discret:1}, desc:'On voit à travers la brume.' },
    grimoire_hamel:{ name:'Grimoire de la Mère Hamel', slot:'charme', price:0, stats:{flMax:15, regen:0.3, herbo:1}, desc:'Les pages sont blanches. C\'est à vous de l\'écrire.' },
    pierre_foudre:{ name:'Pierre de foudre',        slot:'charme', price:30, stats:{dmg:3}, desc:'Une hache de pierre tombée de l\'orage.' },
    chandelle:    { name:'Chandelle de suif',       slot:'lumiere',price:2,  stats:{light:3}, desc:'Éclaire un peu.' },
    lanterne:     { name:'Lanterne de corne',       slot:'lumiere',price:15, stats:{light:5}, desc:'Éclaire bien.' },
    lanterne_sourde:{ name:'Lanterne sourde',       slot:'lumiere',price:28, stats:{light:5, discret:1}, desc:'On peut cacher sa lumière.' },
    fourolle_bocal:{ name:'Fourolle en bocal',      slot:'lumiere',price:0,  stats:{light:7, flMax:10}, desc:'Elle ne demande qu\'à sortir. Ne l\'écoutez pas.' },
};
DATA.SLOTS = ['tete','corps','pieds','baton','charme','lumiere'];
DATA.SLOT_NAMES = { tete:'Tête', corps:'Corps', pieds:'Pieds', baton:'Bâton', charme:'Charme', lumiere:'Lumière' };

// ------------------------------------------------------------------ cueillette
// biome -> herbes possibles ; généré depuis les tuiles réelles (voir world.js)
DATA.HERB_BIOMES = {
    lisiere: ['millepertuis','sureau','champignon','mousse','consoude'],
    haie:    ['ortie','aubepine','armoise','sureau','fleur'],
    marais:  ['jonc','menthe','crapaud','saule'],
    eau:     ['saule','menthe','consoude'],
    fleurs:  ['verveine','fleur','millepertuis'],
    verger:  ['gui','pomme','pomme'],
    lande:   ['genet','genet','armoise'],
    eglise:  ['jusquiame'],
};

// ------------------------------------------------------------------ recettes du chaudron
// tier 2 = chaudron de cuivre nécessaire
DATA.RECIPES = {
    onguent:        { ing:['consoude','miel'],               out:'onguent', n:1, lvl:1, tier:1 },
    tisane:         { ing:['sureau','menthe'],               out:'tisane', n:1, lvl:1, tier:1 },
    remede_fievre:  { ing:['saule','verveine'],              out:'remede_fievre', n:1, lvl:1, tier:1 },
    remede_verrues: { ing:['aubepine','sel'],                out:'remede_verrues', n:1, lvl:1, tier:1 },
    sel_benit:      { ing:['sel','eau_benite'],              out:'sel_benit', n:3, lvl:1, tier:1 },
    poudre_ortie:   { ing:['ortie','poivre'],                out:'poudre_ortie', n:3, lvl:3, tier:1 },
    eau_mille:      { ing:['millepertuis','eau_benite'],     out:'eau_mille', n:1, lvl:3, tier:1 },
    fil_lait:       { ing:['armoise','aubepine','sel'],      out:'fil_lait', n:1, lvl:1, tier:1 },
    philtre_nuit:   { ing:['armoise','oeuf','champignon'],   out:'philtre_nuit', n:1, lvl:4, tier:1 },
    cidre_verite:   { ing:['pomme','verveine','miel'],       out:'cidre_verite', n:1, lvl:5, tier:2 },
    onguent_veillee:{ ing:['jusquiame','mousse','crapaud'],  out:'onguent_veillee', n:1, lvl:6, tier:2 },
    onguent_vol:    { ing:['genet','gui','plume'],           out:'onguent_vol', n:1, lvl:7, tier:2 },
};

// ------------------------------------------------------------------ potager du clos
DATA.CROPS = {
    navet:    { name:'Navets',   days:2, yield:3 },
    chou:     { name:'Choux',    days:3, yield:2 },
    consoude: { name:'Consoude', days:2, yield:2 },
    verveine: { name:'Verveine', days:3, yield:2 },
    armoise:  { name:'Armoise',  days:2, yield:2 },
    menthe:   { name:'Menthe',   days:2, yield:3 },
};

// ------------------------------------------------------------------ sorts (pas de boule de feu : des sorts de sorcière)
DATA.SPELLS = {
    oeil_mare:    { name:'Œil de la mare',       cost:10, desc:'Révèle herbes rares, objets cachés et créatures alentour (2 h).', icon:'#5A9AC8' },
    fievre_saule: { name:'Fièvre au saule',      cost:15, desc:'Noue le mal à un saule : rend 25 Vie (davantage avec la voie des Sortilèges).', icon:'#7FBF6A' },
    mauvais_oeil: { name:'Mauvais œil',          cost:15, desc:'La créature la plus proche est prise de malaise : elle perd courage (dégâts), s\'affaiblit et recule.', icon:'#8A3A6A' },
    sel_seuil:    { name:'Sel du seuil',         cost:20, desc:'Un cercle de sel : les revenants n\'y entrent pas et y brûlent.', icon:'#F4F4F4' },
    brume:        { name:'Écheveau de brume',    cost:20, desc:'Tu files la brume : toutes les créatures perdent ta trace.', icon:'#B8C0C8' },
    chat:         { name:'Chat de la veillée',   cost:25, desc:'Tu deviens chat noir : personne ne te prête attention.', icon:'#202020' },
    sommeil:      { name:'Sommeil du lavoir',    cost:25, desc:'Trois coups de battoir : les humains alentour s\'endorment.', icon:'#8AA0C0' },
    fourolles:    { name:'Danse des fourolles',  cost:35, desc:'Des feux follets dansent autour de toi et brûlent ceux qui approchent.', icon:'#FFE890' },
};

// ------------------------------------------------------------------ les cinq voies de la sorcière
// On gagne 2 points de savoir par niveau. Chaque voie va de 1 à 10 ; les talents tombent aux niveaux 3, 6 et 9.
// On ne peut pas tout apprendre : une sorcière accomplie dans deux voies vaut mieux qu'une touche-à-tout.
DATA.SKILLS = {
    potions:  { name:'Herbes & Potions', short:'Potions', color:'#9FCF7A',
                desc:'Cueillir, cultiver, brasser. Chaque niveau : potions et projectiles 6 % plus forts, et des recettes plus savantes.',
                style:'On règle les problèmes avec ce qu\'on a dans sa besace : remèdes, philtres, sel bénit, poudre d\'ortie.',
                perks:{3:'Main verte : +1 herbe à chaque cueillette et à chaque récolte.', 6:'Double brassée : deux potions par recette.', 9:'Grand œuvre : les potions durent deux fois plus, la cueillette est doublée.'} },
    baton:    { name:'Bâton', short:'Bâton', color:'#E0A070',
                desc:'Se battre et tenir debout. Chaque niveau : +1 dégât au bâton et +6 Vie.',
                style:'On ne discute pas avec un chauffeur. On lui apprend la politesse.',
                perks:{3:'Coup d\'arrêt : chaque coup étourdit une bonne seconde.', 6:'Garde : -25 % de dégâts reçus.', 9:'Moulinet : le coup de bâton frappe tout ce qui vous entoure.'} },
    sorts:    { name:'Sortilèges', short:'Sortilèges', color:'#B090F0',
                desc:'Les sorts du grimoire. Chaque niveau : +6 Fluide et des sorts 10 % plus puissants.',
                style:'Le mauvais œil, le sel, la brume, le sommeil : on n\'a pas besoin de lever la main.',
                perks:{3:'Économe : les sorts coûtent 20 % de fluide en moins.', 6:'Longue haleine : les sorts durent 50 % plus longtemps.', 9:'Sorcière accomplie : le fluide revient deux fois plus vite.'} },
    parole:   { name:'Parole', short:'Parole', color:'#F0D060',
                desc:'Convaincre, marchander, amadouer. Chaque niveau : meilleurs prix, et l\'on vous écoute davantage.',
                style:'Face à un homme en colère, [Espace] : on parlemente. Beaucoup d\'histoires finissent sans un coup.',
                perks:{3:'Bagou : -15 % sur tous les prix.', 6:'Bonne renommée : le soupçon retombe deux fois plus vite, la réputation monte moitié plus vite.', 9:'Voix des morts : même les revenants vous écoutent (on peut parlementer avec eux).'} },
    discret:  { name:'Discrétion', short:'Discrétion', color:'#90B0C8',
                desc:'Passer sans être vue. Chaque niveau : on vous remarque de moins loin, et le coup porté par surprise fait plus mal.',
                style:'Ce qu\'on ne peut ni battre ni convaincre, on le contourne. Ou on se sert pendant qu\'il dort.',
                perks:{3:'Pas de loup : les créatures vous remarquent encore plus tard.', 6:'Ombre des haies : la nuit, presque invisible ; vos sorts nocturnes n\'éveillent plus le soupçon.', 9:'Fille de la nuit : coup par surprise doublé, et le Chat de la veillée dure deux fois plus.'} },
};
DATA.SKILL_MAX = 10;

// ------------------------------------------------------------------ origines (choisies en début de partie)
DATA.ORIGINS = [
    { id:'apothicaire', name:'La fille de l\'apothicaire', skills:{ potions:2, parole:1 }, items:{ onguent:2, tisane:1 }, equip:['tablier'],
      desc:'Tu as grandi à Falaise, entre les bocaux et les mortiers. Tu sais doser, et tu sais vendre.' },
    { id:'vachere', name:'La gardeuse de vaches', skills:{ baton:2, discret:1 }, items:{ galette:3 }, equip:['galoches'],
      desc:'Dix ans à mener les bêtes sur les chemins creux, un bâton à la main. Les loups, tu connais.' },
    { id:'septieme', name:'La septième fille', skills:{ sorts:2, potions:1 }, items:{ tisane:2 }, equip:[],
      desc:'Septième fille d\'une septième fille. Les chats te suivent et le lait tourne quand tu es en colère.' },
    { id:'auberge', name:'La fille de l\'aubergiste', skills:{ parole:2, baton:1 }, items:{ calva:1 }, equip:['coiffe'], sous:15,
      desc:'Tu as servi le cidre à tous les rouliers de la route de Caen. Tu sais faire parler, et faire taire.' },
    { id:'braconniere', name:'La braconnière', skills:{ discret:2, sorts:1 }, items:{ philtre_nuit:1 }, equip:['capuche'],
      desc:'Ton père posait des collets la nuit dans les bois du marquis. On ne t\'a jamais attrapée.' },
];

// ------------------------------------------------------------------ factions
DATA.FACTIONS = {
    paroisse: { name:'La Paroisse',          who:'L\'abbé Vautier, Sœur Thérèse',  color:'#C8C0E8' },
    mairie:   { name:'Les Notables',         who:'Maître Jouenne, les conseillers', color:'#E8C850' },
    ordre:    { name:'La Gendarmerie',       who:'Le brigadier Lecornu, à Briouze', color:'#5A7AC8' },
    cercle:   { name:'Le Cercle du Hazé',    who:'La Mère Hamel et les sorcières', color:'#9A5AC8' },
    gens:     { name:'Les Gens du bocage',   who:'Fermiers, bergers, meuniers',    color:'#7AB860' },
};

// ------------------------------------------------------------------ ennemis
// surn : créature de l'Autre Monde ; human : humain (sommeil, poudre) ; night : sortent la nuit
DATA.ENEMIES = {
    chauffeur: { name:'Chauffeur',          hp:16, dmg:4,  speed:2.3, aggro:6, human:true, parley:4, color:'#5A4030', loot:{sous:[3,9], items:{pain:0.3, poivre:0.1}}, fleeText:'s\'enfuit en jurant' },
    varou:     { name:'Varou',              hp:30, dmg:7,  speed:3.0, aggro:7, surn:true, night:true, color:'#4A4038', loot:{sous:[0,4], items:{laine:0.3}}, fleeText:'s\'enfuit dans les bois en hurlant' },
    noye:      { name:'Noyé',               hp:14, dmg:4,  speed:1.4, aggro:5, surn:true, night:true, color:'#6A8A90', loot:{sous:[1,5], items:{jonc:0.4}}, fleeText:'retourne à l\'eau' },
    goubelin:  { name:'Goubelin chapardeur',hp:7,  dmg:1,  speed:3.4, aggro:5, steals:true, color:'#5A7A3A', loot:{sous:[1,6], items:{champignon:0.4}}, fleeText:'disparaît dans un trou de talus' },
    chien_noir:{ name:'Chien noir',         hp:20, dmg:5,  speed:2.9, aggro:7, surn:true, night:true, color:'#121212', loot:{sous:[0,2], items:{}}, fleeText:'se dissout dans l\'ombre' },
    fourolle:  { name:'Fourolle',           hp:5,  dmg:0,  speed:1.6, aggro:5, surn:true, night:true, drain:4, color:'#FFE890', loot:{sous:[0,0], items:{jonc:0.6}}, fleeText:'s\'éteint' },
    gendarme:  { name:'Gendarme',           hp:999,dmg:0,  speed:2.6, aggro:9, human:true, arrest:true, parley:6, color:'#2A3A6A', loot:{sous:[0,0], items:{}}, fleeText:'' },
    // ennemis de quête
    nicolas:   { name:'Grand Nicolas',      hp:55, dmg:7,  speed:2.2, aggro:8, human:true, boss:true, parley:7, color:'#3A2A1A', loot:{sous:[25,25], items:{}}, fleeText:'se rend, les mains en l\'air' },
    firmin:    { name:'Le varou de Ronfeugerai', hp:45, dmg:8, speed:3.1, aggro:9, surn:true, boss:true, color:'#3A3028', loot:{sous:[0,0], items:{}}, fleeText:'s\'effondre... et redevient un homme' },
    lecoeur:   { name:'Lecœur, possédé',    hp:60, dmg:9,  speed:2.0, aggro:10, human:true, boss:true, nosleep:true, color:'#1A1A2A', loot:{sous:[0,0], items:{}}, fleeText:'tombe à genoux, le Dragon Rouge lui échappe' },
    chien_fauchon:{ name:'Chien de la Fauchon', hp:16, dmg:4, speed:2.9, aggro:9, surn:true, color:'#101010', loot:{sous:[0,0], items:{}}, fleeText:'se dissout dans l\'ombre' },
};

// ------------------------------------------------------------------ améliorations de la cabane (clos)
// lvl : niveau de cabane requis ; sets : niveau atteint
DATA.MODULES = {
    toit:        { name:'Réparer la cabane',        lvl:0, cost:{bois:8, pierre:4},             sets:1, desc:'Un toit, une porte, une paillasse sèche. On dort enfin à l\'abri (repos complet).' },
    potager:     { name:'Remettre le potager',      lvl:0, cost:{bois:2},                       desc:'4 carrés de potager.' },
    potager2:    { name:'Agrandir le potager',      lvl:1, cost:{bois:4, pierre:2}, req:'potager', desc:'8 carrés de potager.' },
    sechoir:     { name:'Séchoir à simples',        lvl:1, cost:{bois:5},                       desc:'+1 herbe à chaque cueillette.' },
    chaudron_cuivre:{ name:'Installer le chaudron de cuivre', lvl:1, cost:{chaudron_cuivre:1},   desc:'Recettes savantes, potions 10 % plus fortes.' },
    ruche:       { name:'Ruche de paille',          lvl:1, cost:{bois:2, sous:10},              desc:'Un pot de miel chaque matin.' },
    poulailler:  { name:'Poulailler',               lvl:1, cost:{bois:4, sous:15},              desc:'Un œuf chaque matin.' },
    mare:        { name:'Mare aux crapauds',        lvl:1, cost:{pierre:4},                     desc:'Un peu de bave de crapaud tous les deux jours.' },
    seuil:       { name:'Sel sur le seuil',         lvl:1, cost:{sel:3},                        desc:'-10 % de dégâts des revenants, pour toujours.' },
    perchoir:    { name:'Perchoir du familier',     lvl:1, cost:{bois:3}, req_flag:'familier',  desc:'Ton familier vit avec toi : son don est doublé.' },
    extension:   { name:'Agrandir en chaumière',    lvl:1, cost:{bois:15, pierre:8, sous:30},   sets:2, desc:'Une deuxième pièce, un toit de chaume. +20 Vie max.' },
    etagere:     { name:'Étagère à grimoires',      lvl:2, cost:{bois:6, sous:10},              desc:'Vos livres sous la main : chaque recette demande un niveau d\'Herbes & Potions de moins. +10 Fluide max.' },
    cercle:      { name:'Cercle de pierres',        lvl:2, cost:{pierre:10},                    desc:'+20 Fluide max, et le fluide revient plus vite.' },
    maison:      { name:'La Maison du Bois',        lvl:2, cost:{bois:25, pierre:15, fer:2, sous:80}, sets:3, desc:'Une vraie maison de sorcière. +20 Vie max, +20 Fluide max.' },
    alambic:     { name:'Alambic',                  lvl:3, cost:{fer:2, sous:30},               desc:'Une bouteille de calva chaque matin.' },
};

// ------------------------------------------------------------------ familiers
DATA.FAMILIERS = {
    chat:    { name:'Chat noir',  desc:'Discrétion +2.', stats:{discret:2} },
    fresaie: { name:'Fresaie',    desc:'On voit la nuit, +10 Fluide max, et elle vous laisse des plumes.', stats:{light:2, flMax:10} },
    crapaud: { name:'Crapaud',    desc:'Résistance aux revenants +20 %.', stats:{resSurn:0.2} },
};

// ------------------------------------------------------------------ savoirs : ce qu'une étrangère doit apprendre du pays
DATA.CODEX = [
    { t:'Le Val de Rouvre', x:'Un coin du bocage normand, dans l\'Orne, entre Athis et Briouze : des haies, des chemins creux, des pommiers, neuf paroisses. La carte du jeu est la vraie (une case ≈ 110 m). Nous sommes en 1833 : le roi Louis-Philippe règne, les filatures poussent à Flers, et dans les fermes on croit toujours aux sorcières.' },
    { t:'Vous', x:'Une jeune fille venue d\'ailleurs, que la Mère Hamel a fait demander comme apprentie. Personne ne vous connaît ici : tout est à apprendre, et votre réputation est à faire.' },
    { t:'La Mère Hamel', x:'La vieille sorcière du marais. Elle soigne les fièvres, délie les vaches taries, et fait peur aux enfants. Depuis la Toussaint, elle n\'a plus la force de courir les chemins : c\'est pour cela qu\'elle vous a appelée.' },
    { t:'Hazéline', x:'Sous le marais du Grand Hazé dort un prieuré englouti depuis cinq siècles, avec ses douze moines et sa cloche, Hazéline. On dit que lorsqu\'elle sonne, les noyés du canton se lèvent et obéissent à qui l\'a fait sonner. À la Toussaint 1832, elle a sonné toute seule, une nuit. La Mère Hamel l\'a fait taire.' },
    { t:'Le fluide', x:'La force qui passe dans les mains des sorcières (la barre violette). Chaque sort en coûte. Il revient tout seul, plus vite avec un bâton de sureau, un chapeau pointu ou une tisane.' },
    { t:'Le soupçon', x:'On ne brûle plus les sorcières, mais on les dénonce. Jeter un sort devant témoins, voler en balai ou porter le chapeau pointu fait monter le soupçon. À 50, des marchands vous ferment leur porte ; à 75, les gendarmes vous cherchent. La messe du dimanche matin, les bonnes actions et le temps le font retomber.' },
    { t:'Les cinq voies', x:'Herbes & Potions, Bâton, Sortilèges, Parole, Discrétion. Chaque niveau donne 2 points de savoir (touche K). Presque toutes les quêtes ont plusieurs issues, une par voie : cherchez les choix entre crochets, comme [Parole 5]. Deux voies poussées loin ouvrent plus de portes que cinq voies effleurées.' },
    { t:'Les chauffeurs', x:'Des brigands qui « chauffent » les pieds des fermiers au feu pour leur faire dire où est caché le magot. On les croyait disparus depuis la Révolution. Avec assez de Parole, [Espace] face à eux : ils décampent.' },
    { t:'Le varou', x:'Le loup-garou normand : un homme qui « court le varou » sous une peau de loup, la nuit. Le fer, le sel bénit et l\'eau de millepertuis lui font mal.' },
    { t:'Les goubelins', x:'Des lutins de talus, voleurs de boutons, de cuillères et de tout ce qui traîne dans votre besace. Pas méchants. Pénibles.' },
    { t:'Les fourolles', x:'Les feux follets des marais. Elles ne mordent pas : elles boivent votre fluide. Ne les suivez pas.' },
    { t:'Les noyés et les chiens noirs', x:'Créatures de l\'Autre Monde : elles sortent la nuit, près de l\'eau et des carrefours. Elles ne franchissent pas un cercle de sel et craignent le sel bénit.' },
    { t:'Petit lexique', x:'Fresaie : la chouette effraie. Simples : les plantes qui soignent. Clos : le terrain autour de votre cabane. Sou : la petite monnaie (un pain = 2 sous). Calva : eau-de-vie de cidre. Filateur : patron d\'une filature de coton.' },
];
