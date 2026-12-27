# Déploiement — guide opératoire

## Mise à jour Cloudflare — 2026-12-19

Le propriétaire a choisi un aperçu temporaire sur Cloudflare. Voir [le dossier de préparation](deployment/CLOUDFLARE.md) pour le compte vérifié, les permissions manquantes et le conteneur Node. Les neuf migrations Supabase de production sont déjà appliquées (TESTS.md); le bucket privé de production est configuré. Les passages historiques ci-dessous ne remplacent pas ces résultats récents. Un déploiement protégé est maintenant disponible sur `deco-bougies-preview.othmane-dev.workers.dev`; voir le dossier Cloudflare pour les résultats récents. Aucun domaine commercial final n’est configuré.


La procédure de connexion Supabase et la protection des tables Payload sont décrites dans [supabase/README.md](supabase/README.md). Les migrations ont été vérifiées sur PostgreSQL 17 local et jetable. La connexion et les migrations hébergées restent à vérifier après approbation du propriétaire.

## État vérifié

- L'application compile localement avec Next.js 16.5.1, Payload 3.95.0 et Node 22.23.5. La recette actuelle utilise uniquement SQLite.
- Le dépôt contient huit migrations versionnées pour Payload, dont la protection des tables contre les rôles de l'API publique Supabase. Elles ont été exécutées sur PostgreSQL 17 local. La connexion Supabase hébergée, le stockage objet, l'hôte Node, le domaine et Cloudflare restent à vérifier.
- Aucun environnement ne doit être traité comme prêt pour la production tant que ses prérequis de données, sécurité, contenu légal et infrastructure ne sont pas confirmés.

## Architecture visée (à valider sur le compte réel)

1. Exécuter Next.js + Payload sur un hôte Node persistant avec `sharp` et accès sortant PostgreSQL.
2. Utiliser Supabase PostgreSQL comme base de Payload, sans ajouter Supabase Auth/CRUD parallèle. Payload reste responsable de l'authentification et des accès.
3. Utiliser Cloudflare pour DNS/TLS/CDN devant l'hôte Node. Ne mettre en cache que les assets publics immuables; garder `/admin`, `/api`, les sessions et les pages de commande privées.
4. Choisir un stockage média persistant compatible avec l'adaptateur Payload après essai sur le même hôte et restauration vérifiée. Le stockage `media-uploads` actuel est local et n'est pas un stockage durable multi-instance.

Le choix entre connexion Supabase directe et pooler dépend de la topologie : la documentation Supabase (mise à jour le 4 décembre 2026) recommande le direct pour un serveur long-vivant lorsque le réseau le permet, le pooler de session comme alternative IPv4, et le pooler de transaction pour des contextes serverless/edge à connexions brèves. En mode transaction partagé, désactiver les prepared statements et utiliser un pool d'application modeste; Payload utilise `node-postgres` et Drizzle, donc valider les options réelles contre cet adaptateur. Les migrations doivent pouvoir se connecter en direct. Utiliser TLS; `sslmode=require` chiffre le transport, tandis que la vérification du certificat requiert la CA Supabase et `verify-full`. Voir [connexion PostgreSQL Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres), [SSL Supabase](https://supabase.com/docs/guides/platform/ssl-enforcement), [adaptateur Postgres Payload](https://payloadcms.com/docs/database/postgres) et [migrations Payload](https://payloadcms.com/docs/database/migrations).

Cloudflare ne doit pas être choisi comme runtime Payload par simple analogie avec un site Next statique. Sa documentation du 5 novembre 2026 recommande vinext pour Next.js sur Workers, tout en le qualifiant de bêta; OpenNext reste une voie documentée. La compatibilité Node.js Workers est partielle et ne prouve pas que Payload, `node-postgres`, les traitements `sharp`, les migrations et l'admin fonctionnent ensemble. Il faut confirmer chaque partie sur la version concrète avant d'envisager ce runtime. En attendant, un hôte Node derrière Cloudflare est l'option de travail. Voir [Cloudflare Next.js sur Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/), [compatibilité Node.js Workers](https://developers.cloudflare.com/workers/runtime-apis/nodejs/) et [OpenNext sur Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/).

