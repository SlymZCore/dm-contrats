// Bestiaire : noms, grammaire, types de contrats et preuves matérielles de chaque espèce.
// n/g/pl : nom, genre, pluriel · grp : collectif [nom, genre] pour les espèces qui vivent à plusieurs
// t : types de contrats · l : milieux · vu : ce que disent les témoins · tr : dégâts constatés (les deux sont PUBLICS)
// sig : preuve qui signe l'espèce · arme : ce qu'un chasseur préparé peut exploiter · gite : complément de lieu du repaire
// tags : sap (on peut lui parler), couve (élève ses petits), pond (fait des œufs), nuit, vol, faune, demon, garou, dom (bête ordinaire)
const S = [], raw = {};
const add = (key, re, n, g, pl, fam, o) => {
  const base = o.clone ? raw[o.clone] : {};
  raw[key] = o;
  S.push({ key, re, n, g, pl, fam, ...base, grp: undefined, ...o });
};

/* ───────── nécrophages ───────── */
add("noyeur", /^drowner|noyeur/i, "noyeur", "m", "noyeurs", "necrophage", { grp: ["bande de noyeurs", "f"], t: "nid chasse veille disparu escorte trophee enquete", l: "eau", 
  vu: ["Des têtes chauves sortent de l'eau à la tombée du jour et ne clignent pas des yeux.", "La fille du passeur en a compté quatre, bleus comme des noyés de huit jours, assis dans les roseaux.", "Ils suivent les barques sans bruit et attendent qu'un bras dépasse."],
  tr: ["Deux lavandières ont été tirées sous l'eau par les chevilles ; on n'a repêché que le linge.", "Une vache est entrée boire et n'est pas ressortie. La corde, si.", "Les nasses sont éventrées, le poisson mâché et recraché sur la berge."],
  sig: "Dans la vase, des empreintes palmées à quatre doigts qui vont toujours de l'eau vers la rive et y retournent en traînant quelque chose", arme: "Hors de l'eau, ces bêtes sont lentes et supportent mal le feu : une carcasse posée à vingt pas de la berge les fait sortir une par une", gite: "sous la berge effondrée, dans un trou d'eau tapissé d'os" });
add("putrefacteur", /rotfiend|putr[ée]facteur/i, "putréfacteur", "m", "putréfacteurs", "necrophage", { grp: ["bande de putréfacteurs", "f"], t: "nid chasse veille enquete disparu", l: "champ grotte cimetiere", tags: "nuit",
  vu: ["On les sent avant de les voir : une odeur de charnier en plein vent, puis des silhouettes écorchées qui trottinent.", "Le bedeau en a vu un éclater sous un coup de fourche. Il n'a plus de sourcils, et plus de fourche."],
  tr: ["Trois tombes fraîches ont été ouvertes et vidées en une nuit.", "Un colporteur a été retrouvé à moitié dévoré, l'autre moitié comme brûlée par de l'acide."],
  sig: "Des flaques jaunâtres qui ont rongé l'herbe et le cuir : la bête éclate en mourant", arme: "Un putréfacteur blessé enfle avant d'exploser ; reculer de dix pas à temps suffit pour que ses congénères prennent la bouillie à votre place", gite: "dans une cave voûtée pleine de linceuls déchirés" });
add("goule", /\bghoul|^goule/i, "goule", "f", "goules", "necrophage", { grp: ["meute de goules", "f"], t: "nid chasse veille enquete disparu escorte", l: "cimetiere champ", tags: "nuit",
  vu: ["Elles courent à quatre pattes comme des chiens, mais les chiens, eux, s'enfuient.", "On les entend gratter le bois des cercueils dès que la lune se couche.", "Elles étaient trois à la Saint-Jean, elles sont six maintenant et n'attendent plus qu'on soit mort."],
  tr: ["Le fossoyeur a trouvé onze fosses ouvertes et des os cassés pour la moelle.", "Le gardien des chevaux a perdu une main en voulant fermer la grille.", "Un pèlerin endormi contre le mur du cimetière a été mangé jusqu'à la ceinture."],
  sig: "Des os longs brisés en leur milieu et léchés jusqu'à l'intérieur, avec des marques de dents d'homme trop larges", arme: "Les goules fuient la lumière vive et reviennent toujours finir un repas : un cadavre à demi mangé est le meilleur des affûts", gite: "dans une crypte où elles ont creusé leur propre porte" });
add("alghoul", /alghoul/i, "alghoul", "m", "alghouls", "necrophage", { clone: "goule", grp: undefined });
add("brumelin", /foglet|brumelin/i, "brumelin", "m", "brumelins", "necrophage", { t: "chasse disparu escorte enquete capture trophee", l: "marais grotte", tags: "nuit",
  vu: ["Une lanterne pâle se balance dans le brouillard, toujours à la même distance, et ceux qui la suivent ne reviennent pas dîner.", "Le brouillard tombe même par grand vent. Il a des bras."],
  tr: ["Cinq voyageurs ont quitté la chaussée en plein jour, sans un cri, l'un derrière l'autre.", "On a retrouvé un guide du pays noyé dans trois pouces d'eau, le visage griffé, à cent pas d'un chemin qu'il suivait depuis trente ans."],
  sig: "Un brouillard qui stagne en rond, contre le vent, et des griffures étroites sur un corps par ailleurs trempé", arme: "Il se rend impalpable tant qu'il est dans sa brume ; un grand vent, un bon feu ou de la poussière de lune l'obligent à prendre corps", gite: "dans une grotte basse où la brume ne sort que la nuit" });
add("guenaude", /grave hag|guenaude des tombes|sorci[eè]re des tombes/i, "guenaude des tombes", "f", "guenaudes des tombes", "necrophage", { t: "chasse enquete disparu negociation veille trophee releve", l: "cimetiere", tags: "sap nuit",
  vu: ["Une vieille courbée ramasse des fagots entre les tombes. De près, ce ne sont pas des fagots.", "Elle fredonne en faisant sa soupe. Le vent porte la chanson, et l'odeur."],
  tr: ["Des cercueils ont été ouverts proprement, les crânes emportés et les couvercles remis en place.", "Le sacristain a été retrouvé assis contre un caveau, la gorge percée d'un seul trou bien rond."],
  sig: "Une hutte de fémurs rangés par taille et une marmite encore tiède", arme: "Sa langue porte loin mais se tranche ; privée de sa marmite d'os, elle perd la tête et charge sans calcul", gite: "dans une hutte d'ossements adossée au plus vieux caveau" });
add("guenaudeau", /water hag|guenaude (des eaux|aquatique)/i, "guenaude des eaux", "f", "guenaudes des eaux", "necrophage", { clone: "guenaude", l: ["marais", "eau"], vu: ["Une vieille à la peau verte tend la main depuis la vase et appelle les gens par leur prénom."], tr: ["Un tourbier a été aveuglé par un paquet de boue, puis traîné ; il s'est sauvé en coupant son manteau."], sig: "Des projections de boue à hauteur de visage sur les troncs et des sillons de doigts dans la vase", gite: "dans une hutte à demi noyée, sous un saule" });
add("bullvore", /bullvore/i, "bullvore", "m", "bullvores", "necrophage", { t: "chasse disparu veille enquete trophee releve", l: "grotte mine", tags: "",
  vu: ["C'est gros comme une charrette de foin, ça porte des cornes et ça pousse devant soi des morts qui marchent.", "On l'entend rire sous terre. Les mineurs jurent que c'est un rire."],
  tr: ["Un étai de chêne a été défoncé d'un seul coup de tête et l'équipe de nuit avec.", "Des boucliers de la garde sont revenus troués, le bois mou comme du fromage et fumant."],
  sig: "Des vomissures acides sur la roche et de petites charognes écrasées par la même masse qui les menait", arme: "Il charge en ligne droite sans voir ce qui le gêne : placez un mur derrière vous et écartez-vous au dernier instant", gite: "au fond d'une galerie élargie à coups de cornes" });

/* ───────── spectres et démons ───────── */
add("spectre", /^wraith|^spectre$/i, "spectre", "m", "spectres", "specter", { grp: ["troupe de spectres", "f"], t: "repos chasse enquete veille recuperer escorte", l: "ruine champ cimetiere", tags: "nuit",
  vu: ["Des formes en haillons tournent dès minuit, un fanal à la main, comme si elles cherchaient quelqu'un.", "Ils passent au travers des portes, mais pas des gens. Les gens, ils s'arrêtent dedans."],
  tr: ["Deux hommes de guet sont morts de froid en plein mois d'août.", "Les bêtes refusent d'approcher et le lait gèle dans les seaux.", "Un vagabond a été retrouvé sans blessure, les cheveux blancs et la bouche ouverte."],
  sig: "Une poussière grise et luisante sur le sol, et des marques de lame sur des corps glacés", arme: "Un spectre n'est vulnérable que lorsqu'il frappe ; un cercle tracé au sol ou une lame d'argent le retient dans notre monde", gite: "là où les corps sont tombés et n'ont jamais été ramassés" });
