/* Tissa Cards : catalogue partagé (appli + serveur). Ne pas réordonner : l'identifiant d'une carte dépend de l'ordre.
   carte = secteur (24) × métier (6, jusqu'à PDG) × modèle (12) × édition (8) × série (160) = 2 211 840 cartes. */
var TC = {
  SECTEURS: [
    ["Automobile", "🚗", ["Renault Clio", "Renault Mégane E-Tech", "Peugeot 208", "Citroën 2CV", "Alpine A110", "Tesla Model 3", "Porsche 911", "Ferrari F40", "Lamborghini Countach", "Bugatti Chiron", "Bentley Continental GT", "Rolls-Royce Phantom"], ["Apprenti mécano", "Mécanicien", "Carrossier", "Chef d'atelier", "Directeur de concession", "PDG de l'automobile"]],
    ["Aéronautique", "✈️", ["Cessna 172", "ATR 72", "Airbus A320", "Airbus A350", "Boeing 747", "Rafale", "Mirage 2000", "Falcon 10X", "Hélicoptère H160", "Concorde", "Ariane 6", "Station spatiale"], ["Apprenti aéro", "Technicien avion", "Mécanicien navigant", "Pilote de ligne", "Directeur des opérations", "PDG de l'aéronautique"]],
    ["Ferroviaire", "🚄", ["TER", "Tramway", "Métro", "Micheline", "Train de fret", "Locomotive à vapeur", "Ouigo", "TGV Inoui", "TGV M", "Eurostar", "Train à hydrogène", "Orient-Express"], ["Agent d'escale", "Contrôleur", "Conducteur de train", "Chef de gare", "Directeur régional", "PDG du rail"]],
    ["Restauration", "🍽️", ["Croque-monsieur", "Burger maison", "Crêpe complète", "Pizza napolitaine", "Couscous royal", "Ramen", "Sushi", "Œufs en meurette", "Bœuf bourguignon", "Bouillabaisse", "Plateau de fruits de mer", "Menu trois étoiles"], ["Commis", "Cuisinier", "Chef de partie", "Second de cuisine", "Chef étoilé", "PDG de la gastronomie"]],
    ["Boulangerie", "🥐", ["Baguette tradition", "Croissant", "Pain au chocolat", "Chouquettes", "Éclair", "Kouign-amann", "Paris-Brest", "Macaron", "Mille-feuille", "Fraisier", "Galette des rois", "Pièce montée"], ["Apprenti boulanger", "Boulanger", "Pâtissier", "Chef pâtissier", "Meilleur ouvrier de France", "PDG de la boulangerie"]],
    ["Tech", "💻", ["Clavier mécanique", "Smartphone", "PC portable", "Fibre optique", "Appli mobile", "Serveur", "Cloud", "Cybersécurité", "Robot", "Intelligence artificielle", "Satellite", "Ordinateur quantique"], ["Stagiaire dev", "Développeur", "Développeur senior", "Lead dev", "Directeur technique", "PDG de la tech"]],
    ["Mode & luxe", "👗", ["Jean brut", "Sneakers", "Veste en cuir", "Lunettes de soleil", "Sac à main", "Montre", "Parfum", "Costume sur mesure", "Robe de soirée", "Bijou en or", "Collection haute couture", "Défilé Fashion Week"], ["Vendeur", "Styliste junior", "Styliste", "Directeur de boutique", "Directeur artistique", "PDG du luxe"]],
    ["Beauté", "💇", ["Coupe dégradée", "Brushing", "Barbe taillée", "Manucure", "Tresses", "Coloration", "Maquillage", "Soin du visage", "Extensions", "Chignon de mariée", "Parfum signature", "Salon de prestige"], ["Apprenti coiffeur", "Coiffeur", "Esthéticien", "Manager de salon", "Directeur de réseau", "PDG de la beauté"]],
    ["BTP", "🏗️", ["Maison", "École", "Immeuble", "Pont", "Hôpital", "Tunnel", "Stade", "Barrage", "Viaduc", "Éco-quartier", "Gratte-ciel", "Tour de 300 mètres"], ["Manœuvre", "Maçon", "Chef de chantier", "Conducteur de travaux", "Directeur de projet", "PDG du BTP"]],
    ["Énergie", "⚡", ["Borne de recharge", "Panneau solaire", "Batterie", "Éolienne", "Réseau électrique", "Géothermie", "Barrage hydroélectrique", "Hydrogène vert", "Smart grid", "Éolien en mer", "Centrale", "Fusion nucléaire"], ["Électricien apprenti", "Électricien", "Technicien énergie", "Ingénieur", "Directeur d'usine", "PDG de l'énergie"]],
    ["Santé", "🩺", ["Pansement", "Stéthoscope", "Pharmacie", "Ambulance", "Laboratoire", "Vaccin", "IRM", "Bloc opératoire", "Hélico du SMUR", "Robot chirurgical", "Hôpital", "Prix Nobel de médecine"], ["Aide-soignant", "Infirmier", "Pharmacien", "Médecin", "Chef de service", "PDG de la santé"]],
    ["Banque & assurance", "🏦", ["Livret A", "Carte bancaire", "Distributeur", "Crédit immo", "Assurance vie", "Coffre-fort", "Bourse", "Lingot d'or", "Salle des marchés", "Fonds d'investissement", "Licorne", "Banque centrale"], ["Conseiller junior", "Conseiller", "Chargé d'affaires", "Directeur d'agence", "Directeur régional", "PDG de la banque"]],
    ["Commerce", "🛒", ["Marché", "Supérette", "Épicerie fine", "Supermarché", "Drive", "Boutique en ligne", "Concept store", "Hypermarché", "Centre commercial", "Grand magasin", "Flagship", "Empire du commerce"], ["Employé libre-service", "Vendeur", "Chef de rayon", "Directeur de magasin", "Directeur commercial", "PDG du commerce"]],
    ["Logistique", "🚚", ["Colis", "Vélo cargo", "Camionnette", "Chariot élévateur", "Poids lourd", "Entrepôt", "Drone de livraison", "Robot d'entrepôt", "Avion cargo", "Porte-conteneurs", "Hub international", "Grand port"], ["Préparateur de commandes", "Cariste", "Chauffeur poids lourd", "Chef de quai", "Directeur logistique", "PDG de la logistique"]],
    ["Agriculture & vin", "🚜", ["Potager bio", "Ruche", "Verger", "Tracteur", "Vache", "Serre", "Moissonneuse", "Vigne", "Fromage AOP", "Domaine", "Grand cru", "Château viticole"], ["Ouvrier agricole", "Agriculteur", "Viticulteur", "Chef d'exploitation", "Directeur de coopérative", "PDG de l'agroalimentaire"]],
    ["Sport", "🏆", ["Ballon", "Maillot", "Raquette", "Salle de sport", "Vélo de course", "Ski", "Piscine olympique", "Stade", "Club pro", "Coupe", "Médaille d'or", "Jeux olympiques"], ["Animateur sportif", "Coach", "Préparateur physique", "Manager sportif", "Directeur de club", "PDG du sport"]],
    ["Communication", "🎨", ["Logo", "Affiche", "Post Insta", "Vidéo TikTok", "Podcast", "Site web", "Influence", "Panneau 4x3", "Clip", "Spot TV", "Campagne nationale", "Pub mondiale"], ["Assistant com", "Chargé de com", "Community manager", "Directeur artistique", "Directeur de création", "PDG de l'agence"]],
    ["Immobilier", "🏠", ["Studio", "T2", "Maison de ville", "Loft", "Chalet", "Villa", "Immeuble haussmannien", "Penthouse", "Manoir", "Tour de bureaux", "Château", "Île privée"], ["Négociateur junior", "Agent immobilier", "Gestionnaire", "Directeur d'agence", "Promoteur", "PDG de l'immobilier"]],
    ["Hôtellerie", "🛎️", ["Gîte", "Auberge", "Chambre double", "Suite", "Spa", "Rooftop", "Hôtel de montagne", "Resort", "Croisière", "Hôtel cinq étoiles", "Palace", "Île paradisiaque"], ["Réceptionniste", "Valet", "Gouvernante", "Chef de réception", "Directeur d'hôtel", "PDG de l'hôtellerie"]],
    ["Droit & finance", "⚖️", ["Bilan", "Contrat", "Code civil", "Audit", "Brevet", "Startup", "Procès", "Fusion", "Tribunal", "Cabinet", "Grand oral", "Affaire du siècle"], ["Assistant comptable", "Comptable", "Juriste", "Expert-comptable", "Associé", "PDG du cabinet"]],
    ["Industrie", "⚙️", ["Boulon", "Machine-outil", "Imprimante 3D", "Robot soudeur", "Chaîne de montage", "Moteur", "Presse hydraulique", "Turbine", "Haut fourneau", "Usine 4.0", "Gigafactory", "Méga-usine"], ["Opérateur", "Technicien de maintenance", "Automaticien", "Chef d'atelier", "Directeur d'usine", "PDG de l'industrie"]],
    ["Éducation & social", "🎓", ["Crèche", "École", "Collège", "Centre aéré", "Bibliothèque", "Lycée pro", "Association", "Mission locale", "Colonie", "Université", "Grande école", "Académie"], ["Animateur", "Éducateur", "Formateur", "Directeur de structure", "Directeur d'académie", "PDG de l'éducation"]],
    ["Transport de voyageurs", "🚌", ["Bus", "Taxi", "VTC", "Car", "Navette", "Tram", "Métro automatique", "Ferry", "Téléphérique", "Bus électrique", "Taxi volant", "Hyperloop"], ["Agent d'accueil", "Conducteur", "Chef d'équipe", "Responsable d'exploitation", "Directeur de réseau", "PDG des transports"]],
    ["Jeux vidéo & médias", "🎮", ["Manette", "Arcade", "Console", "Jeu indé", "Émission TV", "MMO", "Esport", "Studio", "Série", "Film", "Festival", "GTA 6"], ["Testeur", "Game designer", "Développeur jeu", "Producteur", "Directeur de studio", "PDG du divertissement"]]
  ],
  EDITIONS: ["Standard", "Brillante", "Holo", "Or", "Arc-en-ciel", "Diamant", "Cosmique", "Signée Tissa"],
  RARETES: ["Commune", "Rare", "Très rare", "Épique", "Légendaire", "Mythique"],
  POINTS: [1, 4, 15, 60, 300, 2000],
  TAUX: [0.6417, 0.25, 0.08, 0.025, 0.003, 0.0003],
  COSMIQUE: 6, POINTS_COSMIQUE: 10000, MAX_COSMIQUES: 10,
  // un emoji par modèle (même ordre que les modèles de chaque secteur)
  EMOS: [["🚗", "🚙", "🚗", "🚘", "🏎️", "🚘", "🏎️", "🏎️", "🏎️", "🏎️", "🚘", "🚙"], ["🛩️", "✈️", "✈️", "✈️", "✈️", "✈️", "✈️", "🛩️", "🚁", "✈️", "🚀", "🛰️"], ["🚆", "🚊", "🚇", "🚃", "🚂", "🚂", "🚄", "🚄", "🚅", "🚄", "🚈", "🚞"], ["🥪", "🍔", "🥞", "🍕", "🍲", "🍜", "🍣", "🍳", "🥘", "🍲", "🦞", "🍽️"], ["🥖", "🥐", "🍫", "🧁", "🍫", "🥐", "🍩", "🍪", "🍰", "🍓", "👑", "🎂"], ["⌨️", "📱", "💻", "🔌", "📲", "🖥️", "☁️", "🔐", "🤖", "🧠", "🛰️", "⚛️"], ["👖", "👟", "🧥", "🕶️", "👜", "⌚", "🧴", "🤵", "👗", "💍", "👠", "📸"], ["💇", "💨", "🧔", "💅", "💁", "🎨", "💄", "🧖", "💁", "👰", "🧴", "💎"], ["🏠", "🏫", "🏢", "🌉", "🏥", "🚇", "🏟️", "🌊", "🌉", "🌳", "🏙️", "🗼"], ["🔌", "☀️", "🔋", "🌬️", "⚡", "🌋", "💧", "💨", "📡", "🌊", "🏭", "☢️"], ["🩹", "🩺", "💊", "🚑", "🧪", "💉", "🧲", "🏥", "🚁", "🤖", "🏥", "🏅"], ["💶", "💳", "🏧", "🏡", "📈", "🔒", "📊", "🪙", "💹", "💼", "🦄", "🏛️"], ["🧺", "🏪", "🧀", "🛒", "🚗", "🛍️", "✨", "🏬", "🏬", "🏬", "🏢", "👑"], ["📦", "🚲", "🚐", "🏗️", "🚛", "🏭", "🛸", "🤖", "✈️", "🚢", "🌐", "⚓"], ["🥕", "🐝", "🍎", "🚜", "🐄", "🌱", "🌾", "🍇", "🧀", "🏡", "🍷", "🏰"], ["⚽", "👕", "🎾", "🏋️", "🚴", "⛷️", "🏊", "🏟️", "🏆", "🏆", "🥇", "🏅"], ["✏️", "🖼️", "📷", "🎬", "🎙️", "🌐", "🤳", "🪧", "🎞️", "📺", "📢", "🌍"], ["🛏️", "🏢", "🏘️", "🏭", "🏔️", "🏖️", "🏛️", "🌆", "🏚️", "🏙️", "🏰", "🏝️"], ["🏡", "🍺", "🛏️", "🛋️", "🧖", "🍸", "🏔️", "🌴", "🛳️", "🏨", "👑", "🏝️"], ["📑", "✍️", "📕", "🔎", "💡", "🚀", "⚖️", "🤝", "🏛️", "🏢", "🎤", "💰"], ["🔩", "🛠️", "🖨️", "🦾", "🏭", "⚙️", "🗜️", "🌀", "🔥", "🏭", "🔋", "🏭"], ["🧸", "🏫", "🎒", "⛺", "📚", "🔧", "🤝", "🧭", "🏕️", "🎓", "🎓", "🏛️"], ["🚌", "🚕", "🚘", "🚍", "🚐", "🚋", "🚇", "⛴️", "🚡", "🚌", "🛸", "🚄"], ["🎮", "🕹️", "🎮", "👾", "📺", "🐉", "🏆", "🎬", "📺", "🎥", "🎪", "🌴"]],
  // cartes uniques (noms spéciaux)
  SPECIALES: {
    2205121: { metier: "Modo Discord", modele: "Ban hammer", emo: "🛡️", atk: 999, def: 999, pv: 999 },
    // collection perso de Sai' : uniquement dans son pack du jour, hors classement
    2197760: { metier: "Fondateur TissaWeb", modele: "Le boss", emo: "👑", atk: 777, def: 777, pv: 777, perso: true, edition: "Collection Sai'", rarete: "Collection Sai'", points: 0 },
    2199040: { metier: "Sai'", modele: "Mode légende", emo: "😎", atk: 900, def: 600, pv: 800, perso: true, edition: "Collection Sai'", rarete: "Collection Sai'", points: 0 },
    2200320: { metier: "Mécano Air France", modele: "Roissy CDG", emo: "✈️", atk: 520, def: 680, pv: 700, perso: true, edition: "Collection Sai'", rarete: "Collection Sai'", points: 0 },
    2201600: { metier: "Pilote de Golf 7 GTI", modele: "Golf 7 GTI", emo: "🏎️", atk: 830, def: 410, pv: 640, perso: true, edition: "Collection Sai'", rarete: "Collection Sai'", points: 0 },
    2202880: { metier: "Agent Kisio", modele: "Gare de Dijon", emo: "🚆", atk: 450, def: 750, pv: 720, perso: true, edition: "Collection Sai'", rarete: "Collection Sai'", points: 0 },
    2204160: { metier: "Le Staffy", modele: "Gardien de la maison", emo: "🐶", atk: 690, def: 690, pv: 690, perso: true, edition: "Collection Sai'", rarete: "Collection Sai'", points: 0 },
    // collection « Clem » : pack quotidien de Clémence
    2206720: { metier: "Admin TissaWeb", modele: "La patronne", emo: "👸", atk: 760, def: 790, pv: 780, perso: true, edition: "Collection Clem", rarete: "Collection Clem", points: 0 },
    2208000: { metier: "Reine des enchères", modele: "Adjugé, vendu !", emo: "🔨", atk: 880, def: 570, pv: 800, perso: true, edition: "Collection Clem", rarete: "Collection Clem", points: 0 },
    2209280: { metier: "Top 1 du classement", modele: "Numéro uno", emo: "🏆", atk: 820, def: 700, pv: 760, perso: true, edition: "Collection Clem", rarete: "Collection Clem", points: 0 },
    2210560: { metier: "Accro aux boosters", modele: "Encore un dernier", emo: "🎴", atk: 640, def: 620, pv: 700, perso: true, edition: "Collection Clem", rarete: "Collection Clem", points: 0 },
    2196480: { metier: "Chasseuse de Légendaires", modele: "Œil de lynx", emo: "✨", atk: 790, def: 560, pv: 750, perso: true, edition: "Collection Clem", rarete: "Collection Clem", points: 0 },
    2195200: { metier: "Modératrice du salon", modele: "Mode sérieux", emo: "🛡️", atk: 520, def: 820, pv: 670, perso: true, edition: "Collection Clem", rarete: "Collection Clem", points: 0 },
    // collection « Lucas » : pack quotidien de Lucas
    2193920: { metier: "Mamar le menteur", modele: "Croix de bois, croix de fer", emo: "🤥", atk: 667, def: 667, pv: 667, perso: true, edition: "Collection Lucas", rarete: "Collection Lucas", points: 0 },
    2192640: { metier: "Tout nu", modele: "Rien sur le dos", emo: "🫣", atk: 999, def: 0, pv: 1000, perso: true, edition: "Collection Lucas", rarete: "Collection Lucas", points: 0 },
    // pack exclusif de Lucas (une seule fois) : la photo des meilleurs copains
    2191360: { metier: "Les meilleurs copains", modele: "Gaaaaab !", emo: "🤝", img: "/img/cartes/copains.webp", atk: 888, def: 888, pv: 888, perso: true, edition: "Collection Lucas", rarete: "Collection Lucas", points: 0 }
  },
  // types de combat : Feu > Plante > Foudre > Eau > Feu (selon le secteur)
  TYPES: [["Feu", "🔥"], ["Plante", "🌿"], ["Foudre", "⚡"], ["Eau", "💧"]],
  NM: 6, NK: 12, NE: 8, NS: 160,
  rar: function (m, e) { return e === 6 ? 5 : Math.min(5, Math.floor((m + e) / 2)); },
  total: function () { return TC.SECTEURS.length * TC.NM * TC.NK * TC.NE * TC.NS; },
  id: function (s, m, k, e, n) { return ((((s * TC.NM + m) * TC.NK + k) * TC.NE + e) * TC.NS + n) + 1; },
  carte: function (id) {
    var x = Number(id) - 1, n = x % TC.NS; x = (x - n) / TC.NS;
    var e = x % TC.NE; x = (x - e) / TC.NE; var k = x % TC.NK; x = (x - k) / TC.NK; var m = x % TC.NM; var s = (x - m) / TC.NM;
    var S = TC.SECTEURS[s]; if (!S) return null;
    var r = TC.rar(m, e), cos = e === TC.COSMIQUE, sp = TC.SPECIALES[Number(id)];
    var c = { cosmique: cos, id: Number(id), s: s, m: m, k: k, e: e, n: n, r: r, secteur: S[0], emo: (TC.EMOS[s] && TC.EMOS[s][k]) || S[1], emoS: S[1], modele: S[2][k], metier: S[3][m], edition: TC.EDITIONS[e], rarete: cos ? "Cosmique" : TC.RARETES[r], serie: n + 1, points: cos ? TC.POINTS_COSMIQUE : TC.POINTS[r],
      atk: 10 + m * 14 + k * 3 + (n % 7), def: 12 + e * 9 + (k * 5 + n) % 13, pv: 50 + r * 40 + m * 10 + (cos ? 500 : 0) };
    return sp ? Object.assign(c, sp, { speciale: true }) : c;
  }
};
if (typeof module !== "undefined") module.exports = TC;
