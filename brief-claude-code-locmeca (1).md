# Brief de passation — LOCMECA Services vers Claude Code

## Objectif
Transformer le prototype MVP (actuellement un artefact React qui ne vit que
dans une conversation Claude.ai) en une **vraie application web déployée**,
accessible par un lien public, utilisable par de vrais clients depuis leur
téléphone, avec de vraies notifications SMS.

## Ce qui existe déjà (prototype fonctionnel à reprendre)
Fichier joint : `locmeca-services.jsx`

Parcours client en 4 étapes + confirmation :
1. Identification (nom, prénom, type et numéro de pièce d'identité, téléphone)
2. Scan/photo de la pièce d'identité (upload image, compressée en base64)
3. Détails de la demande (village + type de zone : champ / camp / bordure de route)
4. Formule (location simple / location + main d'œuvre)
5. Confirmation avec récapitulatif

Tableau de bord :
- Compteurs globaux et par type de zone
- Graphique de répartition par type
- Classement des villages les plus demandés
- Tableau des demandes récentes
- Journal des notifications (SMS simulé)

Paramètres :
- Un panneau "Paramètres" permet d'enregistrer le numéro de téléphone du gérant

Toutes ces fonctionnalités marchent dans le prototype, mais reposent sur
`window.storage`, une API de stockage **propre aux artefacts Claude.ai** —
elle ne fonctionnera pas une fois le code sorti de cet environnement.

## Ce qui doit être reconstruit pour la mise en production

### 1. Remplacer `window.storage` par une vraie base de données
Recommandation : **Supabase** (gratuit pour démarrer, Postgres + stockage de
fichiers + API prête à l'emploi) — alternative possible : Firebase.

Tables à créer :
- `demandes` (nom, prenom, type_piece, numero_piece, telephone, village,
  type_terrain, type_service, photo_piece_url, date_creation)
- `notifications` (destinataire, message, canal, date_envoi, statut)
- `config_gerant` (telephone, email)

### 2. Stocker les photos de pièce d'identité correctement
Actuellement en base64 dans le JSON (fonctionne pour un prototype, pas pour
la production). À remplacer par un bucket de stockage (Supabase Storage ou
équivalent), avec seulement l'URL de l'image enregistrée en base.

⚠️ Point sensible : ces photos sont des pièces d'identité. Prévoir un accès
restreint (bucket privé, URL signée temporaire, pas d'accès public direct).

### 3. Envoi réel de SMS
Utiliser un fournisseur SMS (Twilio, ou un fournisseur local selon le pays
d'opération). L'envoi doit se faire **côté serveur** (route API / fonction
serverless), jamais depuis le code client, car cela nécessite une clé secrète.

Déclencheur : à chaque nouvelle ligne insérée dans `demandes`, une fonction
serveur envoie un SMS au numéro enregistré dans `config_gerant`.

### 4. Authentification de l'espace gérant (recommandé)
Le formulaire de demande doit rester public (les clients n'ont pas besoin de
compte). Le tableau de bord et les paramètres, eux, devraient être protégés
par un mot de passe ou une connexion, pour que seul le gérant y accède.

### 5. Déploiement
- Hébergement recommandé : Vercel ou Netlify (gratuit pour un début de trafic)
- Nom de domaine à acheter séparément si souhaité (ex. locmeca.cm, locmeca.com...)

## Stack technique suggérée
- Next.js (React) ou Vite + React — reprendre la structure et le design du
  fichier `locmeca-services.jsx` tel quel pour l'interface
- Supabase pour la base de données, le stockage des photos et l'authentification
- Une fonction serveur (API route) pour l'envoi de SMS via Twilio

## Ce qu'il faut dire à Claude Code pour démarrer
Exemple de premier message à donner à Claude Code une fois le projet ouvert :

> Voici le prototype React d'une application de location de débroussailleuses
> (fichier `locmeca-services.jsx` ci-joint). Aide-moi à le transformer en
> projet Next.js déployable, en remplaçant le stockage `window.storage` par
> une base de données Supabase (tables : demandes, notifications,
> config_gerant), en stockant les photos de pièce d'identité dans Supabase
> Storage, et en ajoutant l'envoi réel de SMS via Twilio déclenché à chaque
> nouvelle demande. Garde exactement le même design et le même parcours
> utilisateur que le prototype.

## Design à conserver
Palette et typographie du prototype (à répliquer telle quelle) :
- Fond sable `#EDE8DA`, vert profond `#2F3D22`, orange sécurité `#E2570C`
- Titres en Barlow Condensed (majuscules, gras), texte courant en Barlow
- Chiffres clés en JetBrains Mono (effet compteur/jauge de machine)
- Logo : disque de coupe à 3 lames stylisé
