# Technical Specifications: useJob (MVP)

## 1. Overview

**Vision :** Transformer une recherche d'emploi passive et chronophage en un flux de travail automatisé et ultra-qualitatif.
**Problème résolu :** Le "bruit" des plateformes d'emploi. Un profil Intermediate Developer React.js reçoit trop d'offres non pertinentes ou passe trop de temps à adapter ses documents pour les offres qui en valent la peine.
**Solution :** Un orchestrateur qui scrape, score la pertinence via LLM et pré-génère le kit de candidature.

---

## 2. User Stories (Priorisées)

1. **P0 (Critical) :** En tant qu'utilisateur, je veux uploader mon profil (CV/Bio) pour définir mes critères de filtrage.
    
2. **P0 (Critical) :** En tant qu'utilisateur, je veux lancer un crawl sur une URL de recherche (ex: LinkedIn) pour extraire les offres.
    
3. **P1 (High) :** En tant qu'utilisateur, je veux voir un score de matching (0-100) pour chaque offre afin de prioriser mon énergie.
    
4. **P1 (High) :** En tant qu'utilisateur, je veux générer une "Cheat Sheet" d'entretien basée sur l'offre et mon profil.
    
5. **P2 (Medium) :** En tant qu'utilisateur, je veux exporter un CV ajusté (Markdown/PDF) pour une offre spécifique.
    

---

## 3. Functional Specs

### 3.1. Engine de Scraping

- **Input :** URL de recherche ou mots-clés.
    
- **Action :** Extraction du titre, entreprise, description complète et salaire (si présent).
    
- **Outil recommandé :** **Crawlee + Playwright** (pour le bypass anti-bot)
    

### 3.2. LLM Intelligence (Local Reasoning Engine)

- **Model :** `deepseek-r1:14b` (via Ollama).
    
- **Logic :** Utilisation du **Chain-of-Thought (CoT)**. Le modèle utilise des balises `<think>` pour décomposer son analyse avant de produire le résultat.
    
- **Analyse Sémantique :** Capacité à déduire des compétences (ex: _React Server Components_ impliquent une maîtrise de _Next.js_) même si les mots-clés exacts manquent.
    
- **Output :** Génération d'un JSON structuré contenant le score, la justification technique et les points d'attention (Red Flags).

### 3.3. Dashboard React

- Vue "Inbox" des offres scrapées avec badges de score.
    
- Panel de lecture de l'offre vs Analyse LLM.
    
- Actions rapides : "Générer Documents", "Archiver", "Postulé".
    

---

## 4. Data Schema (Simplified)

TypeScript

```
// Base de données : PostgreSQL (via Prisma)

model UserProfile {
  id           String   @id @default(uuid())
  rawResume    String   // Texte brut du CV
  preferences  Json     // Mots-clés, TJM/Salaire min, stack souhaitée
}

model JobOffer {
  id           String   @id @default(uuid())
  sourceUrl    String   @unique
  title        String
  company      String
  description  String
  postedAt     DateTime
  status       OfferStatus @default(PENDING) // PENDING, REJECTED, MATCHED, APPLIED
  
  analysis     Analysis?
}

model Analysis {
  id           String   @id @default(uuid())
  jobOfferId   String   @unique
  score        Int      // 0-100
  summary      String   // Résumé court par le LLM
  cheatSheet   String   // Markdown
  fitReasoning String   // Pourquoi ça matche (ou pas)
  jobOffer     JobOffer @relation(fields: [jobOfferId], references: [id])
}

enum OfferStatus {
  PENDING
  REJECTED
  MATCHED
  APPLIED
}
```

---

## 5. Tech Stack & Constraints

- **Langage :** TypeScript (Fullstack).
    
- **Frontend :** React.js + Tailwind CSS + Shadcn/UI (vitesse de dev).
    
