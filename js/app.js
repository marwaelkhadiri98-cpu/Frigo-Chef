/**
 * Frigo Chef — interface : frigo, filtres, cartes, modale et favoris.
 * Les favoris sont enregistrés dans localStorage, sur cet appareil uniquement.
 */
(function () {
  const STORAGE_KEY = "frigochef.favorites.v1";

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
    openId: null
  };

  const els = {};

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function loadFavorites() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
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
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.favorites));
    } catch (error) {
      setFeedback("Impossible d’enregistrer les favoris dans ce navigateur.");
    }
  }

  function isFavorite(id) {
    return state.favorites.some(function (entry) { return entry.id === id; });
  }

  function prettify(raw) {
    const cleaned = String(raw || "").trim().replace(/\s+/g, " ");
    if (!cleaned) return "";
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  function setFeedback(message) {
    els.feedback.textContent = message || "";
    if (!message) return;
    window.clearTimeout(setFeedback.timer);
    setFeedback.timer = window.setTimeout(function () {
      if (els.feedback.textContent === message) els.feedback.textContent = "";
    }, 2600);
  }

  function totalMinutes(model) {
    return (model.prepTime || 0) + (model.cookTime || 0);
  }

  function timeLabel(model) {
    if (!model.cookTime) return model.prepTime + " min · sans cuisson";
    return totalMinutes(model) + " min";
  }

  function chipsHtml(items, kind) {
    if (!items.length) {
      const empty = kind === "missing" ? "Rien à acheter" : "—";
      return '<span class="text-muted small">' + empty + "</span>";
    }
    return items.map(function (item) {
      const tone = kind === "missing" ? "text-bg-danger" : "text-bg-success";
      const via = item.via ? " <small>(vous avez : " + escapeHtml(item.via) + ")</small>" : "";
      return '<span class="badge rounded-pill ingredient-chip ' + tone + '">' + escapeHtml(item.text) + via + "</span>";
    }).join(" ");
  }

  function cardHtml(model) {
    const saved = isFavorite(model.id);
    const heart = saved ? "bi-heart-fill" : "bi-heart";
    const heartLabel = saved ? "Retirer des favoris" : "Ajouter aux favoris";
    const creative = model.creative
      ? '<span class="badge badge-creatif text-bg-dark">Créatif</span>'
      : "";
    return (
      '<div class="col">' +
        '<article class="card h-100 recipe-card' + (model.creative ? " recipe-card--creative" : "") + '" data-recipe-id="' + escapeHtml(model.id) + '">' +
          '<div class="recipe-card__hero">' +
            '<span class="recipe-card__emoji" aria-hidden="true">' + model.emoji + "</span>" +
            '<div class="d-flex flex-column align-items-end gap-1">' +
              '<span class="badge ' + model.badge.className + '">' + escapeHtml(model.badge.text) + "</span>" +
              creative +
            "</div>" +
          "</div>" +
          '<div class="card-body d-flex flex-column">' +
            '<h3 class="h5 mb-1">' + escapeHtml(model.title) + "</h3>" +
            '<p class="text-muted small mb-2">' + escapeHtml(model.description) + "</p>" +
            '<p class="meta-list mb-3">' +
              '<i class="bi bi-clock" aria-hidden="true"></i> ' + escapeHtml(timeLabel(model)) +
              ' · <i class="bi bi-bar-chart" aria-hidden="true"></i> ' + escapeHtml(model.difficulty) +
              ' · <i class="bi bi-people" aria-hidden="true"></i> ' + model.servings + " pers." +
              " · " + model.score + " %" +
            "</p>" +
            '<p class="small fw-semibold mb-1">Dans votre frigo</p>' +
            '<div class="d-flex flex-wrap gap-1 mb-2">' + chipsHtml(model.used, "used") + "</div>" +
            '<p class="small fw-semibold mb-1">Ingrédients manquants</p>' +
            '<div class="d-flex flex-wrap gap-1 mb-3">' + chipsHtml(model.missing, "missing") + "</div>" +
            '<div class="mt-auto d-flex gap-2">' +
              '<button type="button" class="btn btn-primary flex-grow-1" data-action="open" data-id="' + escapeHtml(model.id) + '">' +
                '<i class="bi bi-journal-text" aria-hidden="true"></i> Voir la recette' +
              "</button>" +
              '<button type="button" class="btn btn-outline-danger" data-action="fav" data-id="' + escapeHtml(model.id) + '" aria-pressed="' + saved + '" aria-label="' + heartLabel + '">' +
                '<i class="bi ' + heart + '" aria-hidden="true"></i>' +
              "</button>" +
            "</div>" +
          "</div>" +
        "</article>" +
      "</div>"
    );
  }

  function emptyCol(message) {
    return '<div class="col-12"><div class="alert fc-empty mb-0" role="status">' + message + "</div></div>";
  }

  function renderQuick() {
    els.quickList.innerHTML = window.FRIGO_QUICK.map(function (label) {
      const key = window.FrigoGenerator.normalizeIngredient(label);
      const on = state.pantry.some(function (item) { return item.key === key; });
      return (
        '<button type="button" class="btn btn-sm btn-outline-secondary quick-btn' + (on ? " active" : "") + '" data-quick="' + escapeHtml(label) + '" aria-pressed="' + on + '">' +
          escapeHtml(label) +
        "</button>"
      );
    }).join("");
  }

  function renderPantry() {
    if (!state.pantry.length) {
      els.pantryList.innerHTML = '<span class="text-muted small">Aucun ingrédient pour le moment.</span>';
    } else {
      els.pantryList.innerHTML = state.pantry.map(function (item) {
        return (
          '<span class="badge rounded-pill pantry-pill d-inline-flex align-items-center gap-1">' +
            escapeHtml(item.label) +
            '<button type="button" class="btn-close" data-remove="' + escapeHtml(item.key) + '" aria-label="Retirer ' + escapeHtml(item.label) + '"></button>' +
          "</span>"
        );
      }).join("");
    }
    els.clearPantry.disabled = state.pantry.length === 0;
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

  function renderResults() {
    const generated = window.FrigoGenerator.generate(state.pantry, {
      filter: state.filter,
      onlyFeasible: state.onlyFeasible,
      creative: state.creative
    });
    state.recipes = generated.recipes;
    state.creativeIdeas = generated.creative;
    state.lookup = new Map();
    remember(state.recipes);
    remember(state.creativeIdeas);
    remember(favoriteModels());

    if (!state.pantry.length) {
      els.resultsCount.textContent = "Ajoutez des ingrédients pour lancer la recherche.";
      els.recipeGrid.innerHTML = emptyCol("Les recettes les plus proches de votre frigo s’afficheront ici, classées par correspondance.");
    } else if (!state.recipes.length) {
      els.resultsCount.textContent = "Aucune recette de la base ne passe ces filtres.";
      els.recipeGrid.innerHTML = emptyCol("Élargissez les filtres, ou décochez « Uniquement faisables sans courses ».");
    } else {
      const noun = state.recipes.length > 1 ? " recettes prêtes à comparer" : " recette prête à comparer";
      els.resultsCount.textContent = state.recipes.length + noun + " · priorité à ce que vous avez déjà.";
      els.recipeGrid.innerHTML = state.recipes.map(cardHtml).join("");
    }

    const showCreative = state.creative && state.pantry.length > 0;
    els.creativeBlock.classList.toggle("d-none", !showCreative);
    if (showCreative) {
      els.creativeGrid.innerHTML = state.creativeIdeas.length
        ? state.creativeIdeas.map(cardHtml).join("")
        : emptyCol("Ajoutez des œufs, des légumes, du riz, des pâtes ou du fromage pour obtenir une idée sur mesure.");
    }

    els.randomBtn.disabled = state.pantry.length === 0 || (state.recipes.length + state.creativeIdeas.length) === 0;
  }

  function renderFavorites() {
    const models = favoriteModels();
    remember(models);
    els.favoritesCount.textContent = String(state.favorites.length);
    els.navFavCount.textContent = String(state.favorites.length);
    if (!models.length) {
      els.favoritesGrid.innerHTML = emptyCol("Aucune recette en favori. Le cœur sur une carte l’enregistre dans ce navigateur.");
      return;
    }
    els.favoritesGrid.innerHTML = models.map(cardHtml).join("");
  }

  function renderTabs() {
    const onResults = state.view === "results";
    els.panelResults.classList.toggle("d-none", !onResults);
    els.panelFavorites.classList.toggle("d-none", onResults);
    els.tabResults.classList.toggle("active", onResults);
    els.tabFavorites.classList.toggle("active", !onResults);
    els.tabResults.setAttribute("aria-selected", String(onResults));
    els.tabFavorites.setAttribute("aria-selected", String(!onResults));
  }

  function render() {
    renderQuick();
    renderPantry();
    renderResults();
    renderFavorites();
    renderTabs();
    syncModalFavorite();
  }

  function addIngredient(raw) {
    const label = prettify(raw);
    const key = window.FrigoGenerator.normalizeIngredient(label);
    if (!key || key.length < 2) {
      setFeedback("Indiquez un ingrédient, par exemple « tomates ».");
      return false;
    }
    if (key.length > 40) {
      setFeedback("Cet ingrédient est trop long.");
      return false;
    }
    if (state.pantry.some(function (item) { return item.key === key; })) {
      setFeedback(label + " est déjà dans le frigo.");
      return false;
    }
    if (state.pantry.length >= 30) {
      setFeedback("30 ingrédients maximum pour garder des idées lisibles.");
      return false;
    }
    state.pantry.push({ key: key, label: label });
    return true;
  }

  function addFromInput(raw) {
    const parts = String(raw || "").split(",");
    let added = 0;
    parts.forEach(function (part) {
      if (addIngredient(part)) added += 1;
    });
    if (added > 0) {
      setFeedback("");
      render();
    }
  }

  function removeIngredient(key) {
    state.pantry = state.pantry.filter(function (item) { return item.key !== key; });
    render();
  }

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

  function listHtml(items) {
    if (!items.length) return '<p class="text-muted small mb-0">Aucun.</p>';
    return (
      "<ul class=\"mb-0\">" +
      items.map(function (item) {
        const via = item.via ? " <span class=\"text-muted\">(vous avez : " + escapeHtml(item.via) + ")</span>" : "";
        return "<li>" + escapeHtml(item.text) + via + "</li>";
      }).join("") +
      "</ul>"
    );
  }

  function fillModal(model) {
    els.modalTitle.textContent = model.title;
    const creativeNote = model.creative ? '<span class="badge text-bg-dark">Idée créative</span>' : "";
    els.modalBody.innerHTML =
      '<div class="d-flex flex-wrap gap-2 mb-3">' +
        '<span class="badge ' + model.badge.className + '">' + escapeHtml(model.badge.text) + "</span>" +
        creativeNote +
        '<span class="badge text-bg-light text-dark border">Correspondance ' + model.score + " %</span>" +
      "</div>" +
      "<p>" + escapeHtml(model.description) + "</p>" +
      '<p class="meta-list">' +
        "<strong>Préparation</strong> " + model.prepTime + " min · " +
        "<strong>Cuisson</strong> " + (model.cookTime ? model.cookTime + " min" : "aucune") + " · " +
        "<strong>" + escapeHtml(model.difficulty) + "</strong> · " +
        model.servings + " personnes" +
      "</p>" +
      '<div class="row g-3 mb-3">' +
        '<div class="col-md-6"><h3 class="h6">Déjà dans le frigo</h3>' + listHtml(model.used) + "</div>" +
        '<div class="col-md-6"><h3 class="h6">À prévoir</h3>' + listHtml(model.missing) + "</div>" +
      "</div>" +
      '<h3 class="h6">Optionnels</h3>' + listHtml(model.optionalLeft) +
      '<h3 class="h6 mt-3">Étapes</h3>' +
      '<ol class="recipe-steps">' +
        model.steps.map(function (step) { return "<li>" + escapeHtml(step) + "</li>"; }).join("") +
      "</ol>";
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
    const card = document.querySelector('[data-recipe-id="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]');
    if (card) {
      card.classList.add("recipe-card--pulse");
      window.setTimeout(function () { card.classList.remove("recipe-card--pulse"); }, 1400);
    }
  }

  function setView(view) {
    state.view = view;
    renderTabs();
  }

  function setFilter(filter) {
    state.filter = filter;
    els.filterNav.querySelectorAll("[data-filter]").forEach(function (button) {
      const on = button.getAttribute("data-filter") === filter;
      button.classList.toggle("active", on);
      button.setAttribute("aria-pressed", String(on));
    });
    render();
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
      state.pantry = [];
      setFeedback("");
      render();
      return;
    }

    const filter = event.target.closest("[data-filter]");
    if (filter) {
      setFilter(filter.getAttribute("data-filter"));
      return;
    }

    const view = event.target.closest("[data-view]");
    if (view) {
      setView(view.getAttribute("data-view"));
      if (view.getAttribute("data-view") === "favorites") {
        document.getElementById("resultats").scrollIntoView({ behavior: "smooth", block: "start" });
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
      const pool = state.recipes.concat(state.creative && state.creativeIdeas.length ? state.creativeIdeas : []);
      if (!pool.length) {
        setFeedback("Aucune recette compatible à tirer au sort.");
        return;
      }
      const pick = pool[Math.floor(Math.random() * pool.length)];
      openRecipe(pick.id);
      return;
    }

    if (event.target.closest("#toResults")) {
      document.getElementById("resultats").scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function cacheElements() {
    els.form = document.getElementById("ingredientForm");
    els.input = document.getElementById("ingredientInput");
    els.feedback = document.getElementById("ingredientFeedback");
    els.quickList = document.getElementById("quickList");
    els.pantryList = document.getElementById("pantryList");
    els.clearPantry = document.getElementById("clearPantry");
    els.filterNav = document.getElementById("filterNav");
    els.onlyFeasible = document.getElementById("onlyFeasible");
    els.creativeMode = document.getElementById("creativeMode");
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
  }

  function bind() {
    els.form.addEventListener("submit", function (event) {
      event.preventDefault();
      addFromInput(els.input.value);
      els.input.value = "";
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
    document.addEventListener("click", onClick);
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (!window.FrigoGenerator || !window.FRIGO_RECIPES) return;
    cacheElements();
    state.favorites = loadFavorites();
    bind();
    render();
  });
})();