## Environnements et secrets

- **Local** : SQLite, `.env` ignoré, contenu fictif uniquement. `npm run setup:local`, puis éventuellement `npm run seed:local`.
- **Staging** : base Supabase distincte, secret Payload distinct, média isolé, domaine HTTPS confirmé, `SITE_INDEXABLE=false`, `LEGAL_READY=false`. Ne jamais copier des commandes ou leads réels en staging.
- **Production** : projet et domaine explicitement confirmés; `PAYLOAD_SECRET`, `DATABASE_URL`, `SITE_URL` et éventuels identifiants médias fournis uniquement par le gestionnaire de secrets de l'hôte.
- Le démarrage serveur en production refuse SQLite, une URL qui n'est pas PostgreSQL, un secret Payload de moins de 32 caractères ou une URL `SITE_URL` autre que HTTPS. L'exception `ALLOW_LOCAL_SQLITE=true` ne concerne que la compilation locale, jamais le runtime.
- La connexion `forgot-password` reste désactivée en production tant qu'aucun fournisseur d'email n'est configuré : l'adaptateur temporaire échoue sans écrire les liens de réinitialisation dans les logs. En local, Payload utilise encore son adaptateur console; n'envoyez pas de vrais emails depuis les données de test.
- Ne jamais préfixer de secret avec `NEXT_PUBLIC_`, le consigner dans un log ou l'ajouter à Git. Le compte service Supabase n'est pas nécessaire à cette intégration Payload directe.

`DATABASE_URL` reste côté serveur. Pour un pooler en mode transaction, vérifier le paramétrage Drizzle/`pg` contre la documentation Supabase et exécuter les tests de connexion réels avant de le retenir. Les projets Supabase séparent la base Postgres et les API Data/Storage; ne pas traiter les clés API comme des identifiants PostgreSQL.

## Migrations PostgreSQL

Les sept premières migrations créent le schéma Payload, les rôles, les articles, les réglages et les pages éditoriales. La huitième protège les tables contre les rôles de l'API publique Supabase. Elles sont enregistrées dans `src/migrations/index.ts` et ont été exécutées sur PostgreSQL 17 local. Le `down` initial supprime les tables. La migration de protection refuse une inversion automatique. **Avant toute application hébergée, vérifier le schéma, la sauvegarde et obtenir l'accord du propriétaire.** Ne pas lancer `migrate:fresh`, `migrate:refresh` ou `migrate:reset` sur des données utiles.

Après attribution d'un projet staging jetable et du mode de connexion adapté :

1. Vérifier `DB_DRIVER=postgres`, `DATABASE_URL` TLS valide et `PAYLOAD_SECRET` dans un terminal protégé. Ne pas afficher la chaîne de connexion.
2. Comparer `src/payload.config.ts` et `src/migrations/20261213_203233_bootstrap_payload_schema.ts` à l'état réel de la base. Cette migration est un schéma initial, pas une migration de rapprochement pour une base pré-existante.
3. Lire le SQL/TypeScript généré et son `down`; faire examiner toute suppression, réécriture de données ou opération non réversible. Toute modification de schéma après cette version doit produire une nouvelle migration.
4. Appliquer sur une base staging vide puis une seconde base de test contenant les données synthétiques utiles. Exécuter `npm run payload -- migrate:status`, les tests d'intégration et les parcours navigateur avec le bon adaptateur.
5. Documenter une sauvegarde récupérable et une restauration testée avant toute migration de base avec des données conservées.
6. Exécuter en CI/déploiement uniquement après validation de la migration sur staging. Le déploiement est refusé si migration, tests ou build échouent.

Le mode push automatique convient au bac à sable local, pas à la synchronisation silencieuse d'un environnement relationnel partagé. Payload documente la création et l'exécution des migrations et souligne qu'elles sont nécessaires pour faire évoluer le schéma Postgres. Cette procédure n'a pas encore été exercée sur une vraie base Supabase.

## Build et démarrage

```bash
npm ci
npm run typecheck
npm test
npm run test:integration
npm run test:e2e
npm run build
npm run start
```

