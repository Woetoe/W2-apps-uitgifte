/* W2 Apps — Planten: bekende kamerplanten met hun verzorging (werkt ook zonder Claude).

   Per soort: [id, naam, latijn, andere namen, emoji, licht van, licht tot, water zomer (dagen), water winter (dagen),
               droog, voeding (weken, 0 = niet), verpotten (jaren), giftig kind, giftig kat, giftig hond, sproeien, plek, tip]
   licht: 1 donker · 2 halfschaduw · 3 licht zonder felle zon · 4 volle zon
   droog: 'nat' (niet laten uitdrogen) · 'boven' (bovenste laag droog) · 'half' (halve pot droog) · 'heel' (helemaal droog)
   giftig: 0 niet bekend als giftig · 1 kan irriteren of misselijk maken · 2 giftig
   Dagen zijn een beginpunt bij het licht dat de plant fijn vindt; planten.js past ze aan op plek, pot, seizoen en weer. */
(function (root) {
  'use strict';
  const RIJ = [
    ['monstera', 'Gatenplant', 'Monstera deliciosa', 'monstera', '🌿', 2, 3, 8, 14, 'half', 4, 2, 2, 2, 2, 1, 'Een paar stappen van een raam, zonder felle middagzon.', 'Geef hem een mosstok en veeg het stof van de bladeren.'],
    ['pothos', 'Epipremnum', 'Epipremnum aureum', 'pothos|scindapsus|drakenklimop', '🌿', 2, 3, 8, 14, 'half', 4, 2, 2, 2, 2, 0, 'Bijna overal, ook iets verder van het raam.', 'Slappe bladeren betekenen dorst. Lange ranken mag je knippen.'],
    ['philodendron', 'Philodendron', 'Philodendron hederaceum', 'philodendron scandens', '🌿', 2, 3, 8, 13, 'half', 4, 2, 2, 2, 2, 1, 'Licht, maar uit de felle zon.', 'Geel blad onderaan komt vaak door te veel water.'],
    ['sansevieria', 'Vrouwentong', 'Dracaena trifasciata', 'sansevieria|sansevieria trifasciata|vrouwentongen', '🪴', 1, 4, 16, 35, 'heel', 8, 4, 1, 2, 2, 0, 'Kan overal staan, van donkere hoek tot zonnig raam.', 'Liever te droog dan te nat; giet niet in het hart.'],
    ['zz', 'Zamioculcas', 'Zamioculcas zamiifolia', 'zz-plant|zz plant|kamerpalmvaren', '🪴', 1, 3, 18, 35, 'heel', 8, 3, 2, 2, 2, 0, 'Ook op een donkere plek.', 'Slaat water op in zijn knollen: vergeten is minder erg dan te vaak gieten.'],
    ['lepelplant', 'Lepelplant', 'Spathiphyllum wallisii', 'spathiphyllum|vredeslelie', '🌱', 2, 3, 5, 9, 'boven', 4, 2, 2, 2, 2, 1, 'Halfschaduw of licht zonder zon.', 'Hangt hij slap? Geef water, dan staat hij meestal binnen een paar uur weer op.'],
    ['ficus-elastica', 'Rubberplant', 'Ficus elastica', 'rubberboom', '🌳', 3, 4, 9, 16, 'half', 4, 2, 1, 2, 2, 1, 'Licht, bij een raam, niet in de tocht.', 'Verplaats hem niet te vaak. Het witte sap kan de huid irriteren.'],
    ['ficus-lyrata', 'Vioolbladplant', 'Ficus lyrata', 'tabaksplant', '🌳', 3, 4, 8, 14, 'half', 4, 2, 1, 2, 2, 1, 'Veel licht, op een vaste plek zonder tocht.', 'Draai hem af en toe een kwartslag, dan groeit hij recht.'],
    ['ficus-benjamina', 'Waringin', 'Ficus benjamina', 'treurvijg', '🌳', 3, 4, 7, 12, 'boven', 4, 2, 1, 2, 2, 1, 'Licht, op een vaste plek.', 'Laat blad vallen als hij verhuist of in de tocht staat. Geef hem dan rust.'],
    ['dracaena', 'Drakenbloedboom', 'Dracaena marginata', 'dracaena', '🌴', 2, 3, 10, 18, 'half', 6, 3, 1, 2, 2, 1, 'Licht of halfschaduw.', 'Bruine puntjes: vaak droge lucht of kalk in het water.'],
    ['lucky-bamboo', 'Lucky bamboo', 'Dracaena sanderiana', 'geluksbamboe', '🎋', 2, 3, 7, 10, 'nat', 8, 2, 1, 2, 2, 0, 'Licht zonder felle zon.', 'Staat hij in water? Ververs het dan elke week.'],
    ['calathea', 'Calathea', 'Goeppertia orbifolia', 'calathea orbifolia|calathea makoyana|goeppertia|pauwenplant', '🍃', 2, 3, 5, 8, 'nat', 4, 2, 0, 0, 0, 2, 'Halfschaduw, uit de zon en niet boven de verwarming.', 'Houdt van regenwater of water zonder kalk en van vochtige lucht.'],
    ['maranta', 'Gebedsplant', 'Maranta leuconeura', 'tien-geboden-plant|maranta', '🍃', 2, 3, 5, 8, 'nat', 4, 2, 0, 0, 0, 2, 'Halfschaduw, vochtige lucht.', 'Vouwt zijn bladeren ’s avonds omhoog: dat hoort zo.'],
    ['pilea', 'Pannenkoekenplant', 'Pilea peperomioides', 'pilea', '🌱', 2, 3, 7, 12, 'boven', 4, 2, 0, 0, 0, 0, 'Licht, zonder felle zon.', 'Draai hem elke week een stukje. Stekjes kun je zo uit de aarde halen.'],
    ['peperomia', 'Peperomia', 'Peperomia obtusifolia', 'peperomia', '🌱', 2, 3, 10, 16, 'half', 6, 3, 0, 0, 0, 0, 'Licht of halfschaduw.', 'Slaat water op in zijn dikke blad; te nat is zijn grootste vijand.'],
    ['graslelie', 'Graslelie', 'Chlorophytum comosum', 'spinnenplant|chlorophytum', '🌱', 2, 3, 6, 11, 'boven', 4, 2, 0, 0, 0, 0, 'Bijna overal met wat licht.', 'De babyplantjes aan de uitlopers kun je zo stekken.'],
    ['phalaenopsis', 'Vlinderorchidee', 'Phalaenopsis', 'orchidee|phalaenopsis amabilis', '🌸', 2, 3, 7, 10, 'boven', 4, 2, 0, 0, 0, 0, 'Raam op het oosten of noorden, geen middagzon.', 'Zet de pot 10 minuten in een laagje water en laat hem goed uitlekken. Geen water in het hart.'],
    ['anthurium', 'Flamingoplant', 'Anthurium andraeanum', 'anthurium', '🌺', 2, 3, 6, 10, 'boven', 4, 2, 2, 2, 2, 1, 'Licht zonder felle zon, warm.', 'Bloeit langer met genoeg licht.'],
    ['alocasia', 'Olifantsoor', 'Alocasia amazonica', 'alocasia|alocasia polly|alocasia zebrina', '🌿', 3, 3, 5, 11, 'boven', 3, 2, 2, 2, 2, 1, 'Veel licht zonder felle zon, warm en vochtig.', 'Verliest in de winter vaak blad en komt in het voorjaar terug.'],
    ['syngonium', 'Syngonium', 'Syngonium podophyllum', 'pijlpuntplant', '🌿', 2, 3, 6, 11, 'boven', 4, 2, 2, 2, 2, 1, 'Licht of halfschaduw.', 'Gaat klimmen als hij ouder wordt; snoeien houdt hem vol.'],
    ['dieffenbachia', 'Dieffenbachia', 'Dieffenbachia seguine', '', '🌿', 2, 3, 7, 12, 'boven', 4, 2, 2, 2, 2, 1, 'Licht zonder felle zon.', 'Het sap irriteert sterk: draag handschoenen bij het snoeien.'],
    ['aglaonema', 'Aglaonema', 'Aglaonema commutatum', 'chinese evergreen', '🌿', 1, 3, 8, 14, 'half', 6, 3, 2, 2, 2, 1, 'Halfschaduw; bont blad wil iets meer licht.', 'Houdt niet van kou of tocht.'],
    ['aloe', 'Aloë vera', 'Aloe vera', 'aloe', '🌵', 3, 4, 14, 30, 'heel', 8, 3, 1, 2, 2, 0, 'Zonnige vensterbank.', 'Laat de aarde helemaal opdrogen voordat je weer giet.'],
    ['crassula', 'Jadeplant', 'Crassula ovata', 'geldboom|crassula', '🌵', 3, 4, 14, 30, 'heel', 8, 3, 1, 2, 2, 0, 'Zonnige vensterbank.', 'Rimpelige blaadjes betekenen dorst, zachte gele blaadjes te veel water.'],
    ['kalanchoe', 'Kalanchoë', 'Kalanchoe blossfeldiana', 'kalanchoe', '🌺', 3, 4, 10, 18, 'heel', 4, 2, 1, 2, 2, 0, 'Zonnig raam.', 'Knip uitgebloeide bloemen weg.'],
    ['echeveria', 'Echeveria', 'Echeveria elegans', 'vetplant|rozetvetplant|succulent', '🌵', 4, 4, 14, 30, 'heel', 8, 3, 0, 0, 0, 0, 'Volle zon op de vensterbank.', 'Giet op de aarde, niet op de rozet.'],
    ['haworthia', 'Haworthia', 'Haworthiopsis attenuata', 'zebraplant|haworthia', '🌵', 3, 4, 14, 28, 'heel', 8, 3, 0, 0, 0, 0, 'Licht, liefst zonder felle middagzon.', 'Blijft klein: past goed op een smalle vensterbank.'],
    ['cactus', 'Cactus', 'Cactaceae', 'cactussen', '🌵', 4, 4, 16, 60, 'heel', 6, 3, 1, 0, 0, 0, 'Volle zon.', 'In de winter bijna geen water en liefst koeler: zo gaat hij bloeien. Let op de stekels.'],
    ['kerstcactus', 'Kerstcactus', 'Schlumbergera truncata', 'lidcactus|schlumbergera', '🌸', 2, 3, 8, 12, 'boven', 4, 3, 0, 0, 0, 0, 'Licht zonder felle zon.', 'Niet verplaatsen als er knoppen in zitten, anders vallen ze af.'],
    ['euphorbia', 'Cactus-euphorbia', 'Euphorbia trigona', 'euphorbia|euphorbia ingens|cowboycactus', '🌵', 3, 4, 14, 32, 'heel', 6, 3, 2, 2, 2, 0, 'Zonnige plek.', 'Het witte sap irriteert huid en ogen: draag handschoenen.'],
    ['kentia', 'Kentiapalm', 'Howea forsteriana', 'kentia', '🌴', 2, 3, 8, 14, 'boven', 4, 3, 0, 0, 0, 1, 'Ook wat verder van het raam.', 'Heeft weinig licht nodig voor een palm.'],
    ['areca', 'Goudpalm', 'Dypsis lutescens', 'areca|areca palm|chrysalidocarpus lutescens', '🌴', 3, 3, 5, 9, 'boven', 4, 3, 0, 0, 0, 2, 'Veel licht zonder felle zon.', 'Bruine puntjes horen bij droge lucht: sproeien helpt een beetje.'],
    ['chamaedorea', 'Mexicaanse dwergpalm', 'Chamaedorea elegans', 'chamaedorea|kamerpalm', '🌴', 2, 3, 6, 11, 'boven', 6, 3, 0, 0, 0, 1, 'Halfschaduw.', 'Een van de makkelijkste palmen voor binnen.'],
    ['yucca', 'Yucca', 'Yucca elephantipes', 'yucca gigantea|palmlelie', '🌴', 3, 4, 12, 24, 'heel', 6, 3, 1, 2, 2, 0, 'Zonnig raam.', 'Een zachte stam betekent te veel water.'],
    ['beaucarnea', 'Olifantspoot', 'Beaucarnea recurvata', 'beaucarnea|nolina', '🌴', 3, 4, 16, 32, 'heel', 6, 4, 0, 0, 0, 0, 'Zonnig raam.', 'De dikke voet is zijn watertank.'],
    ['pachira', 'Watercacao', 'Pachira aquatica', 'pachira|geldboom gevlochten', '🌳', 3, 3, 8, 15, 'half', 4, 2, 0, 0, 0, 1, 'Veel licht zonder felle zon.', 'Houdt van een vaste plek zonder tocht.'],
    ['schefflera', 'Vingersboom', 'Heptapleurum arboricola', 'schefflera|schefflera arboricola', '🌳', 2, 3, 8, 14, 'half', 4, 2, 1, 2, 2, 1, 'Licht of halfschaduw.', 'Snoeien mag flink; hij loopt weer uit.'],
    ['strelitzia', 'Paradijsvogelplant', 'Strelitzia nicolai', 'strelitzia|strelitzia reginae', '🌴', 3, 4, 7, 14, 'boven', 3, 2, 1, 1, 1, 1, 'Zoveel mogelijk licht.', 'Gescheurde bladeren zijn normaal.'],
    ['varen', 'Krulvaren', 'Nephrolepis exaltata', 'varen|boston varen|nephrolepis', '🌿', 2, 3, 3, 6, 'nat', 4, 2, 0, 0, 0, 2, 'Halfschaduw, vochtige lucht, bijvoorbeeld de badkamer.', 'Mag niet uitdrogen.'],
    ['nestvaren', 'Nestvaren', 'Asplenium nidus', 'asplenium', '🌿', 2, 3, 5, 9, 'nat', 4, 3, 0, 0, 0, 2, 'Halfschaduw.', 'Giet langs de rand, niet in het hart.'],
    ['aspidistra', 'Slagersplant', 'Aspidistra elatior', 'aspidistra', '🌿', 1, 2, 10, 18, 'half', 8, 4, 0, 0, 0, 0, 'Ook een donkere, koele gang.', 'Kan tegen bijna alles behalve felle zon en natte voeten.'],
    ['hoya', 'Wasbloem', 'Hoya carnosa', 'hoya', '🌸', 3, 3, 11, 20, 'half', 6, 4, 0, 0, 0, 1, 'Veel licht zonder felle zon.', 'Knip oude bloemsteeltjes niet af: daar komen weer bloemen aan.'],
    ['fittonia', 'Mozaïekplant', 'Fittonia albivenis', 'fittonia', '🍃', 2, 2, 4, 7, 'nat', 6, 3, 0, 0, 0, 2, 'Halfschaduw, vochtige lucht.', 'Gaat plat liggen bij dorst en komt na water weer overeind.'],
    ['tradescantia', 'Vaderplant', 'Tradescantia zebrina', 'tradescantia|zebrakruid', '🌿', 3, 3, 6, 11, 'boven', 4, 2, 1, 1, 1, 0, 'Veel licht, dan blijft hij gekleurd.', 'Knip lange kale stelen af en stek ze in dezelfde pot.'],
    ['klimop', 'Klimop', 'Hedera helix', 'hedera', '🌿', 2, 3, 6, 10, 'boven', 4, 2, 2, 2, 2, 1, 'Koel en licht.', 'In een warme kamer krijgt hij snel spint: sproei hem dan.'],
    ['begonia', 'Begonia', 'Begonia maculata', 'forellenbegonia|begonia rex', '🌺', 2, 3, 6, 11, 'boven', 3, 2, 1, 2, 2, 0, 'Licht zonder felle zon.', 'Liever geen water op het blad.'],
    ['kaapsviooltje', 'Kaaps viooltje', 'Saintpaulia ionantha', 'saintpaulia', '🌸', 2, 3, 6, 9, 'boven', 4, 2, 0, 0, 0, 0, 'Raam op het oosten of noorden.', 'Giet op het schoteltje; water op het blad geeft vlekken.'],
    ['cyclaam', 'Cyclaam', 'Cyclamen persicum', 'cyclamen', '🌸', 2, 3, 5, 4, 'boven', 3, 2, 2, 2, 2, 0, 'Koel en licht, niet boven de verwarming.', 'Geef water op het schoteltje. In de zomer gaat hij in rust.'],
    ['croton', 'Croton', 'Codiaeum variegatum', 'wonderstruik', '🍂', 3, 4, 5, 9, 'boven', 4, 2, 1, 2, 2, 1, 'Veel licht, warm, geen tocht.', 'Laat blad vallen als hij het koud heeft.'],
    ['erwtenplant', 'Erwtenplantje', 'Curio rowleyanus', 'senecio rowleyanus|string of pearls', '🌵', 3, 4, 12, 24, 'heel', 6, 3, 1, 2, 2, 0, 'Veel licht aan een raam.', 'Verschrompelde bolletjes betekenen dorst.'],
    ['amaryllis', 'Amaryllis', 'Hippeastrum', 'ridderster', '🌺', 3, 4, 7, 8, 'boven', 3, 3, 2, 2, 2, 0, 'Licht en niet te warm.', 'Laat na de bloei het blad staan, dan bloeit hij volgend jaar weer.'],
    ['kerstster', 'Kerstster', 'Euphorbia pulcherrima', 'poinsettia', '🌺', 3, 3, 6, 5, 'boven', 4, 2, 1, 1, 1, 0, 'Licht, warm en zonder tocht.', 'Laat hem nooit in een laagje water staan.'],
    ['clivia', 'Clivia', 'Clivia miniata', '', '🌺', 2, 3, 8, 20, 'half', 4, 4, 2, 2, 2, 0, 'Raam op het oosten of noorden.', 'Een koele, droge winterrust geeft bloemen.'],
    ['citrus', 'Citroenboompje', 'Citrus limon', 'citrus|limoenboompje|kumquat', '🍋', 4, 4, 4, 10, 'boven', 2, 2, 0, 1, 1, 1, 'Volle zon; in de winter koel en licht.', 'Heeft in de zomer veel voeding nodig.'],
    ['olijf', 'Olijfboom', 'Olea europaea', 'olijfboompje', '🫒', 4, 4, 7, 18, 'half', 4, 3, 0, 0, 0, 0, 'Volle zon, liefst buiten in de zomer.', 'In een warme donkere kamer verliest hij blad.'],
    ['cycas', 'Vredespalm', 'Cycas revoluta', 'cycas|sagopalm', '🌴', 3, 4, 10, 20, 'half', 6, 4, 2, 2, 2, 0, 'Veel licht.', 'Zeer giftig voor huisdieren: zet hem buiten bereik.'],
    ['lelie', 'Lelie', 'Lilium', 'lilium', '🌸', 3, 4, 4, 7, 'boven', 3, 1, 1, 2, 1, 0, 'Licht en koel.', 'Levensgevaarlijk voor katten, ook het stuifmeel en het vaaswater.'],
    ['basilicum', 'Basilicum', 'Ocimum basilicum', '', '🌿', 4, 4, 2, 3, 'nat', 3, 1, 0, 0, 0, 0, 'Zonnige vensterbank.', 'Geef water op het schoteltje en pluk vanaf de top.'],
    ['lavendel', 'Lavendel', 'Lavandula angustifolia', '', '🪻', 4, 4, 7, 18, 'half', 0, 3, 0, 1, 1, 0, 'Volle zon, het liefst buiten.', 'Houdt van arme, droge grond.']
  ];
  const soorten = RIJ.map(r => ({
    id: r[0], naam: r[1], latijn: r[2], namen: r[3] ? r[3].split('|') : [], emoji: r[4], licht: [r[5], r[6]], zomer: r[7], winter: r[8],
    droog: r[9], mest: r[10], verpot: r[11], gif: { kind: r[12], kat: r[13], hond: r[14] }, sproei: r[15], plek: r[16], tip: r[17]
  }));
  if (typeof module === 'object' && module.exports) module.exports = soorten;
  root.W2Plantsoorten = soorten;
})(typeof window !== 'undefined' ? window : globalThis);
