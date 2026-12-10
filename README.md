# Frigo Chef

Frigo Chef propose des recettes à partir des ingrédients déjà dans le frigo ou les placards. L’application classe les idées selon ce que vous pouvez cuisiner tout de suite et indique clairement les ingrédients manquants ou simplement optionnels.

Tout fonctionne dans le navigateur : pas de framework JavaScript, pas de backend, pas de compte.

## Stack

- HTML5
- CSS3 (`css/style.css` : palette ivoire / vert forêt / sauge, cartes, animations)
- [Bootstrap 5.3](https://getbootstrap.com/) (CSS et bundle JS via CDN) : grille, navbar, boutons, formulaires, switch, modal et toast
- [Bootstrap Icons](https://icons.getbootstrap.com/) via CDN
- [Google Fonts](https://fonts.google.com/) : Fraunces (titres) et Manrope (texte)
- JavaScript vanilla (ES6+)

## Fonctionnalités

- Ajout d’ingrédients au clavier (`Entrée`) ou avec le bouton `+`, y compris plusieurs ingrédients séparés par des virgules
- Suggestions cliquables (œufs, tomates, pâtes, riz, poulet, etc.)
- Normalisation : minuscules, accents, espaces, singulier/pluriel simple, synonymes (`pâtes` / spaghetti, `pommes de terre` / patates) et familles (un parmesan compte comme du fromage, la crème peut remplacer le lait)
- Score de correspondance et badges : `100 % prêt`, `Il manque 1 ingrédient`, etc.
- Grille responsive de cartes illustrées, avec le détail des étapes dans une modale Bootstrap
- Recherche instantanée (titre, description, tags et ingrédients) avec état de chargement et état vide
- Filtres : tous, express (moins de 15 minutes), végétarien, plat principal, petit-déjeuner / snack
- Interrupteur « Sans courses » et « Mode créatif »
- Mode combinaison / créatif : omelette, poêlée, bowl, gratin express ou salade composée
- Recette aléatoire parmi les résultats affichés
- Frigo et favoris enregistrés dans `localStorage` (`frigochef.pantry.v1`, `frigochef.favorites.v1`), sans compte
- Navigation collante avec état actif, menu mobile, animations discrètes et respect de `prefers-reduced-motion`
- Photos distantes Unsplash avec repli emoji si l’image ne charge pas

## Structure

```text
index.html
css/style.css
js/recipes.js      base locale de recettes
js/generator.js    normalisation, score, filtres, idées créatives
js/app.js          écran, événements, modale, favoris
README.md
```

## Lancer le projet

Une connexion internet est nécessaire pour Bootstrap, les polices et les photos (un repli emoji s’affiche si une image ne charge pas).

Ouvrez `index.html` dans un navigateur, ou servez le dossier :

```bash
python -m http.server 8080
```

Puis allez sur `http://localhost:8080`.

Aucun `npm install` n’est requis.
