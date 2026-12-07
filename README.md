# Muses — Carnet visuel personnel

Application web privée (React + TypeScript + Tailwind CSS + Supabase) pour garder un carnet visuel de personnalités, organisé en deux univers : **Femmes** et **Hommes**.

## Fonctionnalités

- **Auth Google obligatoire** (Supabase Auth) — chaque utilisateur ne voit que ses propres fiches.
- **RLS activé** sur les tables et sur le bucket Storage.
- **Fiches** : nom, catégorie, nationalité (drapeau), date de naissance (âge calculé), connue pour, commentaire, humeur (`💍 wife` / `😍 like` / `😐 meh`), photo principale.
- **Photos additionnelles** par fiche ("Voir plus") + galerie maçonnerie.
- **Recherche instantanée** + filtres (catégorie, nationalité, humeur) + tri (récents, A→Z, top réactions).
- **Galerie** maçonnerie ultra compacte (gap 4px), pastille `+N`, lightbox plein écran avec flèches, swipe mobile et miniatures.
- **Éditeur mobile-friendly** avec bouton "Enregistrer" sticky en bas.
- **Thème sombre éditorial** : palette rosée/crème (Femmes) / bleu nuit (Hommes), bascule via bouton flottant.

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Supabase : PostgreSQL, Auth (Google OAuth), Storage (bucket privé)
- React Router

## 1) Prérequis

- Node.js 18+ (ou 20+ recommandé)
- Un projet Supabase

## 2) Configuration Supabase

### 2.1. Créer le projet
Crée un projet sur [supabase.com](https://supabase.com).

### 2.2. Activer Google Auth
Dans **Authentication > Providers > Google** :
- active Google,
- renseigne le Client ID / Secret Google (OAuth consent screen dans Google Cloud),
- ajoute les Redirect URLs autorisées :
  - `http://localhost:5173` (dev)
  - ton URL de prod (ex: `https://ton-domaine.com`)

### 2.3. Appliquer le schéma SQL
Dans **SQL Editor**, exécute le contenu de [`supabase/schema.sql`](./supabase/schema.sql).

Ce script crée :
- la table `muses`
- la table `muse_photos`
- les index
- les policies RLS (owner-only)
- le bucket privé `muse-photos`
- les policies Storage (owner-only, dossier `{user_id}/...`)

### 2.4. Récupérer les clés
Dans **Project Settings > API** :
- `Project URL` → `VITE_SUPABASE_URL`
- `anon public` key → `VITE_SUPABASE_ANON_KEY`

## 3) Lancer en local

```bash
# 1. Installer les dépendances
npm install

# 2. Créer le fichier d'environnement
cp .env.example .env
# puis édite .env avec tes valeurs Supabase

# 3. Démarrer
npm run dev
```

L'app sera disponible sur `http://localhost:5173`.

## 4) Variables d'environnement

Voir [`.env.example`](./.env.example) :

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

## 5) Structure du projet

```text
src/
  components/    UI (cartes, éditeur, lightbox, barre, toggle)
  contexts/      Auth (Supabase) + Side (femme/homme)
  hooks/         useMuses, useSignedUrls
  lib/           supabase client, types, utils, storage, countries
  pages/         Login, Carnet (home), Galerie
  App.tsx        routing + garde auth
  main.tsx       entrée
  index.css      styles globaux / thème
supabase/
  schema.sql     tables + RLS + bucket + policies storage
```

## 6) Notes de sécurité / confidentialité

- Le bucket `muse-photos` est **privé**. L'app génère des **signed URLs** côté client pour afficher les images.
- Les policies RLS garantissent qu'un utilisateur ne peut lire/modifier/supprimer que ses propres lignes.
- Les fichiers sont rangés sous `{user_id}/...` et les policies Storage limitent l'accès au dossier du propriétaire.

## 7) Déploiement

Build de production :

```bash
npm run build
npm run preview
```

Déploie le dossier `dist/` (Vercel, Netlify, Cloudflare Pages, etc.) et configure les mêmes variables d'environnement.
N'oublie pas d'ajouter l'URL de prod dans les **Redirect URLs** de Supabase Auth (Google).