- **Backend :** Node.js avec **Hono** ou **Fastify** (plus performants que Express pour l'async).
    
- **Database :** **Supabase** (Postgres + Auth intégré) pour éviter de gérer l'infra DB au début.
    
- **LLM Engine :** **Ollama** (pour la simplicité d'API) ou **LM Studio** (pour le monitoring local).
    
	- **Model Recommendation :**
		- DeepSeek-R1-Distill-Qwen-14B (Excellent compromis performance/VRAM) pour la compréhension et l'analyse
	        
	    - Qwen3-coder:30b pour la génération de code
	        
	- **Orchestration :** SDK `ollama` pour Node.js (Full TypeScript).
    
- **Background Jobs :** **BullMQ** + Redis.
    
    > _Note de l'architecte : Le scraping et les appels LLM sont lents. Il est impératif de ne pas bloquer l'UI. L'utilisateur lance un scan, et les offres apparaissent au fil de l'eau via un polling ou WebSocket._
    

---

## 6. Next Steps (Phasage)

### Phase 1 : Scraper & Store (Week 1)

- Setup du boilerplate Hono + Prisma.
    
- Script Crawlee + module Playwright pour extraire 10 offres d'une URL fixe.
    
- Affichage brut dans une liste React.
    

### Phase 2 : LLM Pipeline (Week 2)

- **Setup Environnement :** Installation d'Ollama et téléchargement des modèles
	- `ollama pull deepseek-r1:14b`
	- `ollama pull qwen3-coder:30b
    
- **Interface d'Ingestion :** Création d'un service Node.js qui consomme la file d'attente BullMQ et envoie les prompts à l'instance locale.
    
- **Prompt Engineering "Quality-First" :** * Implémentation d'une technique de **Chain-of-Thought** (CoT) pour que le modèle explique son raisonnement avant de donner le score.
    
    - Extraction structurée des entités (Stack technique demandée vs Stack possédée) au format JSON.
        
- **Monitoring :** Ajout d'une barre de progression dans l'UI React (puisque le traitement local peut prendre quelques secondes par offre).

### Phase 3 : Document Generator (Week 3)

- Implémentation de la génération de "Cheat Sheet" en Markdown.
    
- Export PDF simple pour le CV/Lettre.

## 7. Infrastructure de File d'Attente Locale (Pipeline Asynchrone)

L'utilisation d'un LLM local impose une contrainte de **sérialisation** : contrairement à une API Cloud, ton GPU traite les requêtes de manière optimale lorsqu'elles sont envoyées une par une (pour éviter l'explosion de la VRAM).

### 7.1. Architecture du Workflow

Le système repose sur **BullMQ** (basé sur Redis) pour découpler la capture de données du traitement lourd.

1. **Producteur (API Hono) :** Reçoit la requête de l'utilisateur, crée un `ScrapingJob` et répond immédiatement `202 Accepted` avec un ID de session.
    
2. **Worker 1 (Playwright) :** * Consomme le `ScrapingJob`.
    
    - Extrait les offres une par une.
        
    - Pour chaque offre trouvée, crée un `LLMAnalysisJob` dans une seconde file d'attente.
        
3. **Worker 2 (LLM Local - Ollama) :**
    
    - Consomme le `LLMAnalysisJob` avec une **concurrence de 1** (indispensable pour le GPU).
        
    - Exécute le Scoring + Reasoning + Generation.
        
    - Met à jour la base de données.
        
4. **Notification (Server-Sent Events) :** Un flux SSE pousse l'état d'avancement au frontend React (ex: "Offre 3/12 analysée").
    

### 7.2. Configuration de BullMQ (TypeScript)

TypeScript

```
// Configuration du Worker LLM
const llmWorker = new Worker('llm-queue', async job => {
  const { jobDescription, userProfile } = job.data;
  
  // Appel à Ollama (Local)
  const analysis = await ollama.generate({
    model: 'deepseek-r1:14b',
    prompt: createRefinedPrompt(jobDescription, userProfile),
    format: 'json' // Pour un parsing facile
  });

  return updateOfferInDB(job.id, analysis);
}, { 
  connection: redisConfig,
  concurrency: 1 // Limite pour protéger la VRAM de la 5070Ti
});
```

### 7.3. Gestion de la VRAM & Priorisation

- **Isolation :** Le Worker LLM tourne dans un processus Node distinct. En cas de crash (Out of Memory), BullMQ relancera le job automatiquement.
    
- **Backpressure :** Si le scraper va plus vite que le LLM (ce qui sera le cas), Redis stocke les descriptions d'offres en attente sans saturer la mémoire vive du serveur.
    

---

## 8. Stratégie de Prompt "Quality-First" (Chain-of-Thought)

Puisque nous avons un budget temps de 15 min, nous n'utilisons pas de prompts simples. Nous demandons au modèle de décomposer sa pensée.

**Structure du Prompt système :**

1. **ANALYSE TECHNIQUE :** Liste les technos requises et compare avec le profil 'Intermediate Developer React.js'.
    
2. **ÉVALUATION DU MATCHING :** Attribue un score sur 5 critères (Stack, Seniorité, Secteur, Responsabilités, Localisation).
    
3. **REASONING :** Explique en une phrase pourquoi l'offre est (ou n'est pas) une opportunité prioritaire.
    
4. **GÉNÉRATION :** Produit la Cheat Sheet d'entretien.
    

---

## Prochaines étapes de développement (Immediate Action Plan)

1. **Docker Compose :** Créer un fichier pour lancer `PostgreSQL` et `Redis` localement.
    
2. **Ollama Setup :** `ollama pull mistral-nemo` et tester un premier prompt de scoring en CLI.
    
3. **MVP Scraper :** Implémenter un script Playwright qui extrait juste le titre et la description d'une page LinkedIn/Indeed et l'envoie dans Redis.