# Déco Bougies — architecture technique finale proposée & intégration V4
Version technique 1 · Décembre 2026

## 1. Choix d'architecture
Next.js 16 App Router + TypeScript (front public, génération statique, routes serveur) ; Payload CMS 3.95 intégré (administration, catalogue/taxonomie, médias, commandes, leads, journal éditorial et global de navigation/SEO) ; SQLite en développement, PostgreSQL en production. Le runtime Node doit respecter les engines déclarés par Payload : 22.23.5+, 24.22.3+ ou 26.13.1+. Même déploiement logique, séparation stricte UI public, admin et traitement serveur. Le checkout ne collecte pas de carte bancaire. WhatsApp est un canal de traitement humain après enregistrement de la commande, jamais un substitut à la base.

## 2. Parcours et règles
- B2C : /boutique → /boutique/[slug] → /panier → /checkout → /commande-recue.
- Panier local : produit + quantité seulement. Checkout : nom, numéro WhatsApp, ville, adresse, notes et email facultatif ; consentement explicite. Pas d'inscription obligatoire ni de paiement connecté.
- L'API valide le contenu, recalcule le prix depuis les produits actifs en base, limite les quantités et crée une commande avec identifiant unique. La confirmation ne s'affiche qu'après succès et le panier est alors vidé. Clé d'idempotence par soumission (réessais du même envoi).
- L'admin ouvre la liste des commandes, accède au détail, au sous-total enregistré, aux coordonnées, aux notes internes et à un lien WhatsApp pré-rempli. Il confirme disponibilité, frais de livraison et modalités de paiement manuellement. Le statut n'est jamais modifié par un clic WhatsApp.
- Workflow : Nouvelle → Contactée → Confirmée → En préparation → Expédiée → Livrée. Annulation admise jusqu'à la livraison ; confirmation directe autorisée à partir de Nouvelle. Historique horodaté; prix et quantités de commande figés. Pas de réservation de stock automatique à ce stade.
- B2B : /professionnels et pages secteurs, collections, catalogue professionnel, sur-mesure, formulaires devis, contact. Journal : articles gérés dans Payload, brouillons privés, publication datée, rendu serveur et indexation conditionnelle. Une demande crée un lead séparé avec clé d’idempotence stable pendant les réessais ; aucun checkout imposé à un professionnel.
- Les prix affichés sont issus d'un produit actif, en MAD. Livraison et paiement à convenir. Aucun prix, stock ou délai de marque inventé.

## 3. Modèle de données
| Entité | Rôle | Accès |
|---|---|---|
| Users | Comptes nominatifs et rôle (`admin`, `catalogue`, `commerce`) | utilisateurs admin uniquement; contrôle par rôle sur les autres collections |
| Categories | Taxonomie publiable, slug, description, ordre et disponibilité | lecture des catégories actives, écriture admin |
| Collections | Sélections éditoriales de produits, slug, description, ordre et disponibilité | lecture des collections actives, écriture admin |
| Products | SKU, slug, famille, catégorie, collections, prix centimes MAD, disponibilité de vente, quantité max, média | lecture produits actifs publique, écriture admin |
| Media | Images catalogue et alt | lecture des médias publics, édition admin |
| Orders | Référence, client, lignes figées, sous-total, livraison confirmée, statut, historique, notes | rôles admin/commerce; création via API serveur contrôlée |
| Leads | Demande devis, catalogue, contact, source, contenu, statut et suivi | rôles admin/commerce; création via API serveur contrôlée |
| SiteSettings (global) | Signature, navigation V4 et boutique, liens de pied de page, titre/description SEO par défaut | lecture publique validée, modification admin; rendu à la requête pour exposer immédiatement les changements |

Les lectures publiques SiteSettings utilisent un snapshot en mémoire du processus, réactualisé dans le hook Payload `afterChange` pour que les pages du même processus reflètent immédiatement un changement admin. Sur un déploiement multi-instance, cette invalidation n'est pas partagée : un cache/invalidation distribué ou une seule instance applicative doit être validé avant d'y compter. Le staging choisi devra vérifier ce comportement.

