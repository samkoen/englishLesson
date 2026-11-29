# English Lesson

Application web pour apprendre l'anglais depuis zéro, avec une interface en hébreu. Le plan complet se trouve dans [PLAN.md](PLAN.md).

## Contenu du dépôt

```
backend/    API NestJS + Prisma (PostgreSQL)
frontend/   React + Vite
shared/     types TypeScript communs au front et au back
content/    leçons en JSON (5 étapes, 27 leçons)
```

## Installation locale

Prérequis : Node.js 20 ou plus récent, et PostgreSQL.

1. Créer la base (une seule fois) :

   ```powershell
   & "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -U postgres english_lesson
   ```

2. Configurer le back : copier `backend/.env.example` vers `backend/.env`, puis renseigner le mot de passe PostgreSQL dans `DATABASE_URL` et une longue chaîne aléatoire dans `JWT_SECRET`.

3. Installer, créer les tables et charger les leçons :

   ```powershell
   cd backend; npm install; npx prisma migrate deploy; npm run db:seed
   ```

4. Lancer le back (port 3000) :

   ```powershell
   cd backend; npm run dev
   ```

5. Dans un autre terminal, lancer le front (port 5173) :

   ```powershell
   cd frontend; npm install; npm run dev
   ```

6. Ouvrir http://localhost:5173 dans **Chrome ou Edge**. La vérification de la parole ne fonctionne bien que dans ces deux navigateurs.

## Commandes utiles

| Où | Commande | Rôle |
|---|---|---|
| backend | `npm test` | Tests unitaires : notation, déblocage, répétition espacée, série de jours, correcteurs |
| backend | `npm run content:check` | Vérifie les fichiers de `content/` sans toucher à la base |
| backend | `npm run db:seed` | Charge ou met à jour les leçons en base (peut être relancé) |
| backend | `npm run db:migrate` | Crée une migration après une modification de `prisma/schema.prisma` |
| frontend | `npm run build` | Vérifie les types et construit le front |

## Ajouter des leçons

Les leçons sont des données : il suffit de modifier ou d'ajouter un fichier dans `content/`, puis de lancer `npm run content:check` et `npm run db:seed`. Chaque exercice a un `type` (`listen-and-choose`, `match-pairs`, `build-word`, `read-aloud`, `flashcard`, `dictation`, `order-words`, `fill-blank`) et un `payload` décrit dans `shared/index.d.ts`. Le champ `itemKey` (`letter:b`, `word:cat`) relie l'exercice à la répétition espacée.

Les identifiants des leçons (`letters-1`…) servent à conserver les progrès des élèves : il ne faut pas les renommer une fois en service.

## Ajouter un type d'exercice

1. Back : une classe qui implémente `AnswerChecker` dans `backend/src/exercises/checkers/`, ajoutée à `exercise-checkers.ts`.
2. Front : un composant qui reçoit `ExerciseProps` dans `frontend/src/exercises/`, ajouté à `registry.ts`.
3. Types : le payload public et la forme de la réponse dans `shared/index.d.ts`.

## Points à connaître

- La correction se fait sur le serveur. Les bonnes réponses ne sont jamais envoyées au navigateur, sauf pour la parole, vérifiée dans le navigateur.
- Le texte prononcé par la synthèse vocale est connu du navigateur, puisque c'est lui qui le lit.
- Les enregistrements vocaux restent en mémoire dans le navigateur et sont supprimés en quittant l'exercice. Seule la note est envoyée.
- Sans reconnaissance vocale (Firefox, Safari), l'élève compare lui-même son enregistrement au modèle et s'auto-évalue.
- Les images des mots sont des émojis. Elles peuvent être remplacées plus tard par de vraies images.
- La mise en ligne (phase 7 du plan) reste à faire. Côté front, `VITE_API_URL` indique l'adresse de l'API ; côté back, `FRONTEND_ORIGIN` autorise le domaine du front.
