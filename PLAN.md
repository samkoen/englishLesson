# Plan : application d'apprentissage de l'anglais pour hébréophones

Application web permettant à un élève dont la langue principale est l'hébreu d'apprendre l'anglais depuis zéro : reconnaître et prononcer les lettres, lire des mots courts, puis apprendre le vocabulaire, comprendre des phrases simples et la grammaire.

Premier élève : Binyamin, 14 ans, hébréophone, parle et lit un peu le français. D'autres élèves peuvent s'inscrire, chacun avance à son rythme.

## 1. Décisions prises

| Sujet | Décision |
|---|---|
| Langue de l'interface | Hébreu (droite à gauche) |
| Compte parent / professeur | Pas dans la première version |
| Enregistrements vocaux | Jamais conservés : utilisés sur le moment dans le navigateur, puis supprimés |
| Langage | TypeScript pour le front et le back |

## 2. Choix techniques

| Couche | Choix | Pourquoi |
|---|---|---|
| Front | React + Vite + TypeScript | Composants réutilisables par type d'exercice, fonctionne sur téléphone et PC |
| Back | Node.js + NestJS | Structure imposée en modules, classes et services (OOP) |
| Base de données | PostgreSQL + Prisma | Données relationnelles (élèves, leçons, notes) |
| Auth | Nom d'utilisateur + mot de passe, JWT | Simple pour un enfant, pas besoin d'email |
| Audio (écoute) | Synthèse vocale du navigateur (`SpeechSynthesis`) | Gratuit, rien à enregistrer à l'avance |
| Audio (parole) | `MediaRecorder` + reconnaissance vocale du navigateur (`SpeechRecognition`) | L'élève s'enregistre, se réécoute, et l'appli vérifie le mot prononcé |

### Limite connue de l'audio

La reconnaissance vocale du navigateur ne fonctionne bien que sur Chrome et Edge, et indique seulement si le mot a été reconnu ou non. Une vraie note de prononciation son par son demandera plus tard un service payant (type Azure Pronunciation Assessment). Le code passe par une interface `SpeechChecker` pour pouvoir brancher ce service sans tout refaire.

### Enregistrements vocaux

L'enregistrement reste dans la mémoire du navigateur le temps de l'exercice (réécoute et comparaison avec le modèle). Il n'est jamais envoyé au serveur ni sauvegardé. Seule la note obtenue est enregistrée.

## 3. Principes pédagogiques

- **Interface en hébreu**, contenu anglais affiché de gauche à droite. Le sens de lecture est lui-même la première leçon.
- **Design pour un ado de 14 ans**, pas enfantin.
- **Difficultés propres aux hébréophones traitées explicitement** :
  - voyelles écrites dans le mot ;
  - majuscules et minuscules ;
  - sons absents de l'hébreu (*th*, *w*, *r* anglais) ;
  - verbe *to be* au présent et articles *a / an*.
- **Contenu séparé du code** : les leçons sont des données (fichiers JSON chargés en base). On en ajoute sans toucher au programme.
- **Leçons courtes** : 5 à 10 minutes, une dizaine d'exercices.

## 4. Parcours d'apprentissage

| Étape | Contenu | Exercices |
|---|---|---|
| 1. Lettres | 26 lettres, majuscule et minuscule, nom et son de chaque lettre | Écouter et choisir la lettre, associer majuscule et minuscule, dire le son |
| 2. Lecture | Mots courts (*cat, sit, dog*), puis *sh, ch, th*, puis le *e* final (*cake*) | Lire à voix haute, écouter et choisir le mot, assembler les lettres |
| 3. Vocabulaire | Mots par thèmes (famille, école, nourriture…) avec image et traduction en hébreu | Cartes mémoire, mot ↔ image, mot ↔ traduction, dictée |
| 4. Phrases | Phrases simples, compréhension orale et écrite | Remettre les mots en ordre, écouter et répondre, lire à voix haute |
| 5. Grammaire | *to be*, pronoms, pluriel, articles, présent simple | Compléter la phrase, choisir la bonne forme |

À l'étape 2, l'élève lit sans avoir besoin de comprendre : le but est le déchiffrage. Les étapes 3, 4 et 5 avancent en parallèle une fois l'étape 2 acquise.

### Types d'exercices

| Type | Compétence | Description |
|---|---|---|
| `listen-and-choose` | Écoute | Écouter un son, une lettre ou un mot et choisir la bonne réponse |
| `match-pairs` | Lecture | Associer deux colonnes (majuscule/minuscule, mot/image, mot/traduction) |
| `build-word` | Écriture | Assembler les lettres d'un mot entendu |
| `read-aloud` | Parole | Lire à voix haute, vérification par reconnaissance vocale |
| `flashcard` | Vocabulaire | Carte recto/verso avec auto-évaluation |
| `dictation` | Écriture | Écrire le mot entendu |
| `order-words` | Phrases | Remettre les mots d'une phrase en ordre |
| `fill-blank` | Grammaire | Compléter une phrase |