add("midi", /noonwraith|spectre de midi|dame de midi/i, "spectre de midi", "m", "spectres de midi", "specter", { t: "repos chasse enquete veille recuperer", l: "champ", 
  vu: ["Une femme en robe claire danse toute seule dans les blés quand le soleil est au plus haut. Elle n'a pas d'ombre.", "À midi juste l'air tremble, on entend une ronde de noces, et ceux qui dansent ne s'arrêtent plus."],
  tr: ["Trois moissonneurs sont tombés raides avant la soupe, brûlés comme s'ils avaient dormi dans un four.", "Un cercle de blé est couché et roussi, et il s'agrandit chaque jour d'un pas."],
  sig: "Un cercle d'épis roussis, des pas de danse au centre et un corps desséché sans plaie", arme: "Elle se dédouble pour reprendre des forces et faiblit dès que le soleil décline ; brûler l'objet qui la retient ici l'achève sans combat", gite: "autour d'un puits à sec, au milieu des blés" });
add("minuit", /nightwraith|spectre de (la nuit|minuit)/i, "spectre de minuit", "m", "spectres de minuit", "specter", { clone: "midi", vu: ["Une femme en robe pâle danse sous la lune, au même endroit, à la même heure."], tr: ["Deux faneurs rentrés tard ont été retrouvés à l'aube, froids et les pieds en sang."], sig: "Des pas de danse givrés dans l'herbe et un corps glacé sans plaie" });
add("barghest", /barghest/i, "barghest", "m", "barghests", "specter", { grp: ["meute de barghests", "f"], t: "chasse repos veille enquete escorte invocateur", l: "route cimetiere ferme", tags: "nuit",
  vu: ["Des chiens noirs suivent les voyageurs, et leurs yeux éclairent le chemin.", "Ils ne laboient pas. Ils arrivent, et on a déjà froid."],
  tr: ["Un messager a été mordu à travers sa botte, et la botte est intacte.", "Les chiens du bourg se sont tous réfugiés à l'intérieur ; ceux qui dormaient dehors sont morts sans morsure."],
  sig: "Des brûlures bleutées en forme de mâchoire et aucune empreinte, même dans la boue", arme: "Leur meute tourne toujours dans le même sens et se disperse si l'on rompt le cercle avant minuit", gite: "au carrefour où l'on enterrait jadis les suicidés" });
add("hym", /^hym/i, "hym", "m", "hyms", "specter", { t: "delivrer enquete repos veille negociation", l: "ville ferme", tags: "sap nuit hante",
  vu: ["{h} se tient dans les coins sombres et parle à voix basse à quelqu'un qui n'est pas là.", "Il y a dans la maison une ombre de trop. On les a comptées, bougie en main."],
  tr: ["Les couteaux ont été mis sous clef après la troisième nuit, et pourtant il y a chaque matin de nouvelles entailles.", "Trois domestiques ont quitté la maison sans réclamer leurs gages."],
  sig: "Des griffures que la victime s'est faites elle-même et une ombre qui tarde à suivre la bougie", arme: "Il se nourrit de la culpabilité : une faute avouée, ou un mensonge assez bon pour lui voler sa proie, le force à se montrer", gite: "dans l'ombre même de sa victime" });
add("pesta", /pesta|vierge de la peste|demoiselle de la peste/i, "pesta", "f", "pestas", "specter", { t: "repos chasse enquete veille recuperer", l: "ville", tags: "sap",
  vu: ["Une femme maigre passe de porte en porte ; les rats la suivent en rang, comme à la procession.", "On voit une grande fille aux lèvres noires derrière les volets cloués d'une maison où tout le monde est mort."],
  tr: ["Une rue entière tousse, et la fièvre saute exactement une porte sur deux.", "Les rats sont sortis des caves en plein jour, et le chat de la halle est mort le premier."],
  sig: "Des traînées de mouches en hiver et des griffures infectées en quelques heures", arme: "Elle ne supporte ni la fumée de genévrier ni qu'on prononce son ancien nom ; ses rats, eux, craignent simplement le feu", gite: "dans une maison mise en quarantaine et jamais rouverte" });
add("penitent", /penitent|p[ée]nitent/i, "pénitent", "m", "pénitents", "specter", { t: "repos chasse enquete delivrer veille", l: "ruine ville cimetiere", tags: "sap nuit hante",
  vu: ["Un géant encapuchonné marche dans le brouillard en traînant une chaîne. Il s'arrête chaque nuit devant la même porte.", "Le brouillard s'est levé il y a neuf jours et n'est pas retombé. Il y a quelqu'un dedans."],
  tr: ["Deux veilleurs se sont mis sur son chemin : on les a ramassés à la pelle. Il ne s'est pas arrêté.", "Une porte de chêne a été ouverte en deux, et rien n'a été volé."],
  sig: "Des maillons gravés de noms et une piste qui va droit au même seuil, quoi qu'il y ait entre les deux", arme: "Il ne s'écarte jamais du chemin de sa proie : on peut choisir le terrain, et la lumière chasse les spectres qui l'escortent", gite: "sur les lieux mêmes du crime qu'il est venu punir" });
add("amalgame", /corpse amalgam|amalgame/i, "amalgame de cadavres", "m", "amalgames de cadavres", "specter", { t: "chasse repos enquete neutraliser veille invocateur", l: "cimetiere ruine", tags: "nuit cree",
  vu: ["C'est un tas de morts qui marche. Il a six ou sept bras, et l'un d'eux faisait signe.", "La chose parle avec plusieurs voix, et le tanneur a reconnu celle de son frère."],
  tr: ["La fosse commune a été vidée de l'intérieur, et la grille arrachée vers le dehors.", "Un mur de crypte s'est effondré sous le poids de quelque chose qui s'y appuyait pour pleurer."],
  sig: "Des membres cousus au fil d'argent, de provenances et d'âges différents", arme: "Les âmes enfermées reprennent la main par instants : appeler l'un des morts par son nom arrête la créature le temps d'un souffle", gite: "dans une crypte dont les niches ont été vidées avec méthode" });
add("casglydd", /cas+gl[iy]d+/i, "casglydd", "m", "casglydds", "specter", { t: "negociation disparu repos recuperer enquete delivrer invocateur", l: "ville", tags: "sap demon",
  vu: ["Les ombres de la bibliothèque penchent du mauvais côté, et quelqu'un a annoté les livres d'une encre qui bouge.", "Une voix très polie propose des réponses à ceux qui n'ont pas posé de question."],
  tr: ["Un notaire, une sage-femme et un horloger ont disparu d'une pièce fermée. On n'a pris rien d'autre.", "Toutes les choses uniques du quartier ont disparu, et rien de ce qui existait en double."],
  sig: "Des objets rares posés en collection et des ombres qui ne correspondent à aucun meuble", arme: "Démon de savoir, il lâche tout pour une curiosité qu'il ne possède pas ; la pleine lumière l'épingle au mur", gite: "dans un repli d'ombre dont l'entrée est un miroir couvert" });
add("bes", /^bes\b|^b[eè]s\b/i, "bès", "m", "bès", "specter", { t: "delivrer chasse repos enquete neutraliser invocateur", l: "ruine ville ferme", tags: "sap demon hante",
  vu: ["{h} soulève des enclumes, ne dort plus et rit quand on saigne du nez.", "On a vu une chose cornue passer dans un homme comme on enfile une chemise."],
  tr: ["Quatre hommes ont été mis en pièces à mains nues dans une grange fermée de l'intérieur.", "Le forgeron a eu les deux bras cassés par quelqu'un qui pèse la moitié de son poids."],
  sig: "Une odeur de sang chaud qui ne passe pas et des traces de cornes à hauteur de linteau", arme: "Démon de violence, il se moque du feu mais ne peut entrer en qui porte une peau de bouc ; privé de corps, il doit combattre dans le sien", gite: "dans le corps qu'on lui a prêté" });