Le script `build` choisit `next build --webpack`, car c'est la voie de compilation Next 16 vérifiée pour ce projet. Dans un environnement PostgreSQL, omettre `ALLOW_LOCAL_SQLITE=true`. La CI utilise SQLite et un service PostgreSQL 17 jetable. Elle ne se connecte à aucun projet Supabase hébergé.

## Exploitation, cache et récupération

- Servir TLS et définir un hôte canonique confirmé avant d'ouvrir les parcours de demande.
- Garder `/admin`, `/api`, la confirmation, les cookies d'authentification et toutes réponses client/authentifiées en `private, no-store`. Le cache CDN doit viser les seuls médias/assets publics validés.
- Surveiller les erreurs HTTP, exceptions Node/Payload, disponibilité PostgreSQL, espace de stockage, erreurs d'upload et échecs de migration sans journaliser les données client ni les secrets.
- Activer une limitation de débit partagée au reverse proxy/service choisi; le limiteur mémoire du processus actuel ne protège pas plusieurs instances.
- Les comptes Payload sont verrouillés après cinq tentatives échouées pendant 15 minutes. Les jetons de réinitialisation expirent après 15 minutes et les demandes sont espacées d'au moins une minute. La livraison effective reste bloquée jusqu'au choix et à la configuration d'un fournisseur d'email.
- Définir fréquence/rétention des sauvegardes, destinataire des alertes, responsable et objectif de restauration avant lancement. Tester périodiquement la restauration dans une base isolée.
- Rollback applicatif : redéployer le build précédent uniquement si le schéma reste compatible. Rollback DB : utiliser le `down` vérifié seulement après sauvegarde et approbation de la personne responsable; sinon restaurer la sauvegarde sur une nouvelle base et basculer après recette.

## Indexation et mise en service

Garder `SITE_INDEXABLE=false` et `LEGAL_READY=false` sur local/staging. N'activer l'indexation qu'après confirmation du domaine canonique, du contenu réellement publié, des coordonnées/business facts et du contrôle juridique/confidentialité. Les produits, prix, disponibilité, frais, paiement, mentions et identité d'entreprise doivent provenir du propriétaire; ce guide n'en invente aucun.

## Prérequis ouverts

- Projet Supabase staging autorisé, mode de connexion et URL secrète; vérification de la base vide ou plan d'adaptation de migration; test PostgreSQL complet.
- Hôte Node, stockage média durable et environnement de sauvegarde/restauration.
- Domaine final, compte Cloudflare, règles TLS/DNS/cache et preuve qu'un push/merge ne déclenche pas de publication non voulue.
- Données catalogue réelles, modalités de livraison/paiement, textes légaux/privacy et validation CNDP applicable.
- Fournisseur d'email transactionnel et politique de conservation/suppression des commandes et leads validés par le propriétaire/conseil compétent.
- Identifiants GitHub valides pour publier le workflow CI/PR; le push est actuellement bloqué et décrit dans `TASKS.md`.

## Supabase media configuration

Use Payload's matching @payloadcms/storage-s3 3.95.0 adapter with MEDIA_STORAGE=s3 and S3_ENDPOINT, S3_REGION, S3_BUCKET, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY in the Node host's private secret manager. Apply 20261216_131003_add_media_storage before enabling it. The private .env.storage.local file is not automatically loaded by Next.js.

The deco-media bucket is private and permits JPEG, PNG, WebP and AVIF. Downloads pass through Payload's existing media read access. Uploads stay on the server and require Payload authorization. Local development defaults to filesystem storage. Both modes include the adapter metadata fields to keep schemas consistent. A production storage outage must be resolved before accepting uploads. Existing local media requires a separately verified transfer before switching an established installation to S3.

The S3 credential has project-wide bucket access and bypasses storage RLS, as explicitly approved by the owner. Keep it out of browser bundles and use only Payload's controlled server routes. Revoke the key if compromised. Rolling back the application can disable S3, but existing S3 media must remain accessible through the deployed adapter or a verified transfer. Do not drop metadata columns while objects rely on them.
