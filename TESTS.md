# Vérifications effectuées

- Build Next.js complet : réussi. 27 pages éditoriales prérendues, boutique et fiches produits dynamiques, pages panier/checkout/confirmation, API et admin.
- TypeScript : réussi après ajout du script de seed.
- Tests unitaires : 5/5 (téléphone, validation et consentement, prix serveur, disponibilité, statut et WhatsApp).
- Test d'intégration avec SQLite jetable : réussi (commande enregistrée, prix recalculé, idempotence, accès privé, historique, refus sans consentement/origine non valide, lead B2B).
- Réponses HTTP contrôlées : accueil, produits, page hôtels/riads, contact, boutique, panier, checkout, admin, robots.txt et sitemap.xml en 200 ; chemin inconnu en 404 avec la page V4.
- Liens internes et fragments des 28 maquettes vérifiés statiquement ; aucun lien manquant parmi les routes intégrées.
- Seed de quatre produits de démonstration avec média : réussi.
- Restent à tester visuellement et interactivement dans de vrais navigateurs (mobile et desktop), notamment la manipulation du panier, du checkout et du dashboard dans le navigateur ; les tests métier et HTTP ne remplacent pas cette recette. PostgreSQL et les performances sur un hébergement réel restent à valider.

Les données de test, bases SQLite et secrets ne sont pas livrés dans l'archive ; ils sont générés localement.
