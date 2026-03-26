Phase 0 : Infrastructure & Environnement

- [ ] Configurer Docker Compose pour lancer PostgreSQL et Redis localement.
- [ ] Initialiser le boilerplate Hono (Backend) et React (Frontend) en TypeScript.
- [ ] Configurer Prisma avec le schéma initial (UserProfile, JobOffer, Analysis).
- [ ] Installer et tester Ollama avec les modèles `deepseek-r1:14b` et `qwen3-coder:30b`.

Phase 1 : Ingestion & Scraping (Tranche Verticale 1)

- [ ] Créer l'interface d'upload du profil utilisateur (CV/Bio) et stockage en BDD.
- [ ] Implémenter le `ScrapingJob` avec BullMQ et Redis.
- [ ] Développer le Worker 1 (Playwright) pour extraire titre, entreprise et description depuis une URL LinkedIn.
- [ ] Valider le flux : une URL envoyée crée une entrée `JobOffer` avec le statut `PENDING`.

Phase 2 : Pipeline d'Intelligence LLM (Tranche Verticale 2)

- [ ] Configurer le `LLMAnalysisJob` dans BullMQ avec une `concurrency: 1` pour protéger la VRAM.
- [ ] Implémenter le Prompt "Quality-First" avec Chain-of-Thought (CoT) pour le scoring et l'analyse.
- [ ] Développer le Worker 2 (Ollama) pour consommer les offres, générer le score (0-100) et la justification technique.
- [ ] Parser la sortie JSON du LLM et mettre à jour la table `Analysis`.

Phase 3 : Dashboard & Feedback Temps Réel (Tranche Verticale 3)

- [ ] Créer la vue "Inbox" dans React avec les badges de score et le filtrage par pertinence.
- [ ] Mettre en place un flux SSE (Server-Sent Events) pour pousser l'avancement du traitement au frontend.
- [ ] Créer le panel de lecture détaillé affichant l'analyse LLM vs la description de l'offre.

Phase 4 : Candidature & Documents (Tranche Verticale 4)

- [ ] Implémenter la génération de la "Cheat Sheet" d'entretien en Markdown.
- [ ] (Optionnel P2) Ajouter l'export du CV ajusté en PDF/Markdown.