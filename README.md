# SkillSwap AdaptAssist

Plateforme collaborative d'échange de compétences (**MERN Stack**) intégrant un **assistant numérique pervasif et sensible au contexte** adaptatif au niveau d'expertise de l'utilisateur (**Novice**, **Standard**, **Expert**).

> **Projet Master 1 Informatique Pervasive (2026–2027)** — FST Tunis (DSI)  
> **Binôme :** Ismail Hssouna & Khalil Labidi

## Fonctionnalités de l'assistant numérique

1. **Calibrage initial sur 3 axes (Cube de l'utilisateur)** (`OnboardingModal.jsx`) : initialise le profil (`Novice`, `Standard`, `Expert`) et le score d'expertise (`15`–`90`).
2. **Moteur chromatique dynamique (`R1`)** (`colorPaletteEngine.js`) : **16 palettes** (`Saison × Météo`) modulées en continu par la température (`-5 °C` à `42 °C`) via 10 variables CSS (`--ihm-*`) avec bornage de contraste HSL.
3. **Densité, guidage et raccourcis adaptatifs (`R2`)** (`HomePage.jsx`, `PostCreation.jsx`, `CommandPaletteModal.jsx`) :
   - **Novice** : jauge de complétude du profil, modèles de posts prêts à remplir, libellés détaillés.
   - **Standard** : rappels concis et interface équilibrée.
   - **Expert** : vue dense, filtre `Tous / Mes posts`, palette de commandes `Ctrl+K`, publication rapide `Ctrl+Entrée`.
4. **Aide proactive après 5 s d'inactivité (`R3`) & texte dynamique (`hasPosted`)** (`IdleSuggestionPopup.jsx`) : détecte 5 s d'inactivité et adapte automatiquement le libellé entre *« Créer mon 1er post »* et *« Créer un post »* selon l'historique réel de l'utilisateur.
5. **Recherche intelligente sensible au profil (`NavbarSearch.jsx`, `SearchPage.jsx`, `searchProfileHelper.js`)** :
   - Raccourci clavier `/` pour focaliser la recherche.
   - Sélection d'**une seule compétence** du profil (`getPrimarySkill`, `filter=skill`) et recherche de proximité (`filter=location`), avec badge `Compétence en commun`.
   - **Aide 5 s spécifique à la recherche** lorsque la barre est focalisée ou sur `/search`.
6. **Apprentissage & initiative mixte (`R4`)** (`AdaptiveBanners.jsx`) : propose le passage en Mode Expert lorsque `score >= 75`, `raccourcis >= 8` et `sessions >= 3`, avec choix explicite (*Activer / Rester / Ne plus proposer*).
7. **Contrôle, réversibilité et simulateur flottant (`Labo IHM`)** (`AdaptiveLabDrawer.jsx`, `UndoToast.jsx`) :
   - Chaîne observable en direct sur 4 colonnes (`Contexte PUE → Interprétation → Règles ECA → Effet visible IHM`).
   - 6 configurations prêtes (`Config 1`–`Config 6`) + mode `Live UI (Timer 5 s réel)`.
   - Verrou souverain (`verrou_mode`) et annulation en 1 clic (`UndoToast` 15 s).

## Stack technique

- **Frontend :** React 18, Vite 6, Tailwind CSS, DaisyUI, TanStack React Query, React Router
- **Backend :** Node.js, Express
- **Base de données :** MongoDB (`user.adaptiveProfile`, `DecisionLog`, `EvaluationEntry`, recherche `skill`/`location`)

## Installation et lancement en local

```bash
# 1. Configurer les variables d'environnement
cp .env.example .env

# 2. Installer les dépendances backend & frontend
npm install
npm --prefix frontend install

# 3. Compiler le frontend
npm --prefix frontend run build

# 4. Démarrer MongoDB local (port 27017) puis le serveur Express (port 5000)
node backend/server.js
```

Sous Windows, le script `start-skillswap.ps1` lance automatiquement MongoDB et le serveur SkillSwap sur `http://localhost:5000`.
