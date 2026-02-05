# 🧠 **Architecte Logiciel - Plan d'Architecture pour `useJob`**

## 1. 🏗️ **Architecture Globale : Clean Architecture / Feature-Based**

Pour répondre aux exigences de modularité, de maintenabilité et de scalabilité, nous adoptons une **architecture modulaire basée sur les fonctionnalités (Feature-Based Architecture)**, en respectant les principes de **Clean Architecture** :

### 🧱 Structure de l’application

```
src/
│
├── app/                         # Point d'entrée de l'application
│   └── main.tsx
│
├── features/                    # Modules fonctionnels (features)
│   ├── job-scraper/             # Scraping des offres
│   │   ├── index.ts             # Point d'entrée
│   │   ├── scraper.ts           # Logique de scraping
│   │   ├── platforms/           # Scrapers spécifiques par plateforme
│   │   │   ├── linkedin.ts
│   │   │   ├── indeed.ts
│   │   │   └── ...
│   │   └── types.ts             # Types pour les offres scrapées
│   │
│   ├── job-filter/              # Filtre des offres
│   │   ├── index.ts
│   │   ├── filter.service.ts    # Logique métier de filtrage
│   │   ├── filter.ui.tsx        # UI de sélection des filtres
│   │   └── types.ts             # Types pour les filtres
│   │
│   ├── llm-analyzer/            # Analyse via LLM
│   │   ├── index.ts
│   │   ├── llm.service.ts       # Service d’analyse LLM
│   │   └── types.ts             # Types pour les résultats LLM
│   │
│   ├── job-display/             # Affichage des offres
│   │   ├── index.ts
│   │   ├── display.ui.tsx       # Interface d'affichage
│   │   └── types.ts             # Types pour les offres filtrées
│   │
│   ├── document-generator/      # Génération de documents
│   │   ├── index.ts
│   │   ├── cheat-sheet.ts       # Génération de Cheat Sheet
│   │   ├── cv-generator.ts      # Génération de CV personnalisé
│   │   ├── cover-letter.ts      # Génération de lettre de motivation
│   │   └── types.ts             # Types pour les documents générés
│   │
│   ├── storage/                 # Sauvegarde des offres
│   │   ├── index.ts
│   │   ├── local-storage.ts     # Gestion locale (localStorage)
│   │   └── types.ts             # Types pour les offres sauvegardées
│   │
│   ├── recommendation/          # Recommandation d’offres
│   │   ├── index.ts
│   │   └── recommendation.service.ts
│   │
│   └── shared/                  # Partages entre features
│       ├── utils/
│       │   └── helpers.ts       # Fonctions utilitaires
│       ├── hooks/
│       │   └── useJob.ts        # Hook principal pour l'application
│       └── types/
│           └── job.types.ts     # Types globaux
│
├── assets/                      # Ressources statiques (images, logos)
├── styles/                      # Styles globaux
└── tests/                       # Tests unitaires et E2E
```

---

## 2. 🔄 **Flux de données : Scraping → LLM → UI**

### 🧩 Flux principal

```
[Scraper] → [Filtre] → [LLM] → [Affichage UI] → [Génération Document]
     ↓         ↓         ↓         ↓              ↓
Offres    Filtres   Pertinence  10 offres     PDF/Markdown
brutes    React.js   (score)     triées         (Cheat Sheet, CV, Lettre)
```

### 🧠 Détail du flux

1. **Scraper :**  
   - Scrapers par plateforme → stockage local.
   - Types : `JobOffer`

2. **Filtre :**  
   - Filtre par compétence (React.js), localisation, etc.
   - Sortie : `JobOffer[]` filtrés.

3. **LLM :**  
   - Analyse les offres pour extraire les mots-clés.
   - Classe les offres par score de pertinence.
   - Sortie : `JobOfferWithScore[]`

4. **Affichage UI :**  
   - Affiche les 10 offres les plus pertinentes.
   - Utilise `useJob` pour gérer l’état global.

5. **Génération Document :**  
   - Utilise les offres filtrées pour générer :
     - `CheatSheet`
     - `CV`
     - `Lettre de motivation`

---

## 3. 🧾 **Interfaces TypeScript Clés**

### 🔧 Types Principaux

```ts
// src/features/shared/types/job.types.ts

export interface JobOffer {
  id: string;
  title: string;
  company: string;
  location: string;
  description: string;
  url: string;
  source: 'linkedin' | 'indeed' | 'other';
  skills: string[];
  postedAt: Date;
}

export interface JobOfferWithScore extends JobOffer {
  relevanceScore: number;
}

export interface FilterOptions {
  skills: string[];
  location?: string;
  remoteOnly?: boolean;
}

export interface GeneratedDocument {
  type: 'cheat-sheet' | 'cv' | 'cover-letter';
  content: string;
  format: 'pdf' | 'markdown';
}
```

---

## 4. 🧠 **Gestion d’État & Récupération de Données**

### 🧩 Gestion d’état : **Context API + Zustand (optionnel)**

Pour une architecture simple, nous utilisons **React Context API** pour gérer l’état global (`useJobContext`) :

```ts
// src/features/shared/hooks/useJob.ts

export const useJob = () => {
  const context = useContext(JobContext);
  if (!context) throw new Error("useJob must be used within a JobProvider");
  return context;
};
```

### 📦 Récupération de données : **TanStack Query (React Query)**

Utilisé pour gérer le cache, les requêtes asynchrones et la synchronisation avec les scrapers/LLM.

```ts
// Exemple d'utilisation dans job-filter
const { data, isLoading, isError } = useQuery<JobOffer[]>(
  ['filteredJobs', filters],
  () => filterJobs(filters)
);
```

---

## 📦 **Résumé des Livrables**

| Étape | Livrable |
|------|----------|
| 🧱 Architecture | Arborescence de fichiers + schéma du flux |
| 🧪 Types TypeScript | Interfaces `JobOffer`, `JobOfferWithScore`, `FilterOptions`, `GeneratedDocument` |
| 🧠 Gestion d'état | Context API + `useJob` hook |
| 🔄 Flux de données | Scraping → Filtre → LLM → Affichage → Génération |
| 📈 Performance | TanStack Query + Optimisation UI |

---

## ✅ **Conclusion**

L’architecture proposée :

- Est **modulaire**, permettant une évolution aisée.
- Respecte **TypeScript** et **React.js** exclusivement.
- Sépare clairement les responsabilités (Scraper, LLM, UI, Génération).
- Intègre des **bonnes pratiques de performance** (TanStack Query, Context API).
- Est prête à être développée par l’équipe technique avec un **Tech Lead** en charge du découpage et des revues de code.

Souhaitez-vous un **schéma visuel du flux** ou un **exemple de hook `useJob`** ?