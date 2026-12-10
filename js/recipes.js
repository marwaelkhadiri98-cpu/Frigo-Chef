/**
 * Frigo Chef — base locale de recettes.
 * Les noms d'ingrédients sont en français courant : le moteur les normalise
 * (minuscules, accents, pluriel) avant de les comparer au frigo.
 *
 * tags :
 * - vegetarien : aucun ingrédient requis n'est carné ni poisson
 * - plat : plat principal
 * - petit-dej : petit-déjeuner ou encas
 * Le filtre « Express » se base sur prepTime + cookTime <= 15, pas sur un tag.
 */
(function () {
  const recipes = [
    {
      id: "omelette-herbes",
      title: "Omelette aux fines herbes",
      emoji: "🍳",
      description: "Une omelette moelleuse, prête en quelques minutes avec ce que le frigo a déjà.",
      prepTime: 5,
      cookTime: 7,
      difficulty: "Facile",
      servings: 2,
      tags: ["vegetarien", "petit-dej", "plat"],
      ingredients: [
        { name: "œufs", quantity: "4" },
        { name: "beurre", quantity: "10 g", optional: true },
        { name: "fines herbes", quantity: "1 c. à soupe", optional: true }
      ],
      steps: [
        "Cassez les œufs dans un bol, salez, poivrez et battez-les jusqu’à un mélange homogène.",
        "Ciselez les fines herbes si vous en avez et incorporez-les aux œufs.",
        "Faites fondre le beurre (ou un filet d’huile) dans une poêle à feu moyen.",
        "Versez les œufs. Laissez prendre 30 secondes, puis ramenez les bords vers le centre.",
        "Quand le dessus est encore légèrement brillant, pliez l’omelette et servez aussitôt."
      ]
    },
    {
      id: "oeufs-brouilles",
      title: "Œufs brouillés crémeux",
      emoji: "🥚",
      description: "Des œufs brouillés lents, crémeux, parfaits pour un petit-déjeuner sans courses.",
      prepTime: 3,
      cookTime: 6,
      difficulty: "Facile",
      servings: 2,
      tags: ["vegetarien", "petit-dej"],
      ingredients: [
        { name: "œufs", quantity: "4" },
        { name: "lait", quantity: "2 c. à soupe", optional: true },
        { name: "beurre", quantity: "15 g", optional: true }
      ],
      steps: [
        "Battez les œufs avec le lait, une pincée de sel et de poivre.",
        "Faites fondre le beurre dans une casserole à feu doux.",
        "Versez les œufs et remuez sans cesse avec une spatule, en retirant du feu dès que ça fige trop vite.",
        "Arrêtez la cuisson quand le mélange est pris mais encore fondant : il continue de cuire hors du feu.",
        "Servez sur une assiette chaude, éventuellement avec du pain grillé."
      ]
    },
    {
      id: "omelette-jambon",
      title: "Omelette jambon-fromage",
      emoji: "🧀",
      description: "L’omelette garnie de la semaine : jambon, fromage fondu et rien d’autre d’obligatoire.",
      prepTime: 5,
      cookTime: 8,
      difficulty: "Facile",
      servings: 2,
      tags: ["petit-dej", "plat"],
      ingredients: [
        { name: "œufs", quantity: "4" },
        { name: "jambon", quantity: "2 tranches" },
        { name: "fromage", quantity: "60 g" },
        { name: "beurre", quantity: "10 g", optional: true }
      ],
      steps: [
        "Battez les œufs avec sel et poivre.",
        "Coupez le jambon en lanières et râpez ou émiettez le fromage.",
        "Faites chauffer le beurre dans une poêle, versez les œufs et cuisez à feu moyen.",
        "Quand les bords prennent, répartissez jambon et fromage sur une moitié.",
        "Pliez, laissez fondre une minute à feu doux et servez."
      ]
    },
    {
      id: "shakshuka",
      title: "Œufs à la tomate (shakshuka)",
      emoji: "🍅",
      description: "Des œufs pochés dans une sauce tomate à l’oignon, mijotée à la poêle.",
      prepTime: 8,
      cookTime: 16,
      difficulty: "Facile",
      servings: 2,
      tags: ["vegetarien", "plat"],
      ingredients: [
        { name: "œufs", quantity: "4" },
        { name: "tomates", quantity: "4" },
        { name: "oignon", quantity: "1" },
        { name: "ail", quantity: "1 gousse", optional: true },
        { name: "huile", quantity: "1 c. à soupe", optional: true }
      ],
      steps: [
        "Émincez l’oignon et l’ail. Coupez les tomates en dés (ou écrasez-les à la fourchette).",
        "Faites revenir l’oignon dans l’huile jusqu’à ce qu’il devienne translucide, puis ajoutez l’ail.",
        "Ajoutez les tomates, salez, poivrez et laissez compoter 8 à 10 minutes jusqu’à obtenir une sauce épaisse.",
        "Creusez quatre puits et cassez-y les œufs. Couvrez et cuisez 4 à 5 minutes, jusqu’au blanc pris.",
        "Servez dans la poêle, avec du pain pour saucer si vous en avez."
      ]
    },
    {
      id: "tartines-tomate",
      title: "Tartines tomate et fromage",
      emoji: "🥪",
      description: "Un encas chaud ou froid : pain, tomate juteuse et fromage qui fond.",
      prepTime: 5,
      cookTime: 5,
      difficulty: "Facile",
      servings: 2,
      tags: ["vegetarien", "petit-dej"],
      ingredients: [
        { name: "pain", quantity: "4 tranches" },
        { name: "tomates", quantity: "2" },
        { name: "fromage", quantity: "80 g" },
        { name: "huile", quantity: "1 filet", optional: true },
        { name: "basilic", quantity: "quelques feuilles", optional: true }
      ],
      steps: [
        "Faites griller les tranches de pain.",
        "Tranchez les tomates et le fromage.",
        "Déposez tomate puis fromage sur le pain, salez et poivrez.",
        "Passez 3 à 4 minutes sous le gril du four pour faire fondre le fromage, ou servez tel quel.",
        "Terminez avec un filet d’huile et le basilic ciselé."
      ]
    },
    {
      id: "croque-monsieur",
      title: "Croque-monsieur",
      emoji: "🍞",
      description: "Le sandwich chaud jambon-fromage, doré à la poêle, sans béchamel obligatoire.",
      prepTime: 5,
      cookTime: 8,
      difficulty: "Facile",
      servings: 2,
      tags: ["petit-dej", "plat"],
      ingredients: [
        { name: "pain", quantity: "4 tranches" },
        { name: "jambon", quantity: "2 tranches" },
        { name: "fromage", quantity: "80 g" },
        { name: "beurre", quantity: "15 g", optional: true }
      ],
      steps: [
        "Beurrez légèrement l’extérieur des tranches de pain si vous avez du beurre.",
        "Garnissez deux tranches de jambon et de fromage, refermez avec le reste du pain.",
        "Faites dorer les croques à la poêle à feu moyen, 3 à 4 minutes par face, en pressant avec une spatule.",
        "Le fromage doit être fondu et le pain bien coloré.",
        "Coupez en deux et servez aussitôt."
      ]
    },
    {
      id: "pates-tomate",
      title: "Pâtes sauce tomate à l’ail",
      emoji: "🍝",
      description: "Une sauce tomate courte, parfumée à l’ail, pour des pâtes de semaine.",
      prepTime: 8,
      cookTime: 12,
      difficulty: "Facile",
      servings: 2,
      tags: ["vegetarien", "plat"],
      ingredients: [
        { name: "pâtes", quantity: "200 g" },
        { name: "tomates", quantity: "4" },
        { name: "ail", quantity: "1 gousse", optional: true },
        { name: "oignon", quantity: "1/2", optional: true },
        { name: "basilic", quantity: "quelques feuilles", optional: true },
        { name: "huile", quantity: "1 c. à soupe", optional: true }
      ],
      steps: [
        "Portez une grande casserole d’eau salée à ébullition et cuisez les pâtes selon le paquet.",
        "Pendant ce temps, coupez les tomates en dés. Émincez l’ail et l’oignon.",
        "Faites revenir oignon et ail dans l’huile, ajoutez les tomates, salez et laissez réduire 8 minutes.",
        "Égouttez les pâtes en gardant une louche d’eau de cuisson, puis mélangez-les à la sauce.",
        "Ajustez la consistance avec un peu d’eau de cuisson et parsemez de basilic."
      ]
    },
    {
      id: "carbonara",
      title: "Pâtes carbonara express",
      emoji: "🥓",
      description: "Une carbonara sans crème : œufs, fromage, lardons et l’eau de cuisson des pâtes.",
      prepTime: 8,
      cookTime: 12,
      difficulty: "Moyen",
      servings: 2,
      tags: ["plat"],
      ingredients: [
        { name: "pâtes", quantity: "200 g" },
        { name: "œufs", quantity: "2" },
        { name: "lardons", quantity: "100 g" },
        { name: "parmesan", quantity: "40 g" },
        { name: "poivre", quantity: "1 tour de moulin", optional: true }
      ],
      steps: [
        "Cuisez les pâtes dans beaucoup d’eau salée. Gardez une tasse d’eau de cuisson avant d’égoutter.",
        "Faites revenir les lardons à sec dans une grande poêle jusqu’à ce qu’ils soient dorés.",
        "Battez les œufs avec le parmesan râpé et beaucoup de poivre. N’ajoutez pas de crème.",
        "Hors du feu, mélangez les pâtes brûlantes aux lardons, puis versez le mélange œuf-fromage.",
        "Délayez avec l’eau de cuisson jusqu’à une crème nappante. Servez immédiatement."
      ]
    },
    {
      id: "pates-thon",
      title: "Pâtes au thon",
      emoji: "🐟",
      description: "Un plat de placard : pâtes, thon et, si vous les avez, tomate ou crème.",
      prepTime: 5,
      cookTime: 10,
      difficulty: "Facile",
      servings: 2,
      tags: ["plat"],
      ingredients: [
        { name: "pâtes", quantity: "200 g" },
        { name: "thon", quantity: "1 boîte" },
        { name: "tomates", quantity: "2", optional: true },
        { name: "oignon", quantity: "1/2", optional: true },
        { name: "crème", quantity: "4 c. à soupe", optional: true }
      ],
      steps: [
        "Cuisez les pâtes dans l’eau salée.",
        "Émincez l’oignon et faites-le suer dans un filet d’huile. Ajoutez les tomates en dés si vous en avez.",
        "Égouttez le thon et ajoutez-le hors du feu pour ne pas le dessécher. La crème, si vous en avez, rend la sauce plus souple.",
        "Mélangez aux pâtes égouttées avec un peu d’eau de cuisson.",
        "Salez, poivrez et servez."
      ]
    },
    {
      id: "riz-poulet",
      title: "Riz sauté au poulet",
      emoji: "🍗",
      description: "Poulet doré, riz et légumes du frigo, sautés à la poêle façon bowl chaud.",
      prepTime: 12,
      cookTime: 18,
      difficulty: "Facile",
      servings: 2,
      tags: ["plat"],
      ingredients: [
        { name: "riz", quantity: "160 g" },
        { name: "poulet", quantity: "250 g" },
        { name: "oignon", quantity: "1", optional: true },
        { name: "carottes", quantity: "1", optional: true },
        { name: "ail", quantity: "1 gousse", optional: true },
        { name: "huile", quantity: "1 c. à soupe", optional: true }
      ],
      steps: [
        "Rincez le riz et cuisez-le 10 à 12 minutes dans de l’eau salée. Égouttez-le et laissez-le sécher.",
        "Coupez le poulet en dés, l’oignon et la carotte en petits morceaux.",
        "Faites dorer le poulet dans l’huile à feu vif, salez, puis réservez.",
        "Dans la même poêle, faites sauter oignon, carotte et ail 4 minutes. Remettez le poulet et le riz.",
        "Sautez encore 2 minutes pour que le riz grille légèrement. Poivrez et servez."
      ]
    },
    {
      id: "poelee-courgettes",
      title: "Poêlée de courgettes à l’oignon",
      emoji: "🥒",
      description: "Courgettes fondantes et oignon doré, une garniture qui peut aussi faire le repas.",
      prepTime: 8,
      cookTime: 12,
      difficulty: "Facile",
      servings: 2,
      tags: ["vegetarien", "plat"],
      ingredients: [
        { name: "courgettes", quantity: "2" },
        { name: "oignon", quantity: "1" },
        { name: "tomates", quantity: "1", optional: true },
        { name: "ail", quantity: "1 gousse", optional: true },
        { name: "huile", quantity: "1 c. à soupe", optional: true }
      ],
      steps: [
        "Lavez les courgettes et taillez-les en demi-rondelles. Émincez l’oignon et l’ail.",
        "Faites revenir l’oignon dans l’huile à feu moyen jusqu’à coloration légère.",
        "Ajoutez les courgettes, salez et cuisez 8 minutes en remuant, sans les couvrir trop longtemps sinon elles rendent beaucoup d’eau.",
        "Ajoutez l’ail et la tomate en dés en fin de cuisson, 2 minutes.",
        "Poivrez et servez nature, avec du riz, des pâtes ou un œuf au plat."
      ]
    },
    {
      id: "gratin-courgettes",
      title: "Gratin de courgettes au fromage",
      emoji: "🧀",
      description: "Des courgettes en couches, nappées de fromage et passées au four.",
      prepTime: 15,
      cookTime: 25,
      difficulty: "Facile",
      servings: 4,
      tags: ["vegetarien", "plat"],
      ingredients: [
        { name: "courgettes", quantity: "3" },
        { name: "fromage", quantity: "100 g" },
        { name: "lait", quantity: "15 cl", optional: true },
        { name: "œufs", quantity: "1", optional: true },
        { name: "ail", quantity: "1 gousse", optional: true }
      ],
      steps: [
        "Préchauffez le four à 190 °C. Tranchez les courgettes et émincez l’ail.",
        "Disposez les courgettes dans un plat, salez, poivrez et parsemez d’ail.",
        "Si vous avez un œuf et du lait, battez-les ensemble et versez-les sur les courgettes. Sinon, passez directement au fromage.",
        "Couvrez de fromage râpé ou en lamelles.",
        "Enfournez 25 minutes, jusqu’à ce que le dessus soit doré et les courgettes tendres."
      ]
    },
    {
      id: "gratin-dauphinois",
      title: "Gratin de pommes de terre",
      emoji: "🥔",
      description: "Pommes de terre fondantes, ail et crème ou lait, le gratin du dimanche en plus simple.",
      prepTime: 20,
      cookTime: 50,
      difficulty: "Moyen",
      servings: 4,
      tags: ["vegetarien", "plat"],
      ingredients: [
        { name: "pommes de terre", quantity: "800 g" },
        { name: "crème", quantity: "30 cl" },
        { name: "ail", quantity: "1 gousse" },
        { name: "fromage", quantity: "40 g", optional: true },
        { name: "beurre", quantity: "15 g", optional: true }
      ],
      steps: [
        "Préchauffez le four à 160 °C. Épluchez les pommes de terre et tranchez-les finement.",
        "Frottez un plat avec l’ail et le beurre.",
        "Rangez les tranches, salez et poivrez entre les couches.",
        "Versez la crème (ou le lait) jusqu’à affleurer les pommes de terre. Ajoutez le fromage en surface si vous en avez.",
        "Cuisez 50 minutes. Les pommes de terre doivent être tendres et le dessus légèrement doré. Laissez reposer 5 minutes."
      ]
    },
    {
      id: "salade-thon",
      title: "Salade de thon et tomates",
      emoji: "🥗",
      description: "Une assiette froide, rapide, qui se suffit avec une boîte de thon et des tomates.",
      prepTime: 12,
      cookTime: 0,
      difficulty: "Facile",
      servings: 2,
      tags: ["plat"],
      ingredients: [
        { name: "thon", quantity: "1 boîte" },
        { name: "tomates", quantity: "3" },
        { name: "oignon", quantity: "1/2", optional: true },
        { name: "œufs", quantity: "2", optional: true },
        { name: "huile", quantity: "1 c. à soupe", optional: true }
      ],
      steps: [
        "Si vous ajoutez des œufs, plongez-les 9 minutes dans l’eau bouillante, puis passez-les sous l’eau froide.",
        "Coupez les tomates en quartiers et émincez l’oignon très finement.",
        "Égouttez le thon et émiettez-le.",
        "Assemblez tomates, oignon et thon. Salez, poivrez et ajoutez l’huile.",
        "Ajoutez les œufs coupés en deux et servez frais."
      ]
    },
    {
      id: "poulet-pdt",
      title: "Poulet rôti et pommes de terre",
      emoji: "🍖",
      description: "Un plat unique au four : poulet, pommes de terre et oignon qui confit dans le jus.",
      prepTime: 15,
      cookTime: 40,
      difficulty: "Facile",
      servings: 3,
      tags: ["plat"],
      ingredients: [
        { name: "poulet", quantity: "400 g" },
        { name: "pommes de terre", quantity: "500 g" },
        { name: "oignon", quantity: "1", optional: true },
        { name: "ail", quantity: "1 gousse", optional: true },
        { name: "huile", quantity: "1 c. à soupe", optional: true }
      ],
      steps: [
        "Préchauffez le four à 200 °C.",
        "Coupez les pommes de terre en gros cubes et l’oignon en quartiers. Déposez-les dans un plat avec l’huile, le sel et l’ail écrasé.",
        "Posez le poulet par-dessus (cuisses, blancs ou escalopes épaisses). Salez et poivrez.",
        "Enfournez 35 à 40 minutes. Retournez les légumes à mi-cuisson et vérifiez que le poulet est cuit à cœur.",
        "Laissez reposer 5 minutes avant de servir, arrosé du jus du plat."
      ]
    },
    {
      id: "frittata-pdt",
      title: "Frittata pommes de terre et oignon",
      emoji: "🍳",
      description: "Une omelette épaisse cuite des deux côtés, qui se mange chaude ou froide.",
      prepTime: 10,
      cookTime: 18,
      difficulty: "Moyen",
      servings: 3,
      tags: ["vegetarien", "plat"],
      ingredients: [
        { name: "œufs", quantity: "5" },
        { name: "pommes de terre", quantity: "300 g" },
        { name: "oignon", quantity: "1", optional: true },
        { name: "fromage", quantity: "40 g", optional: true },
        { name: "huile", quantity: "1 c. à soupe", optional: true }
      ],
      steps: [
        "Coupez les pommes de terre en petits dés et l’oignon en lamelles.",
        "Faites-les revenir dans l’huile à feu moyen, 8 à 10 minutes, jusqu’à ce que les dés soient tendres.",
        "Battez les œufs, salez, poivrez et versez-les sur les pommes de terre. Ajoutez le fromage si vous en avez.",
        "Cuisez à feu doux sans remuer, 5 à 6 minutes, jusqu’à ce que les bords soient pris.",
        "Retournez la frittata à l’aide d’une assiette, ou passez-la 3 minutes sous le gril. Laissez tiédir avant de couper."
      ]
    },
    {
      id: "riz-au-lait",
      title: "Riz au lait",
      emoji: "🍮",
      description: "Un dessert ou un goûter de placard, crémeux, avec du riz, du lait et du sucre.",
      prepTime: 5,
      cookTime: 30,
      difficulty: "Facile",
      servings: 4,
      tags: ["vegetarien", "petit-dej"],
      ingredients: [
        { name: "riz", quantity: "80 g" },
        { name: "lait", quantity: "75 cl" },
        { name: "sucre", quantity: "40 g" }
      ],
      steps: [
        "Rincez le riz jusqu’à ce que l’eau soit claire.",
        "Versez le lait dans une casserole, ajoutez le riz et portez à frémissement.",
        "Baissez le feu et cuisez 25 à 30 minutes en remuant souvent pour que ça n’attache pas.",
        "Quand le riz est tendre et le lait épaissi, ajoutez le sucre et mélangez.",
        "Servez tiède ou froid. Le mélange épaissit encore en refroidissant."
      ]
    },
    {
      id: "soupe-oignon",
      title: "Soupe à l’oignon",
      emoji: "🧅",
      description: "Des oignons longuement dorés, mouillés à l’eau, gratinés au pain et au fromage si le placard le permet.",
      prepTime: 10,
      cookTime: 35,
      difficulty: "Facile",
      servings: 3,
      tags: ["vegetarien", "plat"],
      ingredients: [
        { name: "oignon", quantity: "4" },
        { name: "beurre", quantity: "20 g", optional: true },
        { name: "pain", quantity: "2 tranches", optional: true },
        { name: "fromage", quantity: "50 g", optional: true }
      ],
      steps: [
        "Émincez les oignons en fines lamelles.",
        "Faites-les cuire dans le beurre à feu doux, 20 minutes, en remuant, jusqu’à une couleur bien dorée. Ne les brûlez pas.",
        "Salez, poivrez et mouillez avec 1 litre d’eau. Laissez frémir 15 minutes.",
        "Répartissez dans des bols. Si vous avez du pain et du fromage, posez une tranche grillée et du fromage à la surface.",
        "Passez 3 minutes sous le gril pour faire gratiner, ou servez la soupe nature."
      ]
    },
    {
      id: "salade-pates",
      title: "Salade de pâtes tomate et fromage",
      emoji: "🥗",
      description: "Des pâtes froides ou tièdes, tomates et fromage : le déjeuner à emporter du frigo.",
      prepTime: 10,
      cookTime: 10,
      difficulty: "Facile",
      servings: 2,
      tags: ["vegetarien", "plat"],
      ingredients: [
        { name: "pâtes", quantity: "180 g" },
        { name: "tomates", quantity: "2" },
        { name: "fromage", quantity: "80 g", optional: true },
        { name: "basilic", quantity: "quelques feuilles", optional: true },
        { name: "huile", quantity: "1 c. à soupe", optional: true }
      ],
      steps: [
        "Cuisez les pâtes al dente, égouttez-les et passez-les sous l’eau froide pour stopper la cuisson.",
        "Coupez les tomates et le fromage en dés.",
        "Mélangez pâtes, tomates, fromage, sel, poivre et huile.",
        "Ciselez le basilic et ajoutez-le au dernier moment.",
        "Réservez au frais si vous ne mangez pas tout de suite."
      ]
    }
  ];

  /**
   * Photographies culinaires (Unsplash). Une image est purement décorative :
   * l'emoji de la recette sert de repli si le réseau est indisponible.
   */
  const recipeImages = {
    "omelette-herbes": "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80",
    "oeufs-brouilles": "https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=800&q=80",
    "omelette-jambon": "https://images.unsplash.com/photo-1482049016688-2d3e1b311543?auto=format&fit=crop&w=800&q=80",
    "shakshuka": "https://images.unsplash.com/photo-1590412200988-a436970781fa?auto=format&fit=crop&w=800&q=80",
    "tartines-tomate": "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=800&q=80",
    "croque-monsieur": "https://images.unsplash.com/photo-1553909489-cd47e0907980?auto=format&fit=crop&w=800&q=80",
    "pates-tomate": "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=800&q=80",
    "carbonara": "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=800&q=80",
    "pates-thon": "https://images.unsplash.com/photo-1563379926898-05f4575a45d8?auto=format&fit=crop&w=800&q=80",
    "riz-poulet": "https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=800&q=80",
    "poelee-courgettes": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
    "gratin-courgettes": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80",
    "gratin-dauphinois": "https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80",
    "salade-thon": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80",
    "poulet-pdt": "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=800&q=80",
    "frittata-pdt": "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=800&q=80",
    "riz-au-lait": "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=800&q=80",
    "soupe-oignon": "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=800&q=80",
    "salade-pates": "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80"
  };

  recipes.forEach(function (recipe) {
    recipe.image = recipeImages[recipe.id] || "";
  });

  const quickIngredients = [
    "Œufs",
    "Tomates",
    "Pâtes",
    "Riz",
    "Poulet",
    "Fromage",
    "Oignons",
    "Ail",
    "Pommes de terre",
    "Thon",
    "Lait",
    "Courgettes",
    "Pain",
    "Jambon",
    "Beurre",
    "Crème",
    "Carottes",
    "Lardons",
    "Sucre"
  ];

  window.FRIGO_RECIPES = recipes;
  window.FRIGO_QUICK = quickIngredients;
})();
