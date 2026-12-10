/**
 * Frigo Chef — interface : frigo, recherche, filtres, cartes, modale et favoris.
 * Le frigo et les favoris sont enregistrés dans localStorage, sur cet appareil uniquement.
 */
(function () {
  "use strict";

  const FAVORITES_KEY = "frigochef.favorites.v1";
  const PANTRY_KEY = "frigochef.pantry.v1";
  const MAX_INGREDIENTS = 30;

  const CREATIVE_IMAGES = {
    "creative-omelette": "https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=800&q=80",
    "creative-poelee": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=80",
    "creative-bowl": "https://images.unsplash.com/photo-1476224203421-9ac39bcb3327?auto=format&fit=crop&w=800&q=80",
    "creative-gratin": "https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=800&q=80",
    "creative-salade": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80"
  };

  const INGREDIENT_EMOJI = {
    oeuf: "🥚",
    tomate: "🍅",
    pate: "🍝",
    riz: "🍚",
    poulet: "🍗",
    fromage: "🧀",
    oignon: "🧅",
    ail: "🧄",
    "pomme de terre": "🥔",
    thon: "🐟",
    lait: "🥛",
    courgette: "🥒",
    pain: "🍞",
    jambon: "🥓",
    beurre: "🧈",
    creme: "🥛",
    carotte: "🥕",
    lardon: "🥓",
    sucre: "🧂",
    sel: "🧂",
    poivre: "🌶️",
    basilic: "🌿",
    persil: "🌿",
    ciboulette: "🌿",
    thym: "🌿",
    origan: "🌿",
    herbe: "🌿",
    champignon: "🍄",
    poivron: "🫑",
    epinard: "🥬",
    citron: "🍋",
    avocat: "🥑",
    concombre: "🥒",
    salade: "🥬",
    mais: "🌽",
    yaourt: "🥣",
    farine: "🌾",
    miel: "🍯",
    huile: "🫒"
  };

  const state = {
    pantry: [],
    filter: "tous",
    onlyFeasible: false,
    creative: true,
    view: "results",
    favorites: [],
    recipes: [],
    creativeIdeas: [],
    lookup: new Map(),
    openId: null,
    search: "",
    section: ""
  };

  const els = {};
  let searchTimer = null;

  /* ------------------------------------------------------------------ */
  /* Utilitaires                                                         */
  /* ------------------------------------------------------------------ */

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fold(value) {
    return String(value || "")
      .replace(/œ/g, "oe")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function prettify(raw) {
    const cleaned = String(raw || "").trim().replace(/\s+/g, " ");
    if (!cleaned) return "";
    const lower = cleaned.toLocaleLowerCase("fr-FR");
    const prettified = lower.charAt(0).toLocaleUpperCase("fr-FR") + lower.slice(1);
    if (prettified === "Oeufs") return "Œufs";
    if (prettified === "Oeuf") return "Œuf";
    return prettified;
  }

  function plural(count, singular, pluralForm) {
    return count > 1 ? pluralForm : singular;
  }

  function ingredientEmoji(item) {
    const key = item && item.key ? item.key : window.FrigoGenerator.normalizeIngredient(item && item.label);
    return INGREDIENT_EMOJI[key] || "🥄";
  }

  function loadPantry() {
    try {
      const parsed = JSON.parse(localStorage.getItem(PANTRY_KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (entry) {
          return entry && typeof entry.key === "string" && typeof entry.label === "string" && entry.key.length >= 2;
        })
        .slice(0, MAX_INGREDIENTS);
    } catch (error) {
      return [];
    }
  }

  function persistPantry() {
    try {
      localStorage.setItem(PANTRY_KEY, JSON.stringify(state.pantry));
    } catch (error) {
      setFeedback("Impossible d’enregistrer le frigo dans ce navigateur.", "error");
    }
  }

  function loadFavorites() {
    try {
      const parsed = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(function (entry) {
        return entry && typeof entry.id === "string";
      });
    } catch (error) {
      return [];
    }
  }

  function persistFavorites() {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(state.favorites));
    } catch (error) {
      setFeedback("Impossible d’enregistrer les favoris dans ce navigateur.", "error");
    }
  }

  function isFavorite(id) {
    return state.favorites.some(function (entry) { return entry.id === id; });
  }

  function setFeedback(message, tone) {
    if (!els.feedback) return;
    els.feedback.textContent = message || "";
    els.feedback.classList.toggle("is-error", tone === "error");
    els.feedback.classList.toggle("is-success", tone === "success");
    window.clearTimeout(setFeedback.timer);
    if (message) {
      setFeedback.timer = window.setTimeout(function () {
        if (els.feedback.textContent === message) {
          els.feedback.textContent = "";
          els.feedback.classList.remove("is-error", "is-success");
        }
      }, 3200);
    }
  }

  function totalMinutes(model) {
    return (model.prepTime || 0) + (model.cookTime || 0);
  }

  function timeLabel(model) {
    if (!model.cookTime) return model.prepTime + " min · sans cuisson";
    return totalMinutes(model) + " min";
  }

  function badgeTone(className) {
    const value = String(className || "");
    if (value.indexOf("success") !== -1) return "recipe-badge--ready";
    if (value.indexOf("warning") !== -1) return "recipe-badge--warning";
    if (value.indexOf("danger") !== -1) return "recipe-badge--danger";
    return "";
  }

  function categoryLabel(model) {
    const tags = model.tags || [];
    const labels = [];
    if (tags.indexOf("vegetarien") !== -1) labels.push("Végétarien");
    if (tags.indexOf("plat") !== -1) labels.push("Plat");
    if (tags.indexOf("petit-dej") !== -1) labels.push("Snack");
    return labels.slice(0, 2).join(" · ") || (model.creative ? "Idée créative" : "Recette");
  }

  function modelImage(model) {
    if (model && model.image) return model.image;
    if (!model || !model.id) return "";
    return CREATIVE_IMAGES[String(model.id).split(":")[0]] || "";
  }

  function modelMatchesQuery(model, query) {
    if (!query) return true;
    const haystack = fold([
      model.title,
      model.description,
      categoryLabel(model),
      (model.tags || []).join(" "),
      model.used.map(function (item) { return item.text; }).join(" "),
      model.missing.map(function (item) { return item.text; }).join(" ")
    ].join(" "));
    return fold(query).split(/\s+/).every(function (term) {
      return term && haystack.indexOf(term) !== -1;
    });
  }

  function chipsHtml(items, kind, limit) {
    if (!items.length) {
      const label = kind === "missing" ? "Rien à acheter" : "Aucun";
      return '<span class="chip chip--more"><i class="bi bi-dash" aria-hidden="true"></i>' + label + "</span>";
    }
    const shown = typeof limit === "number" ? items.slice(0, limit) : items;
    let html = shown.map(function (item) {
      const missing = kind === "missing";
      const cls = missing ? "chip chip--missing" : "chip";
      const icon = missing ? "bi-bag" : "bi-check2";
      const via = item.via ? ' title="Vous avez : ' + escapeHtml(item.via) + '"' : "";
      return (
        '<span class="' + cls + '"' + via + ">" +
          '<i class="bi ' + icon + '" aria-hidden="true"></i>' +
          "<span>" + escapeHtml(item.text) + "</span>" +
        "</span>"
      );
    }).join("");
    if (typeof limit === "number" && items.length > limit) {
      html += '<span class="chip chip--more">+' + (items.length - limit) + "</span>";
    }
    return html;
  }

  function cardHtml(model, index) {
    const saved = isFavorite(model.id);
    const heart = saved ? "bi-heart-fill" : "bi-heart";
    const heartLabel = saved ? "Retirer des favoris" : "Ajouter aux favoris";
    const image = modelImage(model);
    const imageHtml = image
      ? '<img class="fc-media-img" src="' + escapeHtml(image) + '" alt="" loading="lazy" decoding="async">'
      : "";
    const creative = model.creative
      ? '<span class="recipe-badge recipe-badge--creative"><i class="bi bi-stars" aria-hidden="true"></i> Créatif</span>'
      : "";
    const delay = Math.min(index || 0, 8) * 40;
    const fillTone = model.score < 100 ? " match__fill--warning" : "";

    return (
      '<div class="col">' +
        '<article class="recipe-card' + (model.creative ? " recipe-card--creative" : "") + '" data-recipe-id="' + escapeHtml(model.id) + '" style="animation-delay:' + delay + 'ms">' +
          '<div class="recipe-card__media">' +
            '<div class="recipe-card__fallback" aria-hidden="true">' + escapeHtml(model.emoji) + "</div>" +
            imageHtml +
            '<div class="recipe-card__scrim" aria-hidden="true"></div>' +
            '<div class="recipe-card__badges">' +
              '<span class="recipe-badge ' + badgeTone(model.badge.className) + '">' + escapeHtml(model.badge.text) + "</span>" +
              creative +
            "</div>" +
            '<button type="button" class="recipe-card__fav' + (saved ? " is-fav" : "") + '" data-action="fav" data-id="' + escapeHtml(model.id) + '" aria-pressed="' + saved + '" aria-label="' + heartLabel + ' : ' + escapeHtml(model.title) + '">' +
              '<i class="bi ' + heart + '" aria-hidden="true"></i>' +
            "</button>" +
          "</div>" +
          '<div class="recipe-card__body">' +
            '<p class="recipe-card__kicker">' + escapeHtml(categoryLabel(model)) + "</p>" +
            '<h3 class="recipe-card__title">' + escapeHtml(model.title) + "</h3>" +
            '<p class="recipe-card__desc">' + escapeHtml(model.description) + "</p>" +
            '<div class="meta-row">' +
              '<span class="meta-pill"><i class="bi bi-clock" aria-hidden="true"></i> ' + escapeHtml(timeLabel(model)) + "</span>" +
              '<span class="meta-pill"><i class="bi bi-bar-chart" aria-hidden="true"></i> ' + escapeHtml(model.difficulty) + "</span>" +
              '<span class="meta-pill"><i class="bi bi-people" aria-hidden="true"></i> ' + model.servings + " pers.</span>" +
            "</div>" +
            '<div class="match">' +
              '<div class="match__head"><span>Correspondance</span><strong>' + model.score + " %</strong></div>" +
              '<div class="match__bar" role="progressbar" aria-valuenow="' + model.score + '" aria-valuemin="0" aria-valuemax="100" aria-label="Correspondance avec votre frigo"><span class="match__fill' + fillTone + '" style="width:' + model.score + '%"></span></div>' +
            "</div>" +
            '<div class="availability">' +
              '<div class="availability__row"><span><i class="bi bi-check2-circle" aria-hidden="true"></i> Dans le frigo</span><span>' + model.used.length + "</span></div>" +
              '<div class="chip-row">' + chipsHtml(model.used, "used", 3) + "</div>" +
              '<div class="availability__row availability__row--missing"><span><i class="bi bi-bag" aria-hidden="true"></i> À prévoir</span><span>' + model.missing.length + "</span></div>" +
              '<div class="chip-row mb-0">' + chipsHtml(model.missing, "missing", 3) + "</div>" +
            "</div>" +
            '<button type="button" class="btn btn-primary recipe-card__cta" data-action="open" data-id="' + escapeHtml(model.id) + '">' +
              '<i class="bi bi-journal-text" aria-hidden="true"></i> Voir la recette <i class="bi bi-arrow-right" aria-hidden="true"></i>' +
            "</button>" +
          "</div>" +
        "</article>" +
      "</div>"
    );
  }

  function emptyState(options) {
    const heartClass = options.heart ? " empty-state__icon--heart" : "";
    const action = options.action
      ? '<button type="button" class="btn btn-primary" ' + options.actionAttr + ">" + options.action + "</button>"
      : "";
    return (
      '<div class="col-12">' +
        '<div class="empty-state">' +
          '<span class="empty-state__icon' + heartClass + '"><i class="bi ' + options.icon + '" aria-hidden="true"></i></span>' +
          "<h4>" + escapeHtml(options.title) + "</h4>" +
          "<p>" + escapeHtml(options.text) + "</p>" +
          action +
        "</div>" +
      "</div>"
    );
  }

  function skeletonHtml(count) {
    let html = "";
    for (let i = 0; i < count; i += 1) {
      html +=
        '<div class="col">' +
          '<div class="skeleton-card" aria-hidden="true">' +
            '<div class="skeleton skeleton-media"></div>' +
            '<div class="skeleton skeleton-line skeleton-line--title"></div>' +
            '<div class="skeleton skeleton-line"></div>' +
            '<div class="skeleton skeleton-line skeleton-line--short"></div>' +
            '<div class="mt-3 mb-3">' +
              '<span class="skeleton skeleton-line skeleton-line--chip"></span>' +
              '<span class="skeleton skeleton-line skeleton-line--chip"></span>' +
            "</div>" +
          "</div>" +
        "</div>";
    }
    return html;
  }

  /* ------------------------------------------------------------------ */
  /* Rendu du frigo                                                      */
  /* ------------------------------------------------------------------ */

  function renderQuick() {
    const quick = window.FRIGO_QUICK || [];
    els.quickList.innerHTML = quick.map(function (label) {
      const key = window.FrigoGenerator.normalizeIngredient(label);
      const on = state.pantry.some(function (item) { return item.key === key; });
      return (
        '<button type="button" class="quick-chip' + (on ? " active" : "") + '" data-quick="' + escapeHtml(label) + '" aria-pressed="' + on + '" title="' + (on ? "Retirer " : "Ajouter ") + escapeHtml(label) + '">' +
          '<i class="bi ' + (on ? "bi-check-lg" : "bi-plus-lg") + '" aria-hidden="true"></i>' +
          "<span>" + escapeHtml(label) + "</span>" +
        "</button>"
      );
    }).join("");
  }

  function renderPantry() {
    if (!state.pantry.length) {
      els.pantryList.innerHTML = '<span class="pantry-empty"><i class="bi bi-basket" aria-hidden="true"></i> Aucun ingrédient pour le moment — ajoutez-en un ci-dessus.</span>';
    } else {
      els.pantryList.innerHTML = state.pantry.map(function (item) {
        return (
          '<span class="pantry-pill">' +
            '<span class="pantry-emoji" aria-hidden="true">' + ingredientEmoji(item) + "</span>" +
            escapeHtml(item.label) +
            '<button type="button" class="pantry-remove" data-remove="' + escapeHtml(item.key) + '" aria-label="Retirer ' + escapeHtml(item.label) + ' du frigo">' +
              '<i class="bi bi-x-lg" aria-hidden="true"></i>' +
            "</button>" +
          "</span>"
        );
      }).join("");
    }
    els.clearPantry.disabled = state.pantry.length === 0;
    const count = state.pantry.length;
    els.pantryCount.innerHTML =
      '<i class="bi bi-basket" aria-hidden="true"></i> ' +
      (count ? count + " " + plural(count, "ingrédient", "ingrédients") : "Votre frigo est vide");
  }

  function favoriteModels() {
    const models = [];
    state.favorites.forEach(function (entry) {
      if (entry.creative && entry.snapshot) {
        models.push(entry.snapshot);
        return;
      }
      const recipe = (window.FRIGO_RECIPES || []).find(function (item) { return item.id === entry.id; });
      if (!recipe) return;
      models.push(window.FrigoGenerator.toViewModel(recipe, state.pantry));
    });
    return models;
  }

  function remember(models) {
    models.forEach(function (model) {
      state.lookup.set(model.id, model);
    });
  }

  /* ------------------------------------------------------------------ */
  /* Rendu des résultats et des favoris                                  */
  /* ------------------------------------------------------------------ */

  function renderResults() {
    const generated = window.FrigoGenerator.generate(state.pantry, {
      filter: state.filter,
      onlyFeasible: state.onlyFeasible,
      creative: state.creative
    });
    const query = state.search.trim();
    const recipes = query
      ? generated.recipes.filter(function (model) { return modelMatchesQuery(model, query); })
      : generated.recipes;
    const creative = query
      ? generated.creative.filter(function (model) { return modelMatchesQuery(model, query); })
      : generated.creative;

    state.recipes = recipes;
    state.creativeIdeas = creative;
    state.lookup = new Map();
    remember(state.recipes);
    remember(state.creativeIdeas);
    remember(favoriteModels());

    els.recipeGrid.removeAttribute("aria-busy");

    if (!state.pantry.length) {
      els.resultsCount.textContent = "Ajoutez des ingrédients pour lancer la recherche.";
      els.recipeGrid.innerHTML = emptyState({
        icon: "bi-basket2",
        title: "Votre frigo attend vos ingrédients",
        text: "Ajoutez ce que vous avez déjà : Frigo Chef classera les recettes les plus proches, puis les idées créatives."
      });
    } else if (!recipes.length) {
      const hasCreative = creative.length > 0;
      els.resultsCount.textContent = hasCreative
        ? "Aucune fiche recette, mais une idée créative correspond."
        : query
          ? "Aucune recette ne correspond à « " + query + " »."
          : "Aucune recette de la base ne passe ces filtres.";
      els.recipeGrid.innerHTML = emptyState({
        icon: hasCreative ? "bi-stars" : query ? "bi-search" : "bi-funnel",
        title: hasCreative
          ? "Le mode créatif a une idée pour vous"
          : query
            ? "Aucun résultat pour cette recherche"
            : "Aucune recette avec ces filtres",
        text: hasCreative
          ? "Aucune fiche de la base ne correspond, mais une combinaison sur mesure avec votre frigo est proposée juste en dessous."
          : query
            ? "Essayez un autre mot-clé, ou réinitialisez la recherche pour retrouver toutes les suggestions."
            : "Élargissez les filtres, ou décochez « Sans courses » pour voir les recettes qui demandent quelques achats.",
        action: "Réinitialiser les filtres",
        actionAttr: 'data-action="reset-filters"'
      });
    } else {
      const noun = plural(recipes.length, "recette prête à comparer", "recettes prêtes à comparer");
      els.resultsCount.innerHTML =
        "<strong>" + recipes.length + "</strong> " + noun +
        (query ? " pour « " + escapeHtml(query) + " »" : "") +
        " · priorité à ce que vous avez déjà.";
      els.recipeGrid.innerHTML = recipes.map(function (model, index) {
        return cardHtml(model, index);
      }).join("");
    }

    const showCreative = state.creative && state.pantry.length > 0 && (!query || creative.length > 0);
    els.creativeBlock.classList.toggle("d-none", !showCreative);
    if (showCreative) {
      if (creative.length) {
        els.creativeGrid.innerHTML = creative.map(function (model, index) {
          return cardHtml(model, index);
        }).join("");
      } else {
        els.creativeGrid.innerHTML = emptyState({
          icon: "bi-stars",
          title: "Pas encore d’idée créative",
          text: "Ajoutez des œufs, des légumes, du riz, des pâtes ou du fromage pour obtenir une combinaison sur mesure."
        });
      }
    }

    const poolSize = state.recipes.length + (state.creative ? state.creativeIdeas.length : 0);
    els.randomBtn.disabled = state.pantry.length === 0 || poolSize === 0;
  }

  function renderFavorites() {
    const models = favoriteModels();
    remember(models);
    const count = state.favorites.length;
    els.favoritesCount.textContent = String(count);
    els.navFavCount.textContent = String(count);

    const navIcon = document.querySelector(".nav-fav-icon");
    if (navIcon) {
      navIcon.classList.toggle("bi-heart-fill", count > 0);
      navIcon.classList.toggle("bi-heart", count === 0);
    }

    if (!models.length) {
      els.favoritesGrid.innerHTML = emptyState({
        icon: "bi-heart",
        heart: true,
        title: "Votre carnet est encore vide",
        text: "Touchez le cœur sur une recette pour la garder ici. Vos favoris restent dans ce navigateur, sans compte.",
        action: "Découvrir les recettes",
        actionAttr: 'data-view="results"'
      });
      return;
    }

    els.favoritesGrid.innerHTML = models.map(function (model, index) {
      return cardHtml(model, index);
    }).join("");
  }

  function setActiveNav(sectionId) {
    document.querySelectorAll("[data-nav-link]").forEach(function (link) {
      const on = Boolean(sectionId) && link.getAttribute("data-section") === sectionId;
      link.classList.toggle("active", on);
      if (on) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function updateNavForView() {
    const favBtn = document.querySelector(".nav-fav-btn");
    if (!favBtn) return;
    const onFavorites = state.view === "favorites";
    favBtn.classList.toggle("active", onFavorites);
    favBtn.setAttribute("aria-pressed", String(onFavorites));
    if (onFavorites) {
      setActiveNav("");
    } else {
      setActiveNav(state.section);
    }
  }

  function renderTabs() {
    const onResults = state.view === "results";
    els.panelResults.classList.toggle("d-none", !onResults);
    els.panelFavorites.classList.toggle("d-none", onResults);
    els.resultsToolbar.classList.toggle("d-none", !onResults);
    els.tabResults.classList.toggle("active", onResults);
    els.tabFavorites.classList.toggle("active", !onResults);
    els.tabResults.setAttribute("aria-selected", String(onResults));
    els.tabFavorites.setAttribute("aria-selected", String(!onResults));
    updateNavForView();
  }

  function render() {
    renderQuick();
    renderPantry();
    renderResults();
    renderFavorites();
    renderTabs();
    syncModalFavorite();
  }

  function setView(view) {
    state.view = view === "favorites" ? "favorites" : "results";
    renderTabs();
  }

  function syncFilterButtons() {
    els.filterNav.querySelectorAll("[data-filter]").forEach(function (button) {
      const on = button.getAttribute("data-filter") === state.filter;
      button.classList.toggle("active", on);
      button.setAttribute("aria-pressed", String(on));
    });
  }

  function setFilter(filter) {
    state.filter = filter;
    syncFilterButtons();
    render();
  }

  /* ------------------------------------------------------------------ */
  /* Frigo : ajout, retrait, persistance                                 */
  /* ------------------------------------------------------------------ */

  function addIngredient(raw) {
    const label = prettify(raw);
    const key = window.FrigoGenerator.normalizeIngredient(label);
    if (!key || key.length < 2) {
      setFeedback("Indiquez un ingrédient, par exemple « tomates ».", "error");
      return false;
    }
    if (key.length > 40) {
      setFeedback("Cet ingrédient est trop long.", "error");
      return false;
    }
    if (state.pantry.some(function (item) { return item.key === key; })) {
      setFeedback(label + " est déjà dans le frigo.", "error");
      return false;
    }
    if (state.pantry.length >= MAX_INGREDIENTS) {
      setFeedback(MAX_INGREDIENTS + " ingrédients maximum pour garder des idées lisibles.", "error");
      return false;
    }
    state.pantry.push({ key: key, label: label });
    return true;
  }

  function addFromInput(raw) {
    const parts = String(raw || "").split(/[,;\n]/);
    let added = 0;
    let lastName = "";
    parts.forEach(function (part) {
      if (addIngredient(part)) {
        added += 1;
        lastName = prettify(part);
      }
    });
    if (added > 0) {
      persistPantry();
      setFeedback(
        added === 1 ? lastName + " ajouté au frigo." : added + " ingrédients ajoutés au frigo.",
        "success"
      );
      els.input.value = "";
      render();
    }
  }

  function removeIngredient(key) {
    const before = state.pantry.length;
    state.pantry = state.pantry.filter(function (item) { return item.key !== key; });
    if (state.pantry.length !== before) {
      persistPantry();
      render();
    }
  }

  function clearPantry() {
    state.pantry = [];
    persistPantry();
    setFeedback("Frigo vidé. Ajoutez vos ingrédients pour recommencer.", "success");
    render();
  }

  function clearSearch() {
    window.clearTimeout(searchTimer);
    state.search = "";
    els.searchInput.value = "";
    els.searchClear.classList.add("d-none");
    renderResults();
  }

  function resetFilters() {
    window.clearTimeout(searchTimer);
    state.filter = "tous";
    state.onlyFeasible = false;
    state.creative = true;
    state.search = "";
    els.searchInput.value = "";
    els.searchClear.classList.add("d-none");
    els.onlyFeasible.checked = false;
    els.creativeMode.checked = true;
    syncFilterButtons();
    render();
  }

  function onSearchInput() {
    state.search = els.searchInput.value;
    els.searchClear.classList.toggle("d-none", !state.search.trim());
    window.clearTimeout(searchTimer);

    if (!state.pantry.length) {
      renderResults();
      return;
    }

    els.recipeGrid.innerHTML = skeletonHtml(6);
    els.recipeGrid.setAttribute("aria-busy", "true");
    els.resultsCount.textContent = "Recherche en cours…";
    els.creativeBlock.classList.add("d-none");

    searchTimer = window.setTimeout(function () {
      renderResults();
    }, 220);
  }

  /* ------------------------------------------------------------------ */
  /* Favoris, notifications et modale                                    */
  /* ------------------------------------------------------------------ */

  function showToast(message, added) {
    els.toastBody.textContent = message;
    els.toast.classList.toggle("text-bg-success", added);
    els.toast.classList.toggle("text-bg-secondary", !added);
    if (!showToast.instance && window.bootstrap) {
      showToast.instance = new window.bootstrap.Toast(els.toast, { delay: 2200 });
    }
    if (showToast.instance) showToast.instance.show();
  }

  function toggleFavorite(id) {
    const index = state.favorites.findIndex(function (entry) { return entry.id === id; });
    if (index >= 0) {
      state.favorites.splice(index, 1);
      persistFavorites();
      showToast("Retiré des favoris", false);
      render();
      return;
    }

    const model = state.lookup.get(id);
    if (!model) return;
    state.favorites.push({
      id: id,
      creative: Boolean(model.creative),
      snapshot: model.creative ? model : null
    });
    persistFavorites();
    showToast("Ajouté aux favoris", true);
    render();
  }

  function listHtml(items, kind) {
    if (!items.length) return '<p class="text-muted small mb-0">Aucun.</p>';
    const icon = kind === "missing" ? "bi-bag" : "bi-check2";
    const cls = kind === "missing" ? "ingredient-list ingredient-list--missing" : "ingredient-list";
    return (
      '<ul class="' + cls + '">' +
      items.map(function (item) {
        const via = item.via ? '<span class="via">Vous avez : ' + escapeHtml(item.via) + "</span>" : "";
        return "<li><i class=\"bi " + icon + "\" aria-hidden=\"true\"></i><span>" + escapeHtml(item.text) + via + "</span></li>";
      }).join("") +
      "</ul>"
    );
  }

  function fillModal(model) {
    els.modalTitle.textContent = model.title;
    const image = modelImage(model);
    const imageHtml = image
      ? '<img class="fc-media-img" src="' + escapeHtml(image) + '" alt="" decoding="async">'
      : "";
    const creative = model.creative
      ? '<span class="recipe-badge recipe-badge--creative"><i class="bi bi-stars" aria-hidden="true"></i> Idée créative</span>'
      : "";
    const missingBlock = model.missing.length
      ? '<div class="modal-section"><h3><i class="bi bi-bag" aria-hidden="true"></i> À prévoir</h3>' + listHtml(model.missing, "missing") + "</div>"
      : '<div class="all-set mb-4"><i class="bi bi-check2-circle" aria-hidden="true"></i> Vous avez déjà tout ce qu’il faut pour cette recette.</div>';

    els.modalBody.innerHTML =
      '<div class="modal-hero">' +
        '<div class="modal-hero__fallback" aria-hidden="true">' + escapeHtml(model.emoji) + "</div>" +
        imageHtml +
        '<div class="modal-hero__scrim" aria-hidden="true"></div>' +
        '<div class="modal-hero__badges">' +
          '<span class="recipe-badge ' + badgeTone(model.badge.className) + '">' + escapeHtml(model.badge.text) + "</span>" +
          creative +
        "</div>" +
      "</div>" +
      '<div class="modal-meta">' +
        '<span class="meta-pill"><i class="bi bi-clock" aria-hidden="true"></i> ' + escapeHtml(timeLabel(model)) + "</span>" +
        '<span class="meta-pill"><i class="bi bi-bar-chart" aria-hidden="true"></i> ' + escapeHtml(model.difficulty) + "</span>" +
        '<span class="meta-pill"><i class="bi bi-people" aria-hidden="true"></i> ' + model.servings + " personnes</span>" +
        '<span class="meta-pill"><i class="bi bi-bullseye" aria-hidden="true"></i> ' + model.score + " % de correspondance</span>" +
      "</div>" +
      '<p class="modal-description">' + escapeHtml(model.description) + "</p>" +
      '<div class="row g-3 mb-2">' +
        '<div class="col-md-6"><div class="modal-section"><h3><i class="bi bi-check2-circle" aria-hidden="true"></i> Déjà dans le frigo</h3>' + listHtml(model.used, "used") + "</div></div>" +
        '<div class="col-md-6">' + missingBlock + "</div>" +
      "</div>" +
      (model.optionalLeft.length
        ? '<div class="modal-section"><h3><i class="bi bi-plus-circle" aria-hidden="true"></i> Optionnels</h3>' + listHtml(model.optionalLeft, "optional") + "</div>"
        : "") +
      '<div class="modal-section mb-0"><h3><i class="bi bi-list-ol" aria-hidden="true"></i> Étapes</h3>' +
        '<ol class="steps">' +
          model.steps.map(function (step, index) {
            return '<li><span class="step-num">' + (index + 1) + "</span><p>" + escapeHtml(step) + "</p></li>";
          }).join("") +
        "</ol>" +
      "</div>";

    syncModalFavorite();
  }

  function syncModalFavorite() {
    if (!els.modalFav || !state.openId) return;
    const on = isFavorite(state.openId);
    els.modalFav.setAttribute("aria-pressed", String(on));
    els.modalFav.innerHTML = on
      ? '<i class="bi bi-heart-fill" aria-hidden="true"></i> Dans les favoris'
      : '<i class="bi bi-heart" aria-hidden="true"></i> Ajouter aux favoris';
  }

  function openRecipe(id) {
    const model = state.lookup.get(id);
    if (!model || !window.bootstrap) return;
    state.openId = id;
    fillModal(model);
    if (!openRecipe.instance) {
      openRecipe.instance = new window.bootstrap.Modal(els.modal);
    }
    openRecipe.instance.show();

    const card = Array.prototype.find.call(document.querySelectorAll("[data-recipe-id]"), function (element) {
      return element.getAttribute("data-recipe-id") === id;
    });
    if (card) {
      card.classList.add("recipe-card--pulse");
      window.setTimeout(function () { card.classList.remove("recipe-card--pulse"); }, 1400);
    }
  }

  /* ------------------------------------------------------------------ */
  /* Navigation, interactions et initialisation                          */
  /* ------------------------------------------------------------------ */

  function closeMobileNav() {
    const collapse = document.getElementById("mainNav");
    if (collapse && collapse.classList.contains("show") && window.bootstrap) {
      window.bootstrap.Collapse.getOrCreateInstance(collapse, { toggle: false }).hide();
    }
  }

  function scrollToResults() {
    const section = document.getElementById("resultats");
    if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function onClick(event) {
    const quick = event.target.closest("[data-quick]");
    if (quick) {
      const label = quick.getAttribute("data-quick");
      const key = window.FrigoGenerator.normalizeIngredient(label);
      if (state.pantry.some(function (item) { return item.key === key; })) removeIngredient(key);
      else addFromInput(label);
      return;
    }

    const remove = event.target.closest("[data-remove]");
    if (remove) {
      removeIngredient(remove.getAttribute("data-remove"));
      return;
    }

    if (event.target.closest("#clearPantry")) {
      clearPantry();
      return;
    }

    const filter = event.target.closest("[data-filter]");
    if (filter) {
      setFilter(filter.getAttribute("data-filter"));
      return;
    }

    if (event.target.closest("#searchClear")) {
      clearSearch();
      return;
    }

    if (event.target.closest('[data-action="reset-filters"]')) {
      resetFilters();
      return;
    }

    const viewLink = event.target.closest("[data-view-link]");
    if (viewLink) {
      setView(viewLink.getAttribute("data-view-link"));
    }

    const view = event.target.closest("[data-view]");
    if (view) {
      const viewName = view.getAttribute("data-view");
      setView(viewName);
      if (view.closest("#mainNav")) closeMobileNav();
      if (viewName === "favorites" && !view.closest(".results-shell")) {
        scrollToResults();
      }
      return;
    }

    const open = event.target.closest('[data-action="open"]');
    if (open) {
      openRecipe(open.getAttribute("data-id"));
      return;
    }

    const fav = event.target.closest('[data-action="fav"]');
    if (fav) {
      toggleFavorite(fav.getAttribute("data-id"));
      return;
    }

    if (event.target.closest("#modalFavBtn")) {
      if (state.openId) toggleFavorite(state.openId);
      return;
    }

    if (event.target.closest("#randomBtn")) {
      const pool = state.recipes.concat(state.creative ? state.creativeIdeas : []);
      if (!pool.length) {
        setFeedback("Aucune recette compatible à tirer au sort. Ajoutez un ingrédient.", "error");
        return;
      }
      const pick = pool[Math.floor(Math.random() * pool.length)];
      openRecipe(pick.id);
      return;
    }

    if (event.target.closest("#toResults")) {
      if (!state.pantry.length) {
        els.input.focus();
        setFeedback("Ajoutez au moins un ingrédient pour découvrir vos recettes.", "error");
        return;
      }
      setView("results");
      scrollToResults();
      return;
    }

    if (event.target.closest('a[href="#resultats"]')) {
      setView("results");
    }

    if (event.target.closest('a[href^="#"]')) {
      closeMobileNav();
    }
  }

  function cacheElements() {
    els.nav = document.querySelector(".fc-nav");
    els.form = document.getElementById("ingredientForm");
    els.input = document.getElementById("ingredientInput");
    els.suggestions = document.getElementById("ingredientSuggestions");
    els.feedback = document.getElementById("ingredientFeedback");
    els.quickList = document.getElementById("quickList");
    els.pantryList = document.getElementById("pantryList");
    els.pantryCount = document.getElementById("pantryCount");
    els.clearPantry = document.getElementById("clearPantry");
    els.filterNav = document.getElementById("filterNav");
    els.onlyFeasible = document.getElementById("onlyFeasible");
    els.creativeMode = document.getElementById("creativeMode");
    els.searchInput = document.getElementById("searchInput");
    els.searchClear = document.getElementById("searchClear");
    els.resultsToolbar = document.getElementById("resultsToolbar");
    els.resultsCount = document.getElementById("resultsCount");
    els.recipeGrid = document.getElementById("recipeGrid");
    els.creativeBlock = document.getElementById("creativeBlock");
    els.creativeGrid = document.getElementById("creativeGrid");
    els.favoritesGrid = document.getElementById("favoritesGrid");
    els.favoritesCount = document.getElementById("favoritesCount");
    els.navFavCount = document.getElementById("navFavCount");
    els.panelResults = document.getElementById("panelResults");
    els.panelFavorites = document.getElementById("panelFavorites");
    els.tabResults = document.getElementById("tabResults");
    els.tabFavorites = document.getElementById("tabFavorites");
    els.randomBtn = document.getElementById("randomBtn");
    els.modal = document.getElementById("recipeModal");
    els.modalTitle = document.getElementById("recipeModalLabel");
    els.modalBody = document.getElementById("recipeModalBody");
    els.modalFav = document.getElementById("modalFavBtn");
    els.toast = document.getElementById("favToast");
    els.toastBody = document.getElementById("favToastBody");
    els.heroRecipeCount = document.getElementById("heroRecipeCount");
    els.year = document.getElementById("year");
  }

  function populateSuggestions() {
    if (!els.suggestions) return;
    els.suggestions.innerHTML = (window.FRIGO_QUICK || []).map(function (label) {
      return '<option value="' + escapeHtml(label) + '"></option>';
    }).join("");
  }

  function initReveal() {
    const nodes = document.querySelectorAll("[data-reveal]");
    if (!nodes.length) return;

    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (node) { node.classList.add("is-visible"); });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    nodes.forEach(function (node) {
      node.classList.add("reveal-init");
      observer.observe(node);
    });
  }

  function initScrollSpy() {
    const sections = ["atelier", "resultats"]
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);
    if (!sections.length || !("IntersectionObserver" in window)) return;

    const ratios = new Map();
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        ratios.set(entry.target.id, entry.isIntersecting ? (entry.intersectionRatio || 0.01) : 0);
      });
      let best = "";
      let bestRatio = 0;
      ratios.forEach(function (ratio, id) {
        if (ratio > bestRatio) {
          best = id;
          bestRatio = ratio;
        }
      });
      if (best) {
        state.section = best;
        if (state.view === "results") setActiveNav(best);
      }
    }, { rootMargin: "-28% 0px -55% 0px", threshold: [0, 0.15, 0.35, 0.6, 1] });

    sections.forEach(function (section) { observer.observe(section); });
  }

  function initImageFallback() {
    document.addEventListener("error", function (event) {
      const target = event.target;
      if (target && target.classList && target.classList.contains("fc-media-img")) {
        target.classList.add("is-missing");
      }
    }, true);
  }

  function bind() {
    els.form.addEventListener("submit", function (event) {
      event.preventDefault();
      addFromInput(els.input.value);
      els.input.focus();
    });

    els.onlyFeasible.addEventListener("change", function () {
      state.onlyFeasible = els.onlyFeasible.checked;
      render();
    });

    els.creativeMode.addEventListener("change", function () {
      state.creative = els.creativeMode.checked;
      render();
    });

    els.searchInput.addEventListener("input", onSearchInput);

    const mainNav = document.getElementById("mainNav");
    const toggler = document.querySelector(".navbar-toggler");
    if (mainNav && toggler) {
      mainNav.addEventListener("show.bs.collapse", function () {
        toggler.setAttribute("aria-label", "Fermer le menu");
      });
      mainNav.addEventListener("hidden.bs.collapse", function () {
        toggler.setAttribute("aria-label", "Ouvrir le menu");
      });
    }

    document.addEventListener("click", onClick);

    window.addEventListener("scroll", function () {
      if (els.nav) els.nav.classList.toggle("is-scrolled", window.scrollY > 12);
    }, { passive: true });
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!window.FrigoGenerator || !window.FRIGO_RECIPES) return;
    cacheElements();
    state.favorites = loadFavorites();
    state.pantry = loadPantry();
    populateSuggestions();
    initImageFallback();
    bind();
    render();
    initReveal();
    initScrollSpy();

    if (els.heroRecipeCount) {
      els.heroRecipeCount.textContent = String(window.FRIGO_RECIPES.length);
    }
    if (els.year) {
      els.year.textContent = String(new Date().getFullYear());
    }
    if (els.nav) {
      els.nav.classList.toggle("is-scrolled", window.scrollY > 12);
    }
  });
})();
