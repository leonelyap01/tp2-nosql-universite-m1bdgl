# TP2 — Gestion d'une Université : SQL → MongoDB + Interface Web

## Architecture

```
MongoDB ←→ Express API (Node.js) ←→ React (Vite)
```

## Structure du projet

```
TP2/
├── TP2_partie1_SQL.sql        # Base relationnelle MySQL
├── TP2_partie2_MongoDB.js     # Conversion NoSQL MongoDB
├── universite-api/            # Backend Express
│   └── server.js              # API REST → MongoDB
└── universite-app/            # Frontend React
    └── src/App.jsx            # Dashboard interactif
```

---

## Partie 1 — SQL (Relationnel)

7 tables : `etudiants`, `cours`, `enseignants`, `inscriptions`, `enseigne`, `prerequis`, `specialites`

**Requêtes incluses :** étudiants par filière, cours par niveau, nombre d'étudiants par filière, moyenne des notes par cours.

---

## Partie 2 — MongoDB (NoSQL)

### Stratégie de conversion

| Règle | Application |
|-------|-------------|
| **Embedding** | Inscriptions intégrées dans `etudiants`, cours dans `enseignants` |
| **Dénormalisation** | `intitule_cours` copié dans chaque inscription |
| **Suppression de tables** | `inscriptions`, `enseigne`, `prerequis`, `specialites` → tableaux imbriqués |

**3 collections :** `etudiants` · `cours` · `enseignants`

---

## Partie 3 — Interface Web React

### Lancement

**Backend (terminal 1)**
```bash
cd universite-api
npm install express mongodb cors
node server.js
# → API sur http://localhost:3001
```

**Frontend (terminal 2)**
```bash
cd universite-app
npm install
npm run dev
# → Interface sur http://localhost:5173
```

### Fonctionnalités

| Onglet | Contenu |
|--------|---------|
| 🎓 Étudiants | Filtrage par filière, fiche détail avec notes au clic |
| 📚 Cours | Niveau, ECTS, enseignant, barre de remplissage |
| 👨‍🏫 Enseignants | Grade, spécialités, cours assignés |
| 📊 Statistiques | Étudiants par filière, moyennes par cours, répartition des statuts |

Les données sont chargées **en direct depuis MongoDB** via l'API Express (plus de données en dur).

---

## Données

- **8 étudiants** (Informatique, Mathématiques, Physique, Économie)
- **4 cours** : INF301, INF302, MAT201, INF401
- **3 enseignants** : ENS001, ENS002, ENS003

## Exercices réalisés

- [x] 5 étudiants supplémentaires · 3 cours · 2 enseignants
- [x] Recherche par filière et par niveau
- [x] Agrégation : comptage par filière, moyennes par cours
- [x] Interface React connectée à MongoDB via API REST

---

*TP réalisé dans le cadre du module NoSQL — M1 BDGL*
