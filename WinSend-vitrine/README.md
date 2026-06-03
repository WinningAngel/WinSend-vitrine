# EuroZébu — Vitrine (mise en ligne)

Ce dossier est le **site vitrine** de ton service de transfert, prêt à être mis en ligne.

> ⚠️ **Important — c'est la version démonstration.** Le site est joli et entièrement
> navigable, mais les données vivent en mémoire : les comptes et transferts ne sont
> **pas encore sauvegardés**, et aucun vrai e-mail n'est envoyé. C'est normal : cette
> étape sert à avoir quelque chose en ligne et à montrer le rendu. Le **vrai
> fonctionnement** (base de données + e-mails + confirmation PayPal) viendra à l'étape 2.

---

## 1. Ce que tu dois modifier (1 seul fichier)

Ouvre le fichier **`src/config.js`** et change uniquement ces 3 lignes :

- `SITE_NAME` → le nom de ton service (ex. `"EuroZébu"`)
- `PAYPAL_LINK` → ton vrai lien PayPal.Me (ex. `"https://paypal.me/tonnom"`)
- `DEFAULT_RATE` → le taux affiché par défaut (1 € = X FCFA)

Sauvegarde. C'est la seule modification nécessaire pour la vitrine.

---

## 2. Mettre en ligne — méthode simple (sans rien installer)

Tu vas utiliser **GitHub** (pour stocker le code) + **Netlify** (pour publier le site).
Les deux sont gratuits, et Netlify autorise l'usage commercial sur son offre gratuite.

### A. Mettre le code sur GitHub
1. Crée un compte sur https://github.com (gratuit).
2. Clique sur **New repository**, donne un nom (ex. `eurozebu-vitrine`), laisse en
   **Public** ou **Private**, puis **Create repository**.
3. Sur la page du dépôt vide, clique sur **« uploading an existing file »**.
4. **Glisse-dépose tout le contenu de ce dossier** (les fichiers ET le dossier `src/`)
   dans la zone d'upload, puis clique **Commit changes**.

### B. Publier avec Netlify
1. Crée un compte sur https://netlify.com (connecte-toi avec ton compte GitHub).
2. Clique **Add new site → Import an existing project → GitHub**.
3. Choisis le dépôt `eurozebu-vitrine`.
4. Netlify détecte tout seul la configuration (grâce au fichier `netlify.toml`).
   Si on te le demande, vérifie :
   - **Build command** : `npm run build`
   - **Publish directory** : `dist`
5. Clique **Deploy**. Au bout d'une minute, ton site est en ligne à une adresse du
   type `https://ton-site.netlify.app`.

### C. (Optionnel) Ton propre nom de domaine
Dans Netlify : **Domain settings → Add a domain**. Tu peux acheter un domaine
(≈ 10–15 €/an) et le brancher en quelques clics.

---

## 3. Modifier le site plus tard

À chaque fois que tu changes un fichier sur GitHub (ex. `src/config.js`), Netlify
reconstruit et republie le site automatiquement. Rien d'autre à faire.

---

## 4. (Optionnel) Tester sur ton ordinateur avant publication

Nécessite **Node.js** installé (https://nodejs.org). Dans un terminal, dans ce dossier :

```bash
npm install
npm run dev
```

Puis ouvre l'adresse affichée (souvent http://localhost:5173).

---

## 5. Tester les 3 rôles

Sur la page d'accueil → bouton **« Se connecter »** → tu peux entrer dans :
- **Espace expéditeur** (le client qui envoie)
- **Espace Admin** (toi / ton partenaire : taux, lien PayPal, tous les transferts)
- **Espace Agent** (Cameroun : seulement les transferts à traiter)

Le 🔔 en haut à droite montre les e-mails qui *seraient* envoyés (simulation).

---

## Et après ? (Étape 2)

Pour que le site devienne réel — comptes sauvegardés, vrais e-mails, et confirmation
automatique des paiements PayPal — il faudra ajouter une base de données (Supabase),
un service d'e-mail, et un webhook PayPal. C'est l'étape suivante.