add("marilwyd", /mari l[yw][wy]d/i, "mari lwyd", "f", "mari lwyds", "specter", { t: "negociation repos recuperer enquete veille invocateur", l: "ferme ville", tags: "sap demon nuit",
  vu: ["Un crâne de cheval enrubanné frappe aux carreaux et demande poliment qu'on le laisse entrer.", "Elle claque des mâchoires en mesure et chante des couplets ; il faut lui répondre en rimes."],
  tr: ["Elle a repris une dot, deux bœufs et un nouveau-né, en laissant un reçu.", "Une maison entière a été vidée jusqu'aux clous, et l'on a retrouvé des rubans dans la cheminée."],
  sig: "Des rubans fanés et des marques de sabots qui s'arrêtent au milieu de la neige", arme: "Démon d'avarice, elle doit respecter le compte exact de la dette ; tout présent offert sans contrepartie l'embarrasse et la désarme", gite: "dans une écurie abandonnée pleine de cadeaux qui ne sont à personne" });

/* ───────── vampires ───────── */
add("plumard", /plumard/i, "plumard", "m", "plumards", "vampire", { grp: ["nuée de plumards", "f"], t: "nid chasse veille escorte trophee", l: "foret marais", tags: "vol nuit",
  vu: ["Des chauves-souris grosses comme des chats se laissent tomber des arbres sur les épaules des gens.", "La nuit, le bois couine. Au matin les moutons ne tiennent plus debout."],
  tr: ["Dix brebis ont été saignées en une seule nuit, sans qu'une clôture ait bougé.", "Un muletier est rentré blanc comme un cierge, le cou piqué en vingt endroits."],
  sig: "Des dizaines de petites morsures doubles, serrées, et des fientes rougeâtres sous un même arbre", arme: "Le bruit les affole : une cloche fêlée les jette au sol, où ils sautillent comme des crapauds", gite: "dans un arbre creux qui pend de partout" });
add("garkain", /gar[ck]a?in|garka[iï]n/i, "garkain", "m", "garkains", "vampire", { t: "chasse enquete disparu veille trophee", l: "ville", tags: "nuit",
  vu: ["C'est accroupi sur le toit, plus grand qu'un homme, et le museau remue.", "Quand il crie, on ne l'entend pas : on saigne simplement des oreilles."],
  tr: ["Deux mendiants ont été vidés de leur sang derrière la halle, la gorge arrachée plutôt que mordue.", "Le guet a trouvé un cheval d'attelage égorgé dans une impasse trop étroite pour qu'il s'y retourne."],
  sig: "Des tuiles écrasées par une masse accroupie et une gorge ouverte d'un coup de gueule, sans finesse", arme: "Il s'étourdit dans son propre cri si l'on ferme toutes les issues d'un lieu étroit ; l'huile à vampire fait le reste", gite: "sous les combles d'une maison dont on a perdu la clef" });
add("ekimmara", /ekimm|fleder|eki[mn]ma/i, "ekimmara", "m", "ekimmaras", "vampire", { clone: "garkain" });
add("alpe", /^alp\b|^alpe$/i, "alpe", "f", "alpes", "vampire", { t: "chasse enquete innocenter veille negociation", l: "ville ferme", tags: "sap nuit",
  vu: ["Tout le monde ici rêve de la même femme, et tout le monde se réveille plus fatigué qu'au coucher.", "Une dame pâle est passée demander l'hospitalité. Personne ne sait dire à quelle porte elle dort."],
  tr: ["Le fils du tonnelier dépérit depuis la foire ; on lui a trouvé deux points rouges au creux du genou.", "Trois apprentis sont morts dans leur sommeil, l'un après l'autre, avec le sourire."],
  sig: "Des victimes endormies sans lutte, des piqûres discrètes et un même rêve raconté par des gens qui ne se parlent pas", arme: "Elle goûte avant de boire : du sang mêlé à une décoction noire la trahit, et le contact de l'argent brise son charme", gite: "dans une chambre louée au mois et payée d'avance" });
add("bruxa", /bruxa/i, "bruxa", "f", "bruxas", "vampire", { t: "chasse enquete negociation disparu veille releve", l: "ruine cimetiere", tags: "sap nuit",
  vu: ["Une jeune femme aux cheveux noirs chante dans la ruine, sans ouvrir la bouche.", "On la voit de dos à la fontaine. L'eau, elle, ne la voit pas."],
  tr: ["Un sergent et son chien ont été plaqués contre un mur par un cri, assez fort pour fendre la pierre.", "Un marchand d'huile a été saigné à blanc. Sa bourse était pleine et son col refermé avec soin."],
  sig: "Des fissures en étoile sur les murs, là où un cri a porté, et des oiseaux morts sans blessure", arme: "Invisible, elle reste un corps : la farine, la pluie ou la cendre la dessinent, et son chant s'arrête quand elle boit", gite: "dans la chapelle d'un domaine éteint" });
add("katakan", /katakan/i, "katakan", "m", "katakans", "vampire", { t: "chasse enquete disparu innocenter veille releve", l: "ville", tags: "sap nuit",
  vu: ["Une ombre à grandes oreilles s'est décrochée du mur et la lanterne s'est éteinte.", "Il était beau parleur au comptoir. Dehors, il avait des doigts comme des faux."],
  tr: ["Quatre notables sont morts en un mois, chacun derrière une porte verrouillée.", "Le corps du changeur a été découvert à trente pieds du sol, coincé sous la charpente du grenier à sel."],
  sig: "Des entailles parallèles en hauteur, là où un homme n'atteint pas, et un sang tiré jusqu'à la dernière goutte", arme: "Il devient invisible pour frapper mais non pour saigner : la première blessure compte plus que toutes les autres", gite: "dans les étages murés d'un entrepôt" });
add("superieur", /higher vampire|vampire sup[ée]rieur/i, "vampire supérieur", "m", "vampires supérieurs", "vampire", { t: "enquete negociation chasse innocenter disparu", l: "ville", tags: "sap",
  vu: ["Un homme bien mis, courtois, que les chiens refusent de regarder.", "Il assiste aux enterrements de gens qu'il ne devrait pas connaître, et il a l'air sincèrement désolé."],
  tr: ["Cinq morts en deux saisons, tous de rang, tous sans une goutte sur le tapis.", "Un maître d'armes a été tué dans sa propre salle ; ses élèves ont vu de la fumée entrer par la serrure."],
  sig: "Un portrait vieux d'un siècle où figure un visage croisé la veille", arme: "Le soleil ne lui fait rien et l'acier non plus : seuls comptent la parole donnée et ce qu'il tient à protéger", gite: "dans un hôtel particulier dont les comptes sont irréprochables" });

/* ───────── ogroïdes ───────── */
add("nekker", /nekker/i, "nekker", "m", "nekkers", "ogroid", { grp: ["bande de nekkers", "f"], t: "nid chasse veille escorte negociation disparu", l: "foret champ route", tags: "couve faune nuit",
  vu: ["De petits bonshommes gris sortent de terre sous les roues des chariots.", "Il y en a un plus gros, peint d'ocre, qui tape sur une casserole, et les autres font ce qu'il dit."],
  tr: ["Un convoi de sel s'est arrêté pour une roue cassée ; on a retrouvé la roue.", "Ils ont volé quatorze poules, un tablier et le chaudron de la noce."],
  sig: "Des trous ronds disposés en cercle, avec de la terre fraîche et des bibelots brillants autour", arme: "Leurs terriers communiquent : bouchez-en deux, enfumez le troisième, et attendez au quatrième", gite: "dans une butte percée comme un fromage" });
add("frappeur", /^knocker|frappeur/i, "frappeur des mines", "m", "frappeurs des mines", "ogroid", { grp: ["bande de frappeurs", "f"], t: "nid negociation veille chasse disparu eloigner", l: "mine grotte", tags: "sap faune",
  vu: ["On entend cogner trois coups dans la roche, et ce n'est pas l'équipe de jour.", "Ils sont grands, tout en bras, et ils mettent leur tête contre le mur pour écouter."],
  tr: ["Une galerie étayée la veille s'est refermée comme une bouche.", "Les outils disparaissent et on les retrouve rangés par taille, là où personne n'est descendu."],
  sig: "Des marques de poings dans la roche, régulières, le long du filon", arme: "Presque aveugles, ils se guident au son : un marteau qui frappe ailleurs les entraîne où l'on veut", gite: "derrière un éboulis qu'ils ont construit eux-mêmes" });
add("trollroc", /rock troll|troll des roches/i, "troll des roches", "m", "trolls des roches", "ogroid", { t: "negociation eloigner chasse innocenter escorte recuperer", l: "montagne", tags: "sap faune",
  vu: ["Le rocher à droite du col n'y était pas la semaine dernière. Il a dit bonjour.", "Il jette des pierres grosses comme des fours, mais il prévient d'abord."],
  tr: ["Un chariot de tuiles a été écrasé, et les tuiles triées par couleur.", "Deux chevaux ont été mangés. {Le1} a laissé les fers et un tas de cailloux en paiement."],
  sig: "Des éclats de pierre tombés d'un dos et des os de cheval empilés avec un certain goût", arme: "Son dos est de roche, son ventre non ; l'alcool, une devinette ou un compliment sur sa collection ouvrent plus de passages qu'une épée", gite: "sous un surplomb décoré de fers à cheval" });