Les rôles limitent le moindre privilège : `admin` gère les comptes et toutes les collections; `catalogue` gère produits, catégories, collections et médias; `commerce` lit/traite les commandes et demandes. Les rôles catalogue n'ont pas accès aux dossiers clients, et les rôles commerce ne peuvent pas modifier le catalogue.
Les pages V4 historiques sont importées dans la collection admin-only `legacy-pages`, une entrée par chemin. Le contenu est séparé en blocs correspondant aux éléments de premier niveau du HTML approuvé; leurs classes, identifiants et données de présentation sont conservés. Les contenus restent aussi dans `src/content/pages.json` comme valeurs de secours et pour les métadonnées/références SEO. Les hooks Payload assainissent le HTML à l'enregistrement et le rendu l'assainit de nouveau avec DOMPurify/jsdom : scripts, gestionnaires d'événements, destinations de formulaire et protocoles de lien dangereux sont retirés. Les chemins CMS ne créent pas de nouvelles URL. Un snapshot mémoire de processus est rafraîchi par `afterChange`; l'invalidation entre instances est toujours à vérifier sur le staging avant déploiement horizontal. Pour importer les 27 pages approuvées dans un environnement vierge après migration DB : `npm run import:pages`; la commande ne remplace jamais un document existant. Les URL de P1/P2 (inspirations, réalisations, pages conditionnelles et anglais) restent non publiées tant que leurs contenus n'existent pas. Les catégories et collections actives reliées aux produits alimentent les filtres de la boutique; les relations inactives ne sont pas exposées par l'API boutique.

## 4. Architecture des routes et SEO
- 27 pages éditoriales servies par rendu serveur à la requête + vue 404 ; pages commerce boutique et fiches produits dynamiques, panier/checkout/confirmation noindex. Le rendu dynamique permet à Payload de publier immédiatement les réglages globaux du site.
- Métadonnées tirées du registre route par route, HTML initial complet, liens en URL propres, canonicals après activation du domaine. Sitemap XML sélectif avec routes publiques et fiches produits actives, robots.txt distinct. La fiche concept de bougie pilier reste noindex avant validation. Pages légales, devis et confirmations hors sitemap. Les descriptions de page manquantes ont été comblées pour le plan du site, le panier, le checkout et la confirmation; la référence concept noindex n'en reçoit pas.
- Organization, BreadcrumbList et Product/Offer selon type de page : ne pas inventer l'availability réelle, les avis ou les coordonnées. Les hiérarchies éditoriales doivent être revues avant lancement.
- En environnement de développement et staging, SITE_INDEXABLE=false. Le domaine et le statut juridique conditionnent l'activation ; il ne suffit pas de rendre le serveur accessible. Les contenus de pages produits doivent être uniques, réels et correctement renseignés au CMS.

## 5. Performance & qualité
- Visuels historiques extraits des données base64 et convertis en 28 WebP dédupliqués, poids total ~1,1 Mo. Dimensions réservées, images secondaires chargées à la demande, image principale prioritaire lorsqu'identifiée. Les scripts et styles sont séparés par route.
- Pages de marque et boutique rendues côté serveur à la requête, pas de bibliothèque massive d'animation, respect de prefers-reduced-motion, design responsive. Objectifs après déploiement : p75 LCP ≤ 2,5 s, INP ≤ 200 ms, CLS ≤ 0,1 (objectifs, non mesures).
- L'admin est isolé dans son groupe de routes et ses dépendances ne sont pas incluses dans les pages publiques. Adaptation des images additionnelle (srcset / CDN), audit CSS et refactorisation en composants à poursuivre après la recette.

