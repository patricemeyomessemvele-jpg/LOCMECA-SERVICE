# LOCMECA Services

Application web de location de débroussailleuses : parcours client public en
4 étapes + confirmation, tableau de bord et paramètres réservés au gérant.

Stack : Next.js (App Router) · Supabase (Postgres + Storage + Auth) · Twilio (SMS).

## 1. Créer le projet Supabase

1. Créer un projet sur [supabase.com](https://supabase.com).
2. Dans **SQL Editor**, exécuter le contenu de [`supabase/schema.sql`](supabase/schema.sql).
   Cela crée :
   - les tables `demandes`, `notifications`, `config_gerant` (RLS activé, aucun
     accès direct depuis le navigateur — tout passe par les routes API du
     serveur avec la clé `service_role`) ;
   - le bucket de stockage privé `pieces-identite` pour les photos de pièce
     d'identité (pas d'accès public, uniquement des URLs signées à courte
     durée de vie générées à la demande par `/api/photo/[id]`).
3. Dans **Authentication > Users**, créer manuellement le compte du gérant
   (email + mot de passe) — c'est le seul compte qui pourra se connecter à
   `/dashboard`. Le formulaire de demande, lui, reste public et ne nécessite
   aucun compte.
4. Récupérer dans **Project Settings > API** :
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key (secrète) → `SUPABASE_SERVICE_ROLE_KEY`

## 2. Configurer Twilio (envoi réel de SMS)

1. Créer un compte sur [twilio.com](https://www.twilio.com) et acheter un
   numéro capable d'envoyer des SMS dans le pays visé.
2. Récupérer `Account SID`, `Auth Token` et le numéro Twilio.
3. Renseigner `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER`.

Si ces variables ne sont pas configurées, l'application continue de
fonctionner normalement (les demandes sont enregistrées) mais le SMS est
simplement journalisé comme "non_configuré" dans le tableau de bord au lieu
d'être envoyé.

## 3. Variables d'environnement

Copier `.env.example` vers `.env.local` et remplir les valeurs ci-dessus :

```bash
cp .env.example .env.local
```

## 4. Lancer en local

```bash
npm install
npm run dev
```

- Formulaire client : [http://localhost:3000](http://localhost:3000)
- Connexion gérant : [http://localhost:3000/login](http://localhost:3000/login)
- Tableau de bord (protégé) : [http://localhost:3000/dashboard](http://localhost:3000/dashboard)

## 5. Déployer (Vercel recommandé)

1. Pousser le dépôt sur GitHub.
2. Sur [vercel.com/new](https://vercel.com/new), importer le dépôt.
3. Renseigner les mêmes variables d'environnement que `.env.local` dans les
   réglages du projet Vercel (Production + Preview).
4. Déployer. Un nom de domaine personnalisé (ex. `locmeca.cm`) peut être
   ajouté ensuite dans les réglages du projet Vercel.

Netlify fonctionne aussi (adapter la configuration des variables
d'environnement et des routes API selon la documentation Netlify pour Next.js).

## Architecture

```
app/
  page.js                    Formulaire client public (4 étapes + confirmation)
  login/page.js              Connexion du gérant (Supabase Auth)
  dashboard/                 Espace gérant, protégé par middleware.js
    layout.js
    page.js                  Fetch des demandes/notifications/config (service_role)
    DashboardView.js          Stats, graphique, classement villages, tableau, journal SMS
    parametres/               Numéro/email du gérant
  api/
    demandes/route.js        POST — upload photo (bucket privé) + insert + envoi SMS
    config/route.js          POST — met à jour config_gerant (auth requise)
    photo/[id]/route.js       GET — URL signée temporaire vers une photo (auth requise)
lib/
  supabase/client.js          Client navigateur (auth uniquement)
  supabase/server.js          Client serveur lié à la session (auth uniquement)
  supabase/admin.js           Client service_role (toutes les opérations sur les données)
  sms.js                      Envoi SMS Twilio côté serveur
middleware.js                 Protège /dashboard et /login
supabase/schema.sql            Tables + policies RLS + bucket de stockage
```

## Sécurité

- Les tables Supabase ont RLS activé sans aucune policy anon/authenticated :
  toute lecture/écriture passe obligatoirement par une route API serveur
  utilisant la clé `service_role`, jamais exposée au navigateur.
- Les photos de pièce d'identité sont stockées dans un bucket privé et ne
  sont jamais accessibles par une URL publique ; le tableau de bord y accède
  via des URLs signées expirant après 60 secondes.
- L'envoi de SMS se fait uniquement côté serveur (route API), les identifiants
  Twilio ne sont jamais exposés côté client.
- `/dashboard` (statistiques, historique, paramètres) est protégé par
  authentification Supabase ; `/` (formulaire de demande) reste public.