add("troll", /troll/i, "troll", "m", "trolls", "ogroid", { t: "negociation eloigner chasse innocenter recuperer capture", l: "route montagne eau", tags: "sap faune",
  vu: ["Il est assis en travers du pont et compte ses doigts à voix haute.", "Il réclame un droit de passage, mais il change d'avis sur ce qu'il veut."],
  tr: ["Le parapet est démoli et la charrette du drapier est à présent un meuble dans une grotte.", "Un collecteur d'impôts est entré en discussion avec lui et n'en est pas revenu entier."],
  sig: "Un grand tas d'objets sans valeur, soigneusement classés, et une odeur de soupe discutable", arme: "Il guérit vite mais pense lentement : ce qu'il a promis, il le tient, et ce qu'on lui a promis, il s'en souvient", gite: "sous l'arche d'un pont, derrière une porte de grange volée" });
add("cyclope", /cyclop/i, "cyclope", "m", "cyclopes", "ogroid", { t: "chasse eloigner negociation escorte veille releve", l: "montagne champ", tags: "sap faune",
  vu: ["On a d'abord cru à une tour de guet. Elle s'est baissée pour ramasser un bœuf.", "Il garde des moutons, comme nous. Seulement ce sont les nôtres."],
  tr: ["Une bergerie a été ouverte par le toit, comme on soulève un couvercle.", "Un noyer centenaire a été arraché ; on pense qu'il s'en sert de canne."],
  sig: "Une empreinte de pied longue comme un homme couché et des troncs taillés en massue", arme: "Un seul œil juge mal les distances : restez à la lisière de son bras et il frappera toujours court", gite: "dans une carrière abandonnée transformée en bergerie" });

/* ───────── draconides ───────── */
add("dragon", /dragon/i, "dragon", "m", "dragons", "draconid", { t: "negociation chasse eloigner enquete recuperer veille oeuf petit", l: "montagne", tags: "sap vol couve faune pond",
  vu: ["Une ombre a couvert trois villages à la fois, et les cloches ont sonné toutes seules.", "Il s'est posé sur le donjon en ruine, a regardé la vallée jusqu'au soir et n'a touché à rien."],
  tr: ["Un pan de forêt a brûlé en ligne droite, comme tracé à la règle.", "Quarante têtes de bétail ont disparu en un mois, toujours les plus belles, jamais les laitières."],
  sig: "Une écaille large comme un plat, tiède plusieurs jours après sa chute", arme: "Un dragon parle, calcule et se souvient ; il respecte la franchise et punit les pièges mal conçus", gite: "dans une citadelle éboulée au-dessus des nuages" });
add("phenix", /phoenix|ph[ée]nix/i, "phénix", "m", "phénix", "draconid", { t: "capture eloigner trophee chasse negociation veille", l: "montagne", tags: "vol faune",
  vu: ["À l'aube, une seconde lueur se lève du mauvais côté de la montagne.", "Un grand oiseau couleur de braise tourne au-dessus des crêtes, et la neige fond en dessous."],
  tr: ["Trois meules et un pigeonnier ont flambé sans orage ni ivrogne.", "Le torrent est monté de deux coudées : la neige du sommet a fondu en une nuit."],
  sig: "Une plume qui ne refroidit pas et un nid de cendres vitrifiées", arme: "Il meurt mal : ce qu'on abat renaît plus en colère, alors que l'eau d'un lac profond l'endort", gite: "dans un cratère de cendres, au sommet" });
add("slyzard", /slyzard/i, "slyzard", "m", "slyzards", "draconid", { t: "chasse nid escorte trophee eloigner capture releve oeuf petit", l: "montagne", tags: "vol couve faune pond",
  vu: ["Un grand lézard ailé longe la falaise et crache un feu gras qui colle.", "Il attend au-dessus du col que les mules soient engagées dans le lacet."],
  tr: ["Quatre mules et leur chargement de laine ont flambé sur la corniche.", "On a trouvé un garde cuit dans sa cotte de mailles, assis bien droit."],
  sig: "Des coulures de suif brûlé sur la roche et des mues transparentes aux arêtes", arme: "Il lui faut reprendre son souffle après chaque jet de flammes : c'est là qu'un carreau le cloue au sol", gite: "sur une corniche tapissée d'os noircis" });
add("cocatrix", /cockatrice|cocatrix/i, "cocatrix", "m", "cocatrix", "draconid", { t: "chasse nid trophee capture enquete oeuf", l: "ferme ruine", tags: "vol couve faune pond",
  vu: ["C'est un coq pour la tête, un serpent pour le reste et un cauchemar pour l'ensemble.", "On l'entend caqueter au fond des celliers. Plus personne n'ose descendre au vin."],
  tr: ["Un tonnelier a reçu un coup de bec derrière l'oreille ; il est mort avant la dernière marche.", "Toutes les souris de la cave sont mortes, le chat aussi, et le vin a tourné."],
  sig: "Des perforations nettes au défaut des os et des plumes mêlées d'écailles", arme: "Il vise toujours l'organe et jamais l'armure ; un miroir ne le tue pas, mais son reflet lui fait perdre un temps précieux", gite: "au fond d'une cave, derrière les barriques crevées" });
add("basilic", /basilisk|basilic/i, "basilic", "m", "basilics", "draconid", { clone: "cocatrix" });
add("wyverne", /wyvern|vouivre/i, "wyverne", "f", "wyvernes", "draconid", { t: "chasse nid escorte eloigner trophee capture releve oeuf petit", l: "montagne champ", tags: "vol couve faune pond",
  vu: ["Une bête ailée à queue de scorpion tourne au-dessus des pâtures vers la fin du jour.", "Elle prend le soleil dans le dos : on voit l'ombre, puis on ne voit plus la brebis."],
  tr: ["Neuf moutons ont été enlevés en deux semaines, et un chien rendu en morceaux.", "Un berger a été piqué au côté ; il a gonflé jusqu'à fendre sa ceinture et il est mort au matin."],
  sig: "Un dard brisé dans une clôture et des carcasses lâchées de haut, les os en miettes", arme: "Elle pique avant de mordre : un mouton bourré d'herbes amères et un filet lesté la gardent au sol", gite: "sur un piton que les corbeaux évitent" });

add("fourchue", /forktail|queue.fourchue/i, "queue-fourchue", "f", "queues-fourchues", "draconid", { clone: "wyverne" });

/* ───────── reliques ───────── */
add("follet", /godling|^follet|farfadet/i, "follet", "m", "follets", "relict", { t: "innocenter negociation retrouver eloigner enquete", l: "ferme foret", tags: "sap faune",
  vu: ["Un gosse bleu avec des yeux de hibou rit derrière la haie. Aucun de nous n'a de gosse bleu.", "Quelqu'un chante des chansons très grossières dans la cheminée, d'une voix d'enfant."],
  tr: ["Le lait est bu, les sabots sont noués ensemble et la truie porte un bonnet.", "Les outils du voisin sont dans notre grange et nos poules sont dans son lit."],
  sig: "Des petits pieds nus dans la farine et un trésor de billes, de boutons et de dents de lait", arme: "Il fuit les cris et ne résiste ni aux histoires ni aux souliers rouges ; il voit tout ce qui se passe la nuit", gite: "dans un terrier douillet, sous les racines d'un chêne" });
add("shaelmaar", /shaelmaar/i, "shaelmaar", "m", "shaelmaars", "relict", { t: "chasse eloigner capture disparu escorte", l: "mine montagne grotte", tags: "faune",
  vu: ["Une boule de pierre a remonté la pente. Je sais dans quel sens roulent les pierres.", "Le sol gronde, la bière tremble dans les chopes, puis un puits s'effondre."],
  tr: ["Trois caves se sont éventrées dans la même rue, en ligne droite.", "Deux terrassiers ont été écrasés dans leur propre tranchée, sans marque de griffe ni de dent."],
  sig: "Des tunnels ronds et polis, larges d'une toise, sans un coup de pioche", arme: "Aveugle, il suit les vibrations : il fonce sur ce qui fait du bruit et s'assomme contre ce qui n'en fait pas", gite: "dans une poche rocheuse, sous le filon" });
