# Déco Bougies — intégration V4 / V1 technique

Projet Next.js 16.5.1 + Payload CMS 3.95.0, App Router et TypeScript. Les maquettes V4 validées ont été réunies en routes HTML initiales, avec leurs interactions, styles et monogramme. Les nouveaux écrans boutique/panier/checkout s'appuient sur les produits du CMS. Aucun tarif, stock, produit vendable de démonstration, numéro de téléphone de marque, domaine officiel ni client réel n'est livré.

Pour la connexion PostgreSQL Supabase et son inspection en lecture seule, voir [supabase/README.md](supabase/README.md).

## Lancer localement (parcours rapide)

Node.js 22.23.5+, 24.22.3+ ou 26.13.1+ (selon les versions maintenues prises en charge par Payload), npm. Le package-lock est fourni. Depuis le dossier extrait :

```bash
npm ci
npm run setup:local
npm run seed:local
npm run dev
```

`seed:local` ajoute uniquement le catalogue fictif isolé et importe les pages V4 approuvées dans la collection `Pages V4`. L'import est idempotent et ne remplace pas une page déjà éditée. Après application des migrations à un environnement vierge, lancez `npm run import:pages` une fois avec la configuration de cet environnement pour charger ces pages.

Le setup crée un fichier .env avec secret aléatoire, une base SQLite dédiée (`deco-demo.db`), indexation désactivée et soumissions activées pour le test. Si un .env existe déjà, il n'est jamais écrasé. Le seed ajoute quatre références de démonstration avec prix fictifs et visuels de référence. Il refuse de fonctionner sur PostgreSQL, hors développement local ou si le site est indexable. Il est idempotent par SKU.

**Utilisez exclusivement http://localhost:3000** ; l'origine est vérifiée au checkout. Ne pas exposer le test sur Internet. Aucun compte admin présaisi : ouvrez http://localhost:3000/admin et créez votre premier administrateur.

### Tester toutes les pages et le commerce

- http://localhost:3000 : accueil V4 ; menus et parcours.
- http://localhost:3000/plan-du-site : index des pages intégrées.
- http://localhost:3000/journal : journal géré dans Payload. Il indique clairement lorsqu’aucun article n’a été approuvé et publié.
- http://localhost:3000/boutique : quatre références de test immédiatement disponibles; les catégories et collections actives administrées dans Payload filtrent les produits associés.
- http://localhost:3000/panier : modification/suppression des quantités.
- http://localhost:3000/checkout : saisir uniquement des informations fictives ; consentir puis soumettre. La confirmation affiche une référence de commande.
- http://localhost:3000/admin : Commerce → Commandes. Ouvrir la commande, consulter la référence, les lignes et le sous-total. Le bouton WhatsApp prépare un message sans l'envoyer ; **ne pas contacter un numéro réel pendant la recette**. Modifier le statut (Nouvelle → Contactée → Confirmée → En préparation → Expédiée → Livrée) et enregistrer chaque étape. Les lignes et prix d'origine restent figés.
- Dans `/admin` → Administration → Utilisateurs, le premier compte est administrateur. Les comptes admin peuvent attribuer les rôles `catalogue` (produits/médias/taxonomie) ou `commerce` (commandes/leads); ces rôles limitent l'accès aux données client et au catalogue.
- http://localhost:3000/demander-un-devis : tester une demande professionnelle fictive ; dans /admin → Commerce → Demandes B2B / contact, retrouver le lead distinct.
- http://localhost:3000/une-page-inexistante : vérifier la page 404 V4.
- http://localhost:3000/robots.txt et /sitemap.xml : observer les règles de staging. Le sitemap ne contient aucune URL indexable tant que SITE_INDEXABLE=false.

### Partir d'un catalogue vide

À la place de setup:local et seed:local, copier .env.example vers .env, générer un secret avec `openssl rand -hex 32`, le renseigner puis lancer npm run dev. Les soumissions sont désactivées par défaut dans ce modèle. Les produits, utilisateurs et commandes sont créés depuis l'administration.

## Scripts
- `npm test` : cinq tests unitaires métier.
- `npm run lint` : ESLint sur les routes, composants, scripts, tests et scripts historiques. Les scripts statiques de `public/pages` gardent des avertissements de style ; aucune erreur bloquante ne doit rester.
- `npm run typecheck` : contrôle TypeScript.
- `npm run build` : compilation et génération statique avec Webpack. Pour construire en local sur SQLite, ajouter ALLOW_LOCAL_SQLITE=true à .env ; en production utiliser PostgreSQL.
- `npm run generate:types` et `npm run generate:importmap` : regénération après modification du CMS.
- `npm run payload -- migrate:create` / `npm run payload -- migrate:status` / `npm run payload -- migrate` : outils Payload pour le cycle PostgreSQL. Voir [DEPLOYMENT.md](DEPLOYMENT.md) avant toute base staging/prod.
- `npm run test:integration` : test sur une base SQLite jetable **dont le nom contient integration-test**. Exemple (les variables de test ne doivent pas servir en production) :
```bash
DATABASE_URL=file:./integration-test.db DB_DRIVER=sqlite \
PAYLOAD_SECRET="$(openssl rand -hex 32)" SITE_URL=http://localhost:3000 \
ENABLE_ORDERS=true ENABLE_LEADS=true NODE_ENV=development \
npm run test:integration
```
- `npm run test:e2e` : navigateur Playwright avec une base SQLite jetable dans le répertoire temporaire du système et des comptes/produits/commandes fictifs. Installer Chromium avant le premier lancement avec `npx playwright install chromium`. Ne réutilise pas `deco-demo.db` et refuse PostgreSQL / production.