## 5. Notation et progression

- Chaque exercice donne une **note sur 100**.
- Chaque leçon donne **0 à 3 étoiles** : 1 étoile à 60 %, 2 à 80 %, 3 à 95 %.
- Une leçon se débloque quand la précédente atteint **80 %**.
- **Répétition espacée** : chaque lettre ou mot a un niveau de maîtrise par élève. Les éléments ratés reviennent plus souvent, les éléments acquis de moins en moins.
- **Tableau de bord de l'élève** : progression par étape, série de jours consécutifs, points faibles.
- Chaque élève a son compte et son propre rythme.

## 6. Architecture

```
englishLesson/
├── backend/src/
│   ├── auth/         inscription, connexion, JWT
│   ├── users/        profils élèves
│   ├── curriculum/   étapes, leçons, exercices
│   ├── attempts/     réponses et correction
│   ├── scoring/      calcul des notes et des étoiles
│   └── progress/     déblocage, répétition espacée, tableau de bord
├── frontend/src/
│   ├── pages/        connexion, carte du parcours, leçon, tableau de bord
│   ├── exercises/    un composant par type d'exercice
│   ├── audio/        SpeechPlayer, VoiceRecorder, SpeechChecker
│   ├── api/          appels au back
│   └── i18n/         textes en hébreu
├── shared/           types communs front et back
└── content/          leçons en JSON
```

### Modèle de données

| Entité | Rôle | Champs principaux |
|---|---|---|
| `User` | Élève | `id`, `username`, `passwordHash`, `displayName`, `createdAt` |
| `Stage` | Étape du parcours | `id`, `order`, `titleHe` |
| `Lesson` | Leçon dans une étape | `id`, `stageId`, `order`, `titleHe` |
| `Exercise` | Exercice dans une leçon | `id`, `lessonId`, `order`, `type`, `payload` (JSON) |
| `Attempt` | Réponse d'un élève | `id`, `userId`, `exerciseId`, `answer`, `score`, `createdAt` |
| `LessonProgress` | Résultat par leçon et par élève | `userId`, `lessonId`, `bestScore`, `stars`, `completedAt` |
| `ItemMastery` | Maîtrise d'une lettre ou d'un mot | `userId`, `itemKey`, `level`, `nextReviewAt` |

### API principale

| Méthode | Route | Rôle |
|---|---|---|
| `POST` | `/auth/register` | Créer un compte |
| `POST` | `/auth/login` | Se connecter |
| `GET` | `/curriculum` | Étapes et leçons avec l'état de déblocage de l'élève |
| `GET` | `/lessons/:id` | Exercices d'une leçon |
| `POST` | `/attempts` | Envoyer une réponse, recevoir la note |
| `POST` | `/lessons/:id/complete` | Clôturer une leçon, calculer les étoiles |
| `GET` | `/progress` | Tableau de bord de l'élève |
| `GET` | `/review` | Éléments à réviser aujourd'hui |

### Règles de code

- Noms de variables, fonctions, classes et fichiers en anglais.
- Fonctions courtes, une seule responsabilité par classe.
- Séparation contrôleur / service / accès aux données dans chaque module du back.
- Chaque type d'exercice implémente une interface commune : composant `Exercise` côté front, classe `AnswerChecker` côté back. Ajouter un type d'exercice ne modifie pas le code existant.
- La correction se fait toujours côté serveur (les bonnes réponses ne sont pas envoyées au navigateur), sauf pour la parole, vérifiée dans le navigateur.
- Tests unitaires sur la notation, le déblocage et la répétition espacée.

## 7. Ordre de développement

| Phase | Contenu | Résultat |
|---|---|---|
| 1. Socle | Projets front et back, base de données, inscription et connexion, interface en hébreu | Un élève peut créer un compte et se connecter |
| 2. Lettres | Étape 1 complète avec écoute, notation et progression | Binyamin peut commencer à apprendre |
| 3. Parole | Enregistrement, réécoute, vérification de la prononciation | Exercices `read-aloud` disponibles |
| 4. Lecture | Étape 2 : mots courts et combinaisons de lettres | Déchiffrage de mots simples |
| 5. Vocabulaire | Étape 3, répétition espacée, tableau de bord | Apprentissage du sens des mots |
| 6. Phrases et grammaire | Étapes 4 et 5 | Parcours complet |
| 7. Mise en ligne | Hébergement du front, du back et de la base | Application accessible sur internet |

## 8. Prévu pour plus tard

- Compte parent ou professeur pour suivre les notes des élèves.
- Note de prononciation détaillée par un service spécialisé.
- Voix enregistrées par un locuteur natif à la place de la synthèse vocale.
