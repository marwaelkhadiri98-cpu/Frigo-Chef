/**
 * Frigo Chef — normalisation, score de correspondance et idées créatives.
 *
 * Score :
 * - part des ingrédients requis présents dans le frigo (0 à 100) ;
 * - un fromage précis (parmesan, mozzarella…) compte pour « fromage », et l’inverse aussi ;
 * - le lait et la crème se remplacent ;
 * - « fines herbes » accepte basilic, persil, ciboulette, thym ou origan ;
 * - les ingrédients optionnels ne font pas baisser le score ;
 * - si tous les requis sont là, le score vaut 100.
 *
 * Une recette n’est proposée que si au moins un requis est couvert et que
 * la majorité est là (score >= 50) ou qu’il ne manque qu’un seul requis.
 */
(function () {
  const CHEESES = ["mozzarella", "gruyere", "emmental", "parmesan", "chevre", "feta", "comte", "cheddar", "cantal"];
  const HERBS = ["basilic", "persil", "ciboulette", "thym", "origan"];
  const MEAT_OR_FISH = new Set(["jambon", "lardon", "poulet", "thon", "bacon", "saumon", "viande"]);

  const ALIASES = {
    oeuf: "oeuf",
    oeufs: "oeuf",
    tomate: "tomate",
    tomates: "tomate",
    pate: "pate",
    pates: "pate",
    spaghetti: "pate",
    spaghettis: "pate",
    penne: "pate",
    pennes: "pate",
    tagliatelle: "pate",
    tagliatelles: "pate",
    linguine: "pate",
    linguines: "pate",
    nouille: "pate",
    nouilles: "pate",
    riz: "riz",
    poulet: "poulet",
    "blanc de poulet": "poulet",
    "blancs de poulet": "poulet",
    "escalope de poulet": "poulet",
    fromage: "fromage",
    fromages: "fromage",
    mozzarella: "mozzarella",
    gruyere: "gruyere",
    emmental: "emmental",
    parmesan: "parmesan",
    chevre: "chevre",
    feta: "feta",
    comte: "comte",
    cheddar: "cheddar",
    cantal: "cantal",
    oignon: "oignon",
    oignons: "oignon",
    ail: "ail",
    "gousse d ail": "ail",
    "gousses d ail": "ail",
    "pomme de terre": "pomme de terre",
    "pommes de terre": "pomme de terre",
    patate: "pomme de terre",
    patates: "pomme de terre",
    pdt: "pomme de terre",
    thon: "thon",
    lait: "lait",
    courgette: "courgette",
    courgettes: "courgette",
    pain: "pain",
    pains: "pain",
    jambon: "jambon",
    beurre: "beurre",
    huile: "huile",
    "huile d olive": "huile",
    "huile dolive": "huile",
    creme: "creme",
    "creme fraiche": "creme",
    carotte: "carotte",
    carottes: "carotte",
    sucre: "sucre",
    sel: "sel",
    poivre: "poivre",
    basilic: "basilic",
    persil: "persil",
    ciboulette: "ciboulette",
    thym: "thym",
    origan: "origan",
    herbe: "herbe",
    herbes: "herbe",
    "fines herbes": "herbe",
    "fine herbe": "herbe",
    lardon: "lardon",
    lardons: "lardon",
    champignon: "champignon",
    champignons: "champignon",
    poivron: "poivron",
    poivrons: "poivron",
    epinard: "epinard",
    epinards: "epinard",
    citron: "citron",
    citrons: "citron",
    avocat: "avocat",
    avocats: "avocat",
    concombre: "concombre",
    concombres: "concombre",
    salade: "salade",
    laitue: "salade",
    mais: "mais",
    yaourt: "yaourt",
    farine: "farine",
    miel: "miel"
  };

  const KEEP_TRAILING_S = new Set(["riz", "mais", "pois", "ananas", "jus", "radis", "cress"]);

  function stripAccents(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function normalizeIngredient(raw) {
    if (raw == null) return "";
    let s = String(raw).trim().toLowerCase();
    if (!s) return "";
    s = s.replace(/[’']/g, " ");
    s = s.replace(/œ/g, "oe");
    s = stripAccents(s);
    s = s.replace(/-/g, " ");
    s = s.replace(/[^a-z0-9\s]/g, " ");
    s = s.replace(/\s+/g, " ").trim();
    s = s.replace(/^\d+([.,]\d+)?\s*/, "");
    s = s.replace(/^(g|kg|ml|cl|mg|cs|cc)\s+/, "");
    s = s.replace(/^(de|des|du|la|le|les|un|une)\s+/, "");
    s = s.trim();
    if (!s) return "";
    if (ALIASES[s]) return ALIASES[s];
    if (!s.includes(" ") && s.endsWith("s") && !KEEP_TRAILING_S.has(s) && s.length > 3) {
      const stem = s.slice(0, -1);
      if (ALIASES[stem]) return ALIASES[stem];
      return stem;
    }
    return s;
  }

  function keysMatch(requiredKey, pantryKey) {
    if (!requiredKey || !pantryKey) return false;
    if (requiredKey === pantryKey) return true;
    if (requiredKey === "fromage" && CHEESES.indexOf(pantryKey) !== -1) return true;
    if (CHEESES.indexOf(requiredKey) !== -1 && (pantryKey === "fromage" || CHEESES.indexOf(pantryKey) !== -1)) {
      return true;
    }
    if (requiredKey === "herbe" && HERBS.indexOf(pantryKey) !== -1) return true;
    if ((requiredKey === "lait" && pantryKey === "creme") || (requiredKey === "creme" && pantryKey === "lait")) {
      return true;
    }
    return false;
  }

  function findMatch(ingredientName, pantry) {
    const requiredKey = normalizeIngredient(ingredientName);
    for (let i = 0; i < pantry.length; i += 1) {
      if (pantry[i].key === requiredKey) return { via: null };
    }
    for (let j = 0; j < pantry.length; j += 1) {
      if (keysMatch(requiredKey, pantry[j].key)) return { via: pantry[j].label };
    }
    return null;
  }

  function formatIngredient(ingredient, via) {
    const text = ingredient.quantity ? ingredient.quantity + " " + ingredient.name : ingredient.name;
    return { text: text, via: via || null };
  }

  function compatibilityBadge(missingCount) {
    if (missingCount === 0) return { text: "100 % prêt", className: "text-bg-success" };
    if (missingCount === 1) return { text: "Il manque 1 ingrédient", className: "text-bg-warning" };
    return { text: "Il manque " + missingCount + " ingrédients", className: "text-bg-danger" };
  }

  function toViewModel(recipe, pantry, extra) {
    const used = [];
    const missing = [];
    const optionalLeft = [];
    const ingredients = recipe.ingredients || [];

    ingredients.forEach(function (ingredient) {
      const hit = findMatch(ingredient.name, pantry);
      if (hit) {
        used.push(formatIngredient(ingredient, hit.via));
      } else if (ingredient.optional) {
        optionalLeft.push(formatIngredient(ingredient, null));
      } else {
        missing.push(formatIngredient(ingredient, null));
      }
    });

    const required = ingredients.filter(function (ingredient) { return !ingredient.optional; });
    const requiredCount = required.length || 1;
    const requiredMatched = requiredCount - missing.length;
    let score = Math.round((requiredMatched / requiredCount) * 100);
    if (missing.length === 0 && required.length > 0) score = 100;
    if (score < 0) score = 0;
    if (score > 100) score = 100;

    const badge = compatibilityBadge(missing.length);
    const model = {
      id: recipe.id,
      title: recipe.title,
      emoji: recipe.emoji || "🍽️",
      image: recipe.image || "",
      description: recipe.description || "",
      prepTime: recipe.prepTime || 0,
      cookTime: recipe.cookTime || 0,
      difficulty: recipe.difficulty || "Facile",
      servings: recipe.servings || 2,
      tags: recipe.tags ? recipe.tags.slice() : [],
      steps: recipe.steps ? recipe.steps.slice() : [],
      score: score,
      used: used,
      missing: missing,
      optionalLeft: optionalLeft,
      missingCount: missing.length,
      usedCount: used.length,
      badge: badge,
      creative: false
    };

    if (extra) {
      Object.keys(extra).forEach(function (key) {
        model[key] = extra[key];
      });
    }
    return model;
  }

  function passesFilter(model, filter) {
    const total = (model.prepTime || 0) + (model.cookTime || 0);
    if (filter === "express") return total <= 15 && total > 0;
    if (filter === "vegetarien") return model.tags.indexOf("vegetarien") !== -1;
    if (filter === "plat") return model.tags.indexOf("plat") !== -1;
    if (filter === "petit-dej") return model.tags.indexOf("petit-dej") !== -1;
    return true;
  }

  function isWorthShowing(model) {
    if (model.usedCount === 0) return false;
    if (model.missingCount === 0) return true;
    return model.score >= 50 || model.missingCount <= 1;
  }

  function sortModels(list) {
    return list.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      if (a.missingCount !== b.missingCount) return a.missingCount - b.missingCount;
      if (b.usedCount !== a.usedCount) return b.usedCount - a.usedCount;
      const timeA = a.prepTime + a.cookTime;
      const timeB = b.prepTime + b.cookTime;
      return timeA - timeB;
    });
  }

  function hasKey(pantry, key) {
    for (let i = 0; i < pantry.length; i += 1) {
      if (pantry[i].key === key || keysMatch(key, pantry[i].key)) return true;
    }
    return false;
  }

  function itemsMatching(pantry, keys) {
    return pantry.filter(function (item) {
      return keys.some(function (key) {
        return item.key === key || keysMatch(key, item.key);
      });
    });
  }

  function joinFr(labels) {
    if (labels.length === 0) return "";
    if (labels.length === 1) return labels[0];
    return labels.slice(0, -1).join(", ") + " et " + labels[labels.length - 1];
  }

  function uniqueLabels(items) {
    const seen = {};
    const labels = [];
    items.forEach(function (item) {
      if (!seen[item.key]) {
        seen[item.key] = true;
        labels.push(item.label);
      }
    });
    return labels;
  }

  function containsMeat(items) {
    return items.some(function (item) { return MEAT_OR_FISH.has(item.key); });
  }

  function suggestion(name, quantity) {
    return formatIngredient({ name: name, quantity: quantity }, null);
  }

  function unusedSuggestions(pantry, pairs) {
    return pairs
      .filter(function (pair) { return !hasKey(pantry, pair.key); })
      .slice(0, 3)
      .map(function (pair) { return suggestion(pair.name, pair.quantity); });
  }

  function creativeCard(options) {
    const labels = uniqueLabels(options.usedItems);
    return {
      id: options.idPrefix + ":" + options.usedItems.map(function (item) { return item.key; }).sort().join("+"),
      title: options.title,
      emoji: options.emoji,
      description: options.description,
      prepTime: options.prepTime,
      cookTime: options.cookTime,
      difficulty: "Facile",
      servings: 2,
      tags: options.tags,
      steps: options.steps,
      score: 100,
      used: labels.map(function (label) { return { text: label, via: null }; }),
      missing: [],
      optionalLeft: options.optionalLeft || [],
      missingCount: 0,
      usedCount: labels.length,
      badge: { text: "100 % prêt", className: "text-bg-success" },
      creative: true
    };
  }

  function buildCreative(pantry) {
    const ideas = [];
    const veg = ["courgette", "tomate", "oignon", "poivron", "champignon", "carotte", "epinard", "pomme de terre", "aubergine"];
    const fresh = ["tomate", "concombre", "salade", "thon", "oeuf", "fromage", "avocat", "mais", "poivron", "carotte", "oignon"];

    if (hasKey(pantry, "oeuf")) {
      const extras = itemsMatching(pantry, ["fromage", "tomate", "oignon", "jambon", "lardon", "courgette", "champignon", "herbe", "pomme de terre"]);
      const extraLabels = uniqueLabels(extras);
      const tags = ["petit-dej", "plat"];
      if (!containsMeat(extras)) tags.push("vegetarien");
      const filling = extraLabels.length
        ? "Ajoutez " + joinFr(extraLabels) + " sur l’omelette juste avant de la plier."
        : "Sans garniture, laissez l’omelette nature : elle est déjà un repas.";
      ideas.push(creativeCard({
        idPrefix: "creative-omelette",
        title: "Omelette du frigo",
        emoji: "🍳",
        description: "Une omelette assemblée uniquement avec ce que vous avez déjà.",
        prepTime: 5,
        cookTime: 7,
        tags: tags,
        usedItems: itemsMatching(pantry, ["oeuf"].concat(extras.map(function (item) { return item.key; }))),
        optionalLeft: unusedSuggestions(pantry, [
          { key: "fromage", name: "fromage", quantity: "une poignée" },
          { key: "herbe", name: "fines herbes", quantity: "1 c. à soupe" }
        ]),
        steps: [
          "Cassez les œufs, salez, poivrez et battez-les.",
          "Faites chauffer une poêle avec un peu de beurre ou d’huile, à feu moyen.",
          filling,
          "Versez les œufs et ramenez les bords vers le centre pendant 2 à 3 minutes.",
          "Pliez l’omelette dès que le dessus est encore souple et servez tout de suite."
        ]
      }));
    }

    const poeleeItems = itemsMatching(pantry, veg);
    if (poeleeItems.length >= 2) {
      const labels = uniqueLabels(poeleeItems);
      const tags = ["plat"];
      if (!containsMeat(poeleeItems)) tags.push("vegetarien");
      ideas.push(creativeCard({
        idPrefix: "creative-poelee",
        title: "Poêlée du placard",
        emoji: "🥘",
        description: "Des légumes sautés ensemble, assaisonnés simplement.",
        prepTime: 6,
        cookTime: 8,
        tags: tags,
        usedItems: poeleeItems,
        optionalLeft: unusedSuggestions(pantry, [
          { key: "ail", name: "ail", quantity: "1 gousse" },
          { key: "huile", name: "huile", quantity: "1 c. à soupe" },
          { key: "oeuf", name: "œufs", quantity: "2" }
        ]),
        steps: [
          "Lavez et coupez " + joinFr(labels) + " en morceaux de taille proche.",
          "Faites chauffer un filet d’huile dans une grande poêle.",
          "Commencez par ce qui est le plus ferme (pommes de terre, carottes, oignons), puis ajoutez le reste.",
          "Salez, poivrez et cuisez 7 à 8 minutes en remuant, jusqu’à ce que ce soit tendre et un peu doré.",
          "Goûtez, rectifiez, et servez tel quel ou avec un œuf au plat si vous en avez."
        ]
      }));
    }

    const bases = itemsMatching(pantry, ["riz", "pate"]);
    const toppings = itemsMatching(pantry, ["poulet", "thon", "oeuf", "courgette", "tomate", "fromage", "carotte", "oignon", "poivron", "champignon"]);
    if (bases.length > 0 && toppings.length > 0) {
      const tags = ["plat"];
      if (!containsMeat(toppings)) tags.push("vegetarien");
      ideas.push(creativeCard({
        idPrefix: "creative-bowl",
        title: "Bowl du frigo",
        emoji: "🥣",
        description: "Une base de riz ou de pâtes, et le reste du frigo par-dessus.",
        prepTime: 10,
        cookTime: 12,
        tags: tags,
        usedItems: bases.concat(toppings),
        optionalLeft: unusedSuggestions(pantry, [
          { key: "huile", name: "huile", quantity: "1 filet" },
          { key: "citron", name: "citron", quantity: "1/2" }
        ]),
        steps: [
          "Cuisez " + joinFr(uniqueLabels(bases)) + " dans de l’eau salée, puis égouttez.",
          "Préparez " + joinFr(uniqueLabels(toppings)) + " : dés de poulet ou de légumes sautés, thon émietté, œuf au plat ou fromage en morceaux.",
          "Répartissez la base dans les bols.",
          "Ajoutez les garnitures encore chaudes ou froides selon ce que vous avez cuit.",
          "Assaisonnez de sel, de poivre et d’un filet d’huile. Mélangez au moment de manger."
        ]
      }));
    }

    const gratinBases = itemsMatching(pantry, ["pomme de terre", "courgette", "pate", "champignon"]);
    if (hasKey(pantry, "fromage") && gratinBases.length > 0) {
      const tags = ["plat"];
      if (!containsMeat(gratinBases)) tags.push("vegetarien");
      ideas.push(creativeCard({
        idPrefix: "creative-gratin",
        title: "Gratin express",
        emoji: "🧀",
        description: "Le fromage du frigo fait gratiner ce que vous avez déjà.",
        prepTime: 12,
        cookTime: 22,
        tags: tags,
        usedItems: itemsMatching(pantry, ["fromage"]).concat(gratinBases),
        optionalLeft: unusedSuggestions(pantry, [
          { key: "lait", name: "lait ou crème", quantity: "10 cl" },
          { key: "ail", name: "ail", quantity: "1 gousse" }
        ]),
        steps: [
          "Préchauffez le four à 200 °C.",
          "Coupez " + joinFr(uniqueLabels(gratinBases)) + " en tranches ou en dés. Faites précuire 5 minutes à la poêle s’il s’agit de pommes de terre crues.",
          "Disposez le tout dans un plat, salez et poivrez.",
          "Couvrez largement de fromage. S’il vous reste du lait ou de la crème, versez un peu au fond du plat.",
          "Enfournez 15 à 20 minutes, jusqu’à ce que le dessus soit doré et l’intérieur tendre."
        ]
      }));
    }

    const saladItems = itemsMatching(pantry, fresh);
    if (saladItems.length >= 2) {
      const tags = ["plat"];
      if (!containsMeat(saladItems)) tags.push("vegetarien");
      ideas.push(creativeCard({
        idPrefix: "creative-salade",
        title: "Salade composée",
        emoji: "🥗",
        description: "Une assiette froide équilibrée avec les produits frais du frigo.",
        prepTime: 12,
        cookTime: 0,
        tags: tags,
        usedItems: saladItems,
        optionalLeft: unusedSuggestions(pantry, [
          { key: "huile", name: "huile", quantity: "1 c. à soupe" },
          { key: "pain", name: "pain", quantity: "quelques tranches" }
        ]),
        steps: [
          "Lavez et coupez " + joinFr(uniqueLabels(saladItems)) + ".",
          "Égouttez le thon ou coupez les œufs durs si vous en utilisez.",
          "Disposez les éléments côte à côte ou mélangez-les dans un saladier.",
          "Salez, poivrez et ajoutez un filet d’huile ou un reste de vinaigrette.",
          "Servez frais, avec du pain si vous en avez."
        ]
      }));
    }

    return ideas.slice(0, 4);
  }

  function generate(pantry, options) {
    const safePantry = Array.isArray(pantry) ? pantry : [];
    const filter = options && options.filter ? options.filter : "tous";
    const onlyFeasible = Boolean(options && options.onlyFeasible);
    const withCreative = !options || options.creative !== false;
    const source = window.FRIGO_RECIPES || [];

    let recipes = source.map(function (recipe) {
      return toViewModel(recipe, safePantry);
    });

    recipes = recipes.filter(isWorthShowing);
    recipes = recipes.filter(function (model) { return passesFilter(model, filter); });
    if (onlyFeasible) {
      recipes = recipes.filter(function (model) { return model.missingCount === 0; });
    }
    sortModels(recipes);
    recipes = recipes.slice(0, 12);

    let creative = [];
    if (withCreative && safePantry.length > 0) {
      creative = buildCreative(safePantry).filter(function (model) {
        return passesFilter(model, filter);
      });
      if (onlyFeasible) {
        creative = creative.filter(function (model) { return model.missingCount === 0; });
      }
    }

    return { recipes: recipes, creative: creative };
  }

  window.FrigoGenerator = {
    normalizeIngredient: normalizeIngredient,
    keysMatch: keysMatch,
    toViewModel: toViewModel,
    generate: generate
  };
})();