add("leshen", /\bleshen\b|leszy|l[ée]chy/i, "leshen", "m", "leshens", "relict", { t: "negociation chasse disparu enquete escorte eloigner releve", l: "foret", tags: "sap faune vieux",
  vu: ["Un arbre portait un crâne de cerf. Nous sommes repassés une heure après et il avait changé de côté.", "Les corbeaux se taisent tous en même temps, et c'est à ce moment-là qu'il faut courir."],
  tr: ["Un charbonnier a été retrouvé à dix pieds du sol, traversé par des racines qui avaient l'air d'y être depuis toujours.", "Les loups ont encerclé la coupe sans mordre personne ; ils attendaient."],
  sig: "Des totems d'os et de branches, liés par des racines vivantes, et des loups qui obéissent", arme: "Sa force tient à ses totems, et souvent à une personne marquée par lui : brisez les premiers, éloignez la seconde", gite: "au cœur du bois, dans un cercle où rien n'a été coupé" });
add("sylvain", /sylvan|sylvain/i, "sylvain", "m", "sylvains", "relict", { t: "negociation innocenter eloigner recuperer retrouver", l: "foret ferme", tags: "sap faune",
  vu: ["Un gros bonhomme cornu à pattes de bouc nous a insultés en vers, puis il a volé le fromage.", "On reçoit des pommes de pin sur la tête, et elles sont lancées avec talent."],
  tr: ["Un champ d'orge a été moissonné de nuit, et la moitié du grain laissée en sacs devant l'église.", "Le garde champêtre a été ficelé tout nu à un épouvantail."],
  sig: "Des empreintes de sabots fendus marchant debout et des noyaux de cerises crachés en tas", arme: "Il est vaniteux, joueur et gourmand : un pari perdu le lie plus sûrement qu'une corde", gite: "dans un grenier à foin aménagé avec goût" });
add("fiellon", /^fiend|fiellon|chort|tchort/i, "fiellon", "m", "fiellons", "relict", { t: "chasse disparu escorte trophee eloigner enquete releve", l: "foret marais", tags: "faune",
  vu: ["Une masse à ramure est sortie du taillis, avec un troisième œil au milieu du front. Après, on ne se souvient pas.", "Le garde forestier marche en rond depuis lundi et jure que c'est encore lundi."],
  tr: ["Un chêne de deux brasses est fendu à hauteur de poitrail, et l'attelage qui passait dessous est en charpie.", "Six chasseurs sont partis avec des épieux. L'épieu le mieux conservé tient dans une poche."],
  sig: "Des troncs écorcés par des bois énormes et des témoins à qui il manque une heure", arme: "Son troisième œil hypnotise ; l'éblouir ou se boucher la vue au bon moment annule son meilleur tour", gite: "dans une clairière piétinée, au plus loin des sentiers" });

/* ───────── insectoïdes ───────── */
add("reine", /endrega.*queen|reine endriague/i, "reine endriague", "f", "reines endriagues", "insectoid", { t: "nid chasse trophee disparu escorte oeuf", l: "marais foret", tags: "couve faune pond",
  vu: ["Une chose bardée de plaques, haute comme un toit, est sortie des saules et les autres se sont écartées.", "Le sol grouille autour d'elle. On dirait qu'elle marche sur ses propres enfants."],
  tr: ["Un attelage a été couvert de cocons en moins d'une heure, conducteur compris.", "La digue est percée de galeries et rend de l'eau par vingt trous."],
  sig: "Des cocons gros comme des tonneaux et une bave blanche qui durcit à l'air", arme: "Elle défend ses œufs avant sa vie : une torche approchée des cocons lui fait oublier toute prudence", gite: "au centre d'une nappe de cocons, sous les saules" });
add("endriague", /endr[ei]a?g|kikimor/i, "endriague", "f", "endriagues", "insectoid", { grp: ["nichée d'endriagues", "f"], t: "nid chasse veille trophee escorte disparu oeuf", l: "marais foret", tags: "couve faune pond",
  vu: ["De grosses bêtes à pinces traversent le chemin en file, comme des fourmis qui auraient mangé des moutons.", "Ça cliquette dans les roseaux, et ça cliquette aussi de l'autre côté."],
  tr: ["Un veau a été emporté à six pattes, en travers du dos.", "Le bac est échoué et son passeur collé au mât par une espèce de colle blanche."],
  sig: "Des carapaces vides, des cocons accrochés bas et des perforations par paires", arme: "Les cocons brûlent bien et les adultes accourent : mettez le feu au nid, puis tenez le seul passage au sec", gite: "dans un bosquet noyé, sous des rideaux de cocons" });
add("scorpion", /scorpion/i, "scorpion géant", "m", "scorpions géants", "insectoid", { t: "chasse escorte trophee capture disparu releve", l: "desert", tags: "faune",
  vu: ["Une dune s'est levée sur huit pattes au milieu de la caravane.", "Au clair de lune il brille en vert. C'est très beau, paraît-il, de loin."],
  tr: ["Deux dromadaires ont été coupés net, et leurs chameliers n'ont eu que le temps de le dire.", "Une tente a été transpercée par un dard long comme une rapière."],
  sig: "Des sillons par huit dans le sable et un trou d'aiguillon large comme le pouce", arme: "Ses pinces parent, sa queue tue : forcez-le à se retourner sur un sol dur, il ne peut plus s'enfouir", gite: "dans une fosse de sable, sous une corniche" });
add("epouvanteur", /frightener|[ée]pouvanteur|terrifiant/i, "épouvanteur", "m", "épouvanteurs", "insectoid", { t: "chasse disparu escorte enquete trophee releve", l: "montagne desert", tags: "faune",
  vu: ["Tout le monde a couru avant même de savoir pourquoi. Le bruit est venu ensuite.", "C'est une montagne de griffes, et ses yeux brillent comme des vitraux."],
  tr: ["Un fortin a été ouvert comme une noix, garnison comprise.", "Les chevaux se sont jetés dans le ravin plutôt que de rester sur la route."],
  sig: "Des griffures profondes d'une main dans la roche et des animaux morts de peur à cent pas", arme: "Il chasse à l'ouïe et déteste les sons aigus : une cloche ou un sifflet le désoriente", gite: "au bout d'un défilé sans écho" });
add("arachas", /arac?ha[cs]/i, "arachas", "m", "arachas", "insectoid", { t: "chasse disparu trophee escorte nid releve oeuf", l: "marais foret egout", tags: "couve faune pond",
  vu: ["Une souche fleurie a fait trois pas vers nous.", "Il y avait une grande fleur rouge dans la vase, et ma chèvre est allée la sentir."],
  tr: ["Un cueilleur de tourbe a été retrouvé suspendu dans une toile, avec deux chevreuils et le chien.", "La sente est couverte de fils gros comme des cordes ; la hache s'y colle."],
  sig: "Des toiles épaisses tendues à hauteur de cheval et une odeur de venin acide", arme: "Son dos est une forteresse, son ventre une outre : le feu fait fondre ses toiles et l'oblige à se dresser", gite: "sous un dôme de toile, dans la partie la plus humide" });
add("barbegazi", /barbegazi/i, "barbegazi", "m", "barbegazis", "insectoid", { grp: ["colonie de barbegazis", "f"], t: "nid veille escorte trophee eloigner", l: "montagne mine", tags: "couve faune",
  vu: ["Des boules de givre avec de grands pieds glissent sur la pente et vous sautent aux mollets.", "La neige siffle, et ce n'est pas le vent."],
  tr: ["Un colporteur a perdu sept orteils et ses deux chaussures.", "Les réserves de lard du refuge sont mangées jusqu'à la ficelle."],
  sig: "Des tunnels étroits dans la neige durcie et des morsures gelées sur les bords", arme: "Ils craignent la chaleur au point de fuir une bouillotte ; leur sifflement précède l'avalanche", gite: "dans une congère qui ne fond pas l'été" });
add("scolopendre", /centipede|scolopendre/i, "scolopendre géante", "f", "scolopendres géantes", "insectoid", { grp: ["colonie de scolopendres géantes", "f"], t: "nid chasse veille escorte trophee oeuf", l: "foret champ mine", tags: "couve faune pond",
  vu: ["Ça sort de terre, ça se dresse, et il y a encore des pattes qui sortent.", "Le valet a cru voir bouger la haie. Elle avait trop de pieds."],
  tr: ["Le potager est labouré par en dessous et le chien a disparu avec sa niche.", "Un faucheur a reçu un jet de bave au visage ; il ne voit plus et l'os se montre."],
  sig: "Des monticules de terre meuble en ligne et des gouttes de bave qui ont blanchi les pierres", arme: "Elles attaquent ce qui marche : immobile sur une pierre large, on les entend venir et l'on frappe entre deux anneaux", gite: "sous un verger, dans des galeries humides" });
add("glustyworp", /glustyw?v?orp/i, "glustyworp", "m", "glustyworps", "insectoid", { t: "chasse escorte disparu trophee veille releve", l: "eau marais", tags: "faune",
  vu: ["Une chose longue comme trois barques est passée sous la nôtre, et elle a mis du temps à finir de passer.", "L'eau se soulève en bosse et remonte le courant."],
  tr: ["Un bac chargé de tonneaux a été tiré par le fond, câble compris.", "On a repêché une rame mordue en deux ; elle était en frêne."],
  sig: "Des segments de carapace sur la grève et des berges sapées en arc de cercle", arme: "Il avale tout ce qui flotte : un baril de chaux ou de poix fait plus que dix harpons", gite: "dans une fosse, à l'endroit où l'eau ne gèle jamais" });

/* ───────── maudits ───────── */
add("lubberkin", /lubberkin|lutin gardien/i, "lubberkin", "m", "lubberkins", "cursedone", { t: "negociation recuperer enquete innocenter malediction", l: "ferme ville", tags: "sap avorton",
  vu: ["Un marmot translucide se tient chaque nuit devant la même porte et n'entre pas.", "Quelqu'un remet la couverture sur les enfants qui se découvrent. La mère dormait."],
  tr: ["Il a guidé un homme jusqu'à une tombe sans nom, puis il s'est assis.", "Rien n'est cassé, rien n'est volé, et la maisonnée ne dort plus."],
  sig: "De petites traces qui commencent au seuil et mènent toujours au même coin de terre", arme: "Il ne ment pas et ne s'écarte pas : le suivre jusqu'au bout suffit, à condition de supporter ce qu'il montre", gite: "sous le seuil de la maison où il aurait dû naître" });
add("avorton", /botchling|avorton/i, "avorton", "m", "avortons", "cursedone", { t: "malediction enquete chasse veille innocenter", l: "ferme ville", tags: "avorton nuit",
  vu: ["Ça a la taille d'un nouveau-né et ça rampe sous le lit des femmes grosses.", "On entend pleurer un nourrisson dans une maison où il n'y en a pas."],
  tr: ["Deux femmes ont perdu leur enfant à une semaine d'écart et se sont réveillées exsangues.", "La sage-femme a vu une petite main sortir de sous le plancher. Elle a quitté le métier."],
  sig: "De la terre de tombe sous un lit et des morsures de gencives déjà pourvues de dents", arme: "Enragé, il grandit ; appelé par un nom et porté dans des bras, il redevient ce qu'il aurait dû être", gite: "sous un seuil, dans une fosse à peine plus longue qu'un pain" });
add("vendigo", /[vw]endigo/i, "vendigo", "m", "vendigos", "cursedone", { t: "chasse disparu malediction enquete escorte releve", l: "montagne foret", tags: "sap nuit maudit",
  vu: ["Il est si maigre qu'on le perd de vue quand il se met de profil.", "Il appelle avec la voix de ceux qu'il a mangés. Le cousin a reconnu sa femme."],
  tr: ["Le refuge était fermé du dedans, les vivres intacts, et il ne restait des six hommes que les bottes.", "Un trappeur est rentré seul, gras et souriant, au bout de quarante jours de neige."],
  sig: "Des traces de pieds nus très espacées dans la neige et des os humains rongés près de vivres intacts", arme: "Sa faim ne s'éteint pas mais le feu l'effraie ; son cœur est de glace, il faut le fondre pour en finir", gite: "dans un refuge d'altitude enfoui sous la neige" });
add("archespore", /ac?r?chespore|archespore|[ée]chinops/i, "archespore", "f", "archespores", "cursedone", { grp: ["bosquet d'archespores", "m"], t: "nid enquete trophee chasse malediction", l: "champ cimetiere ferme", tags: "sang",
  vu: ["Les fleurs du fond du pré tournent la tête quand on passe, et le soleil est de l'autre côté.", "Des plantes hautes comme un cheval ont poussé en une nuit sur un sol où rien ne venait."],
  tr: ["Le chevrier a été piqué par une graine lancée à trente pas ; il a eu le temps de nous le raconter.", "Quatre oies et un apprenti ont été digérés dans la même corolle."],
  sig: "Des racines gorgées de rouge et des épines noires plantées jusque dans le bois", arme: "Elles brûlent mal vertes mais mieux après une gelée ; tant que le sang versé dessous n'est pas lavé, elles repoussent", gite: "sur un carré de terre où l'herbe ordinaire refuse de pousser" });
add("garou", /werewol|loup.garou/i, "loup-garou", "m", "loups-garous", "cursedone", { t: "chasse malediction enquete capture innocenter disparu releve", l: "foret ferme", tags: "sap nuit garou maudit",
  vu: ["Il marchait debout et il a soulevé le loquet. Aucun loup de ma connaissance ne soulève le loquet.", "On l'entend hurler, puis on l'entend pleurer, et c'est la même gorge."],
  tr: ["Le rebouteux a été ouvert de l'épaule à la hanche, et sa porte refermée derrière lui.", "Trois veaux tués en une nuit de pleine lune, un seul mangé."],
  sig: "Des empreintes de loup qui deviennent des pieds nus au bord du ruisseau", arme: "Il se guérit sous la lune et connaît chaque sentier : l'argent, l'huile de maudit et un nom d'homme crié à temps le ralentissent", gite: "dans une cabane de chasse dont la porte se verrouille de l'extérieur" });
add("chatgarou", /werecat|chat.garou/i, "chat-garou", "m", "chats-garous", "cursedone", { t: "enquete malediction chasse innocenter capture", l: "ville ferme foret", tags: "sap nuit garou maudit",
  vu: ["Une bête longue et souple a sauté du toit de la halle sur celui du temple. Il y a vingt pieds.", "Elle s'est assise devant le feu, comme chez elle, puis elle s'est souvenue de nous."],
  tr: ["Un veilleur a été griffé au visage par quelque chose qui jouait encore quand on est arrivé.", "Les pigeonniers sont vides et les corps sont alignés sur les seuils, comme des cadeaux."],
  sig: "Des poils longs accrochés à dix pieds de haut et des griffures rétractées près d'une chemise pliée", arme: "Il aime jouer avec sa proie, et la valériane le trouble : on a le temps de lui parler avant qu'il ne tue", gite: "dans les combles d'une maison habitée" });

/* ───────── élémentaires et constructs ───────── */
const elem = (key, re, n, l, vu, tr, sig, arme) => add(key, re, n, "m", n.replace("élémentaire", "élémentaires"), "elementa", { t: "neutraliser chasse enquete veille recuperer invocateur", l, tags: "cree lieu", vu, tr, sig, arme, gite: "autour d'un cercle de pierres dont une manque" });
elem("eterre", /elemental.*earth|[ée]l[ée]mentaire de terre/i, "élémentaire de terre", "route champ", ["Une butte s'est levée, a regardé la route, et s'est mise dessus.", "Il tasse la terre derrière lui, comme un jardinier consciencieux et haut de trois toises."], ["La tour de guet a été poussée, doucement, jusqu'à ce qu'elle tombe.", "Deux charretiers ont été enterrés debout. On voyait encore les chapeaux."], "De la terre d'une couleur étrangère au pays, tassée en pas carrés", "Il tire sa force du sol : sur un plancher, un pont ou la roche nue, il s'effrite");
elem("eglace", /elemental.*ice|[ée]l[ée]mentaire de glace/i, "élémentaire de glace", "ferme champ", ["Une statue de givre marche dans le verger, et nous sommes en moisson.", "Le puits a gelé jusqu'au fond, puis quelque chose en est sorti en craquant."], ["Un laboureur et ses bœufs ont été pris debout dans la glace, au milieu du sillon.", "La récolte est perdue sur trente arpents, gelée en rond."], "Un givre en motifs réguliers, comme dessinés, qui ne fond pas au soleil", "La chaleur le ralentit et les coups lourds le fendent ; il se répare s'il trouve de l'eau");
elem("efeu", /elemental.*fire|[ée]l[ée]mentaire de feu|ifrit/i, "élémentaire de feu", "ferme champ", ["Un brasier se promène. Il s'arrête aux portes et il attend qu'on ouvre.", "On a cru à un incendie, sauf qu'il a fait demi-tour."], ["La forge a brûlé avec le forgeron, et l'enclume a coulé.", "Trois granges en cinq nuits, et un sillon de terre cuite entre les trois."], "Des pas de brique vernissée imprimés dans l'argile et des pierres éclatées", "L'eau ne fait que l'irriter ; privé d'air ou enfermé dans un cercle de sable, il tombe en cendres");
add("elementaire", /elemental|[ée]l[ée]mentaire/i, "élémentaire", "m", "élémentaires", "elementa", { clone: "eterre" });
add("golem", /golem/i, "golem", "m", "golems", "elementa", { t: "neutraliser recuperer enquete chasse veille motarret", l: "ruine tour", tags: "cree ordre",
  vu: ["Un homme de pierre fait le tour du domaine, jour et nuit, à la même allure. Il a creusé son chemin.", "Il ne répond pas, il ne dort pas, et il a fermé la grille derrière lui."],
  tr: ["Le notaire voulait seulement passer. On l'a ramassé avec sa serviette.", "Un mur neuf barrait la ronde : il n'y a plus de mur, et le maçon boite."],
  sig: "Un sentier usé dans le dallage, toujours le même, et des runes gravées sur un front lisse", arme: "Il obéit à la lettre d'un ordre : trouvez la phrase exacte et il s'arrête, ou l'embûche du terrain et il tombe", gite: "sur les marches de ce qu'on lui a dit de garder" });
add("armure", /living armou?r|armure vivante/i, "armure vivante", "f", "armures vivantes", "elementa", { t: "neutraliser recuperer enquete veille chasse motarret", l: "ruine tour", tags: "cree ordre",
  vu: ["La vieille armure du grand escalier n'est plus sur son socle, et il manque aussi l'épée.", "Le heaume s'est relevé. Dedans, il y avait la nuit."],
  tr: ["Un valet a été cloué à la porte qu'il voulait ouvrir.", "Des pillards sont entrés à huit. On a retrouvé huit paires de bottes devant la porte, vides ou presque."],
  sig: "Des pas ferrés dans la poussière qui s'arrêtent à un socle vide", arme: "Il n'y a personne à blesser à l'intérieur : visez les courroies, elle se défait comme un paquet", gite: "devant une salle dont elle garde l'entrée" });

/* ───────── hybrides ───────── */
add("succube", /succub/i, "succube", "m", "succubes", "hybrid", { t: "innocenter negociation eloigner enquete chasse", l: "ville", tags: "sap nuit",
  vu: ["Une belle étrangère à cornes de chèvre reçoit, la nuit, dans la maison du bout. On fait la queue par le jardin.", "Des sabots montent l'escalier de l'auberge et ne redescendent qu'à l'aube."],
  tr: ["Le chantre a perdu dix livres et trouvé le sourire ; sa femme exige qu'on fasse quelque chose.", "Un jeune homme de bonne famille est mort au lit, en chemise, et le scandale refuse de s'éteindre."],
  sig: "Des empreintes de sabots menus sur un parquet ciré et un parfum de musc et de pain chaud", arme: "Il préfère la conversation au combat, mais ses cornes ne sont pas décoratives ; il entend un mensonge avant la fin de la phrase", gite: "dans une chambre tendue de rouge, au bout de la rue, la seule dont le loyer soit payé d'avance" });
add("manticore", /manticor/i, "manticore", "f", "manticores", "hybrid", { t: "chasse escorte trophee capture eloigner releve petit", l: "montagne foret", tags: "vol couve faune",
  vu: ["Un lion rouge avec des ailes et une queue de scorpion. Mon frère a ri, au début.", "Elle feule comme une trompette crevée, et l'écho a peur de répondre."],
  tr: ["Un chasseur de la châtellenie a été criblé d'épines longues comme des plumes d'oie.", "Un poulain a été emporté par-dessus une palissade de douze pieds."],
  sig: "Des épines creuses fichées en éventail et des empreintes de gros félin qui s'interrompent net", arme: "Sa queue frappe par-dessus sa tête : un bouclier haut, un contrepoison, et sans ses ailes elle n'est plus qu'un lion", gite: "dans un creux de falaise jonché d'épines" });
add("harpie", /harpy|harpie/i, "harpie", "f", "harpies", "hybrid", { grp: ["volée de harpies", "f"], t: "nid chasse veille escorte recuperer oeuf", l: "montagne cote", tags: "vol couve faune pond",
  vu: ["Des femmes-oiseaux tournent autour du rocher et répètent les gros mots qu'on leur crie.", "Elles volent tout ce qui brille, et elles ont de bons yeux."],
  tr: ["On a arraché au crieur sa cloche, son chapeau et un bout d'oreille.", "Le linge est souillé, les poules sont mortes de peur et le calice du temple a disparu."],
  sig: "Des plumes grasses, des fientes brûlantes et un nid garni de cuillers et de boucles", arme: "Elles attaquent toutes à la fois mais aucune ne veut être la première : abattez la meneuse et la volée s'éparpille", gite: "sur une aiguille rocheuse blanche de fientes" });
add("griffon", /griffin|griffon/i, "griffon", "m", "griffons", "hybrid", { t: "chasse eloigner escorte nid trophee capture releve oeuf petit", l: "montagne champ", tags: "vol couve faune pond",
  vu: ["Il a plané une bonne minute avant de choisir. Il a pris le cheval le plus cher.", "Un aigle, a dit le petit. Puis il s'est posé, et il a fallu lever la tête."],
  tr: ["Un attelage a été soulevé avec son brancard, et reposé moins délicatement une lieue plus loin.", "Deux archers sont montés le tirer. On a redescendu les arcs."],
  sig: "Des plumes longues comme l'avant-bras et des pelotes d'os recrachées sous un perchoir", arme: "Il protège son aire et son compagnon : le nerprun l'attire, un carreau dans l'aile l'oblige à se battre à terre", gite: "dans une tour sans toit, au-dessus de la vallée" });
add("sirene", /\bsiren|sir[eè]ne/i, "sirène", "f", "sirènes", "hybrid", { grp: ["bande de sirènes", "f"], t: "nid negociation escorte disparu veille recuperer", l: "cote", tags: "sap vol faune",
  vu: ["De belles filles sur les récifs nous font signe, et les vieux se bouchent les oreilles.", "Elles chantent. Puis elles ouvrent les ailes, et elles ne sont plus belles du tout."],
  tr: ["Deux barques ont mis le cap droit sur les brisants, par temps clair, avec des hommes qui souriaient.", "Le fanal du chenal a été éteint trois nuits de suite."],
  sig: "Des écailles d'argent sur les récifs et des noyés griffés aux épaules", arme: "De la cire dans les oreilles et un filet : mouillées, elles volent mal, et à terre elles rampent", gite: "dans une grotte marine que la marée ferme" });

/* ───────── bêtes ───────── */
add("panthere", /panther|panth[eè]re/i, "panthère", "f", "panthères", "beast", { t: "chasse capture eloigner enquete escorte petit", l: "foret", tags: "faune couve nuit",
  vu: ["Deux yeux verts dans un arbre, et l'arbre a grogné.", "Une grande chatte noire traverse le village la nuit, sans se presser."],
  tr: ["Un chevreuil est suspendu dans la fourche d'un hêtre, à moitié mangé.", "Une chèvre a été prise à l'attache, et la chaîne n'a pas tinté."],
  sig: "Des carcasses hissées dans les arbres et de larges coussinets sans marque de griffes", arme: "Elle revient chaque nuit à sa réserve et n'attaque que ce qui lui tourne le dos", gite: "sur une branche maîtresse, au-dessus d'un point d'eau" });
add("warg", /warg/i, "warg", "m", "wargs", "beast", { grp: ["meute de wargs", "f"], t: "chasse nid escorte veille eloigner enquete petit", l: "foret champ route", tags: "faune couve nuit",
  vu: ["Des loups plus hauts qu'un veau, et le premier attend que les autres aient fini de vous entourer.", "Ils ne hurlent pas. Ils se regardent, et ils partent chacun de leur côté."],
  tr: ["Un cheval de trait a été tué dans les brancards et le postillon poursuivi jusque sur le toit du relais.", "Ils ont pris les deux chiens de berger d'abord, le troupeau ensuite."],
  sig: "Des empreintes de loup larges comme une assiette et un cercle de pistes autour de chaque proie", arme: "La meute attend le signal du chef : blessez-le le premier, les autres se disputeront sa place au lieu de vous", gite: "dans un ravin fouillé de terriers" });
add("loup", /^wol(f|ves)|^loup/i, "loup", "m", "loups", "beast", { grp: ["meute de loups", "f"], t: "chasse nid veille eloigner escorte enquete petit", l: "foret champ montagne", tags: "faune couve",
  vu: ["Ils viennent jusqu'à la bergerie, et ils sont maigres à faire pitié. À faire peur aussi.", "On les entend de trois côtés à la fois. Le quatrième, c'est la rivière."],
  tr: ["Dix-sept brebis égorgées et une seule emportée.", "Un gamin qui portait le lait est monté dans un arbre et y a passé deux nuits."],
  sig: "Des crottes pleines de poils et une piste en file indienne, chaque patte dans la trace de l'autre", arme: "Ils évitent la fumée et le fer ; une rangée de chiffons sur une corde les tient mieux qu'un mur", gite: "sous une souche, au fond du bois" });