## 6. Sécurité, confidentialité et exploitation
- Accès privé des commandes/leads ; aucun accès public au détail client, même avec une référence. Les endpoints publics n'acceptent que les données attendues, refusent les créations sans consentement, limitent la taille et vérifient l'origine. Limiteur mémoire de développement ; prévoir rate limiting partagé et protection anti-spam au déploiement.
- Les comptes Payload limitent les tentatives de connexion à cinq avant verrouillage de 15 minutes; les jetons de réinitialisation expirent après 15 minutes et les demandes sont espacées d'au moins une minute. Aucun fournisseur d'email n'est encore configuré : en production, l'adaptateur échoue sans journaliser le contenu/token; en local l'adaptateur Payload console demeure actif. La réinitialisation par email n'est donc pas un parcours disponible avant configuration d'un service transactionnel.
- Le runtime de production valide les variables serveur au démarrage et exige PostgreSQL, une URL de connexion avec hôte, `PAYLOAD_SECRET` d'au moins 32 caractères et `SITE_URL` HTTPS. L'exception SQLite n'est valable que pour une compilation locale explicitement activée.
- Aucun envoi WhatsApp automatique. Le lien admin ne transmet pas l'adresse ou les données de commande dans le texte prérempli. Aucune carte bancaire et aucune donnée client conservée dans le panier.
- Activer les parcours de collecte seulement après validation des mentions, destinataires, durées, formalités CNDP et hébergement. Aucune durée de conservation n'est présumée; les durées de rétention/suppression des commandes et leads restent à définir par le propriétaire avec son conseil. Procédure de restauration DB et gestion des droits à mettre en place. Pour l'accès aux données par l'équipe, utiliser des comptes nominatifs et revoir les rôles si plusieurs opérateurs.
- Déploiement recommandé : serveur Node avec PostgreSQL managé, stockage média persistant, HTTPS et proxy. Migration et sauvegarde validées en staging avant production.
- Guide opératoire et état réellement vérifié : [DEPLOYMENT.md](DEPLOYMENT.md). Les migrations et les parcours de données ont été vérifiés sur PostgreSQL 17 local. La connexion au projet Supabase hébergé reste à vérifier. Voir [la procédure Supabase](supabase/README.md).

## 7. Priorités de mise en service
1. Démarrer le projet et créer le compte admin.
2. Configurer vrais produits, SKU, visuels, prix, disponibilité, règles de livraison et paiement.
3. Compléter et valider les mentions légales et les formulaires.
4. Recette intégrale navigateur et PostgreSQL (créations, statuts, doublons, permissions, pages et erreurs).
5. Domaine, déploiement staging, mesure de performance puis production, sitemap et Search Console.
6. Migration progressive de l'éditorial en blocs réellement administrables; contenu des futures routes uniquement lorsque prêt.

L'archive contient le code source, les dépendances verrouillées, le registre SEO et les instructions d'installation. Aucun déploiement ni communication externe n'a été effectué.

## Brouillons de sélection professionnelle

Les choix de références et contrôles de préférences produit sont conservés dans `sessionStorage`, séparément pour chaque page et onglet. Les coordonnées, messages de demande et consentement ne font pas partie du brouillon. Une réception confirmée efface le brouillon de la page. Ce mécanisme permet le rechargement/la revisite de la même page ; il ne constitue pas un panier professionnel partagé entre routes. Les références et préférences affichées dans le récapitulatif sont transmises dans les détails du lead, y compris lorsque les cartes se trouvent hors du formulaire. Les quantités de références retirées du devis sont désactivées et exclues.

### Shared professional project

`public/pages/professional-selection.js` owns the editorial reference selection. It normalizes historical per-page aliases to ten approved reference/family/collection IDs, migrates older per-page drafts once and stores only those IDs and bounded reference preferences in tab-scoped sessionStorage. Contact details and enquiry text remain outside this draft. The separate retail cart is unchanged. All editorial pages expose the project drawer; reference pages and the quote wizard reflect the same state. The custom-creation wizard keeps its own brief and summary. Integration includes the project in real quote submissions and clears it only after a successful persisted response; failed requests retain it. Quantities and availability are requests for manual quotation, not inventory promises or retail totals.

## Protected Cloudflare runtime

The deployment gateway runs in Workers; Next.js/Payload runs in a regular Node container,
not in the Worker isolate. One constant Durable Object identity routes all authenticated
requests to a basic container, with a 60-second inactivity timeout. HTTP Basic protects the
preview before container startup, and Payload separately protects admin sessions. Responses
are private/no-store/noindex. Existing Supabase production PostgreSQL/private storage remain
the persistent services; no new paid staging database is created. Orders/leads and indexing
remain disabled pending business/legal acceptance. Isolated local databases verify writes.
Runtime secrets are injected server-side; the image contains none. See deployment/CLOUDFLARE.md.

Public-access update: the gateway now allows anonymous page/catalogue reads. Only admin/CMS
and other write paths require the private credential; orders/leads return 503 at the edge.
This supersedes website-wide Basic authentication described above. Idle shutdown remains.