## Organisation
- src/content/pages.json : contenu éditorial des 28 maquettes, y compris la 404 ; aucun HTML public n'est chargé depuis une source externe.
- src/content/registry.json : registre de routes V2, futures routes conservées mais non publiées.
- public/pages : CSS/JS par page, plus les composants communs et le parcours commerce.
- public/media : visuels WebP dédupliqués.
- src/app/(site) : pages éditoriales SSG, pages B2C dynamiques et panier/checkout.
- src/app/(payload) : administration et API native de Payload.
- src/app/api/store : API publique filtrée (produits, commandes, leads).
- src/payload.config.ts : Users avec rôles, Categories, Collections, Products, Media, Orders, Leads, Articles et le global SiteSettings (navigation, pied de page, signature et SEO par défaut). Les relations produit-catégorie et produit-collections sont disponibles dans l'admin.
- src/migrations : migrations PostgreSQL Payload versionnées et vérifiées sur PostgreSQL 17 local. La procédure hébergée figure dans [supabase/README.md](supabase/README.md).
- src/lib/domain.mjs : validation, normalisation téléphonique, calcul prix, transitions.
- src/components : composants commerce, coquille, page éditoriale et champ WhatsApp.

## Avant production
- Renseigner vrais produits, tarifs et informations de livraison/paiement. Valider le statut des références, droits visuels et contenus ; la fiche pilier concept reste noindex.
- Valider coordonnées, mentions légales, politique de confidentialité, consentement et formalités CNDP applicables. Les mentions actuelles sont des brouillons et bloquent la mise en service ; LEGAL_READY ne doit être activé qu'après contrôle.
- Déployer avec DB_DRIVER=postgres, DATABASE_URL, PAYLOAD_SECRET fort, SITE_URL=https://domaine-final. Les migrations ont été testées localement sur PostgreSQL 17. Faire valider la base hébergée et la procédure de migration avant production.
- Prévoir stockage médias durable (volume sauvegardé ou adapter S3), sauvegardes DB et restauration, TLS, secrets hébergeur et limitation de débit distribuée au proxy. Le limiteur mémoire du code est un garde de développement, pas un dispositif distribué.
- Activer ENABLE_ORDERS / ENABLE_LEADS puis SITE_INDEXABLE=true uniquement après validation. Rebuild des pages statiques après modification de configuration.
- Installer un vrai adaptateur email pour récupération de compte si souhaitée ; aucun email de commande ni message WhatsApp automatique n'est prévu.
- Faire une recette navigateur mobile/desktop, devis, commande, rechargement, 404, accessibilité, Lighthouse et Search Console. La mesure de Core Web Vitals doit se faire sur le déploiement final.
- À terme refactoriser les fragments HTML historiques en composants React métier et blocs Payload éditables ; ils sont conservés à cette étape afin de ne pas réinventer la DA V4. Les produits, leads, commandes, médias et articles sont administrables. Les maquettes V4 historiques restent versionnées en code; aucun article ni contenu éditorial n’est préchargé dans Payload.
- Parcours d'environnements, PostgreSQL/Supabase, migrations, stockage, Cloudflare, sauvegarde et rollback : [DEPLOYMENT.md](DEPLOYMENT.md). La procédure y décrit les prérequis et distingue la recette locale du déploiement protégé.
- Rapports de recette SEO et performance locale : [SEO.md](SEO.md) et [PERFORMANCE.md](PERFORMANCE.md). Les mesures locales ne remplacent pas les validations d'un staging public.

## Cloudflare preview

Public website: https://deco-bougies-preview.othmane-dev.workers.dev. Public browsing needs no password. Admin setup remains protected; its owner credentials are in the ignored local `.env.cloudflare-preview-access.local` file. See [deployment/CLOUDFLARE.md](deployment/CLOUDFLARE.md) for deployment, cost controls, verification and remaining launch prerequisites. Customer submissions and indexing remain disabled.

### Sélection professionnelle partagée

Sur les pages produits, collections et secteurs, « Ajouter au projet » alimente une sélection commune. « Mon projet » permet de revoir les références, modifier les quantités et préparer un devis. La sélection suit la navigation et les rechargements dans le même onglet ; elle reste distincte du panier particuliers. Les choix généraux de famille/collection ne sont pas transformés en références précises. Les coordonnées ne sont pas enregistrées dans ce brouillon. Une demande de devis réussie le vide ; un échec permet de réessayer sans perdre les choix. Le brief de création sur mesure garde son propre résumé.