add("sanglier", /boar|sanglier/i, "sanglier", "m", "sangliers", "beast", { grp: ["harde de sangliers", "f"], t: "chasse veille eloigner nid capture", l: "foret champ", tags: "faune couve",
  vu: ["Le gros mâle a des défenses comme des serpes et il connaît l'heure de la relève.", "Ils traversent le champ en ligne, comme des soldats, et il ne reste derrière que des soldats passés."],
  tr: ["Deux arpents de raves labourés en une nuit, et pas dans le bon sens.", "Le piqueur a eu la cuisse ouverte. Il est mort en maudissant le lièvre qu'il cherchait."],
  sig: "Des boutis profonds, des troncs frottés de boue et des soies grises", arme: "Il charge tout droit et ne tourne pas : un épieu calé au sol et beaucoup de sang-froid suffisent", gite: "dans une bauge, au milieu des ronces" });
add("ours", /\bbear\b|^ours/i, "ours brun", "m", "ours bruns", "beast", { t: "chasse capture eloigner enquete innocenter trophee petit", l: "ferme foret", tags: "faune couve",
  vu: ["Il est entré dans la laiterie par le mur.", "Il porte trois vieilles flèches dans le dos et elles n'ont pas amélioré son humeur."],
  tr: ["Douze ruches renversées et l'apiculteur recousu de partout.", "Un bûcheron a été retrouvé sous des branches et des feuilles, comme une provision."],
  sig: "Des troncs griffés plus haut qu'un cavalier et une proie recouverte de mousse", arme: "Il se dresse avant de frapper ; le miel, le poisson pourri et la patience le mènent où l'on veut", gite: "dans une grotte peu profonde, au-dessus du ruisseau" });
const dom = (key, re, n, g, pl, o) => add(key, re, n, g, pl, "beast", { t: "retrouver innocenter capture livrer eloigner petit", l: "ferme champ route", ...o, tags: "dom " + (o.tags ?? "") });
dom("serpent", /serpent|snake|vip[eè]re/i, "serpent", "m", "serpents", { t: "capture eloigner innocenter enquete chasse", vu: ["Un serpent long comme un manche de fourche dort sur la pierre du seuil.", "Il passe sous la porte chaque soir, à l'heure de la soupe."], tr: ["Un nourrisson et un chien ont été mordus ; seul le chien a survécu.", "La cuisinière est morte d'une piqûre au poignet, la main dans le garde-manger."], sig: "Une mue entière sous le plancher et deux piqûres écartées d'un doigt", arme: "Il cherche la chaleur : une brique tiède dans un sac fait un excellent piège", gite: "entre les pierres du four à pain" });
dom("cerf", /deer|stag|cerf/i, "cerf", "m", "cerfs", { t: "retrouver eloigner capture innocenter livrer", l: "foret", vu: ["Un grand cerf blanc s'arrête au bord du pré et regarde les gens dans les yeux.", "Il a traversé la noce sans hâte, et la mariée l'a suivi des yeux plus longtemps que son mari."], tr: ["Les jeunes pousses du verger du seigneur sont broutées jusqu'au bois.", "Un veneur a été encorné et son cor de chasse écrasé avec un soin particulier."], sig: "Des frottis hauts sur l'écorce et un ruban ancien noué à un andouiller", arme: "Il ne fuit pas qui marche contre le vent et sans fer sur soi", gite: "dans une clairière où l'on n'entend rien" });
dom("chien", /\bdog\b|^chien/i, "chien", "m", "chiens", { l: "ferme ville route", vu: ["Un grand chien roux dort sur la tombe et montre les dents aux fossoyeurs.", "Il suit les gens jusqu'au pont, s'assied, et les regarde partir."], tr: ["Il a mordu le percepteur, et il est le seul à l'avoir fait.", "Une oie est morte et l'on cherche un coupable."], sig: "Une empreinte à laquelle il manque un doigt et un collier rongé", arme: "Il obéit à un seul mot, et quelqu'un le connaît encore", gite: "sous la charrette de son ancien maître" });
dom("chat", /\bcat\b|^chat/i, "chat", "m", "chats", { l: "ville ferme", vu: ["Un chat noir entre au temple par la grande porte et choisit toujours le même banc.", "Il était sur le rebord de la fenêtre la veille de chacun des trois enterrements."], tr: ["Les rats ont repris la halle depuis sa disparition.", "La nappe d'autel est en charpie et l'on parle déjà de sorcellerie."], sig: "Des poils sur un coussin de prix et des souris alignées", arme: "Il vient au poisson séché, jamais quand on l'appelle", gite: "chez une voisine qui le nourrit aussi" });
dom("cheval", /horse|cheval/i, "cheval", "m", "chevaux", { l: "route ferme champ", vu: ["Un cheval sellé, sans cavalier, passe chaque matin au grand trot et repart vers la forêt.", "C'est une bête de prix, bai foncé, une balzane à l'arrière, et qui déteste les chapeaux."], tr: ["Il a défoncé la porte de l'écurie à coups de sabot, la nuit même du vol.", "Un palefrenier a eu trois côtes cassées et refuse d'expliquer pourquoi."], sig: "Un fer posé par un maréchal militaire et une marque brûlée par-dessus une autre", arme: "Il s'approche de qui siffle une certaine marche de cavalerie", gite: "dans un pré clos, chez quelqu'un qui n'a pas de chevaux" });
dom("boeuf", /\box\b|b[œo]e?uf/i, "bœuf", "m", "bœufs", { l: "ferme champ", vu: ["Un bœuf roux aux cornes sciées a été vu sur trois foires, sous trois noms.", "Il s'est planté au milieu du gué et rien ne l'en fait bouger."], tr: ["La clôture est couchée et le potager du prêtre n'est plus qu'un souvenir.", "Sans lui, on laboure avec les beaux-frères."], sig: "Une encoche à l'oreille gauche recoupée récemment", arme: "Il suit le sel et la voix de l'enfant qui le menait", gite: "derrière l'étable d'un maquignon" });
dom("mule", /mule|mulet/i, "mule", "f", "mules", { l: "route montagne ferme", vu: ["Une mule grise, bâtée, remonte le col toute seule et s'arrête à chaque auberge.", "Elle a encore ses sacoches, et elle mord qui les touche."], tr: ["Elle a envoyé deux douaniers chez le rebouteux.", "Le convoi est reparti sans elle, et sans ce qu'elle portait."], sig: "Des sabots parés à la mode des contrebandiers, fer à l'envers", arme: "Elle ne passe un pont que si on lui parle poliment", gite: "à l'écurie d'une auberge qui dit ne pas l'avoir vue" });
dom("oiseau", /bird|oiseau|corbeau|raven/i, "oiseau", "m", "oiseaux", { l: "ville foret", vu: ["Un oiseau noir se pose chaque soir sur l'enseigne et répète une phrase dans une langue étrangère.", "Il porte une bague à la patte et regarde les serrures."], tr: ["Il a volé une boucle, une clef et un œil de verre.", "Il a dit au marché, à voix haute, ce que le drapier pense de la bourgmestre."], sig: "Une plume taillée et une bague gravée d'un chiffre", arme: "Il descend pour une noix et se tait dès qu'on le couvre", gite: "dans le clocher, avec sa collection" });

dom("orycterope", /aardvark|oryct[ée]rope/i, "oryctérope", "m", "oryctéropes", { l: "champ route", vu: ["Un animal à groin et à grandes oreilles a traversé le marché ventre à terre, sans rien acheter.", "Il creuse sous la fontaine comme s'il savait ce qu'il cherche."], tr: ["L'enclos a été retourné de l'intérieur, et le jardin d'à côté aussi.", "Il a fait un trou dans l'allée du notaire, puis un autre dans le notaire, sans gravité."], sig: "Des trous bien nets, une griffe polie et des fourmilières vidées à la ronde", arme: "Un pot de miel et de fourmis l'amène à vos pieds ; un cri le fait s'enterrer sur place", gite: "dans un terrier creusé sous une remise" });
for (const s of S) {
  s.tags = ` ${s.tags ?? ""} `;
  for (const k of ["t", "l"]) if (typeof s[k] === "string") s[k] = s[k].split(" ");
}
export const SPECIES = S;
export const byKey = Object.fromEntries(S.map(s => [s.key, s]));
