# photopermis.fr — site statique

Site statique (HTML/CSS/JS sans dépendance ni build) qui remplace le WordPress actuel, avec les mêmes adresses.
Tous les boutons « Faire ma photo » mènent vers `https://app.photopermis.fr/step1?dt=<document>`.

## Contenu

```
index.html                         accueil / landing Google Ads (CSS et JS intégrés)
assistance/index.html              assistance et contact
termes/index.html                  conditions générales d'utilisation
politique-confidentialite/index.html  politique de confidentialité
404.html                           page « introuvable »
robots.txt, sitemap.xml            référencement
_redirects, _headers               redirections et en-têtes (Cloudflare Pages / Netlify)
vercel.json                        la même chose pour Vercel
favicon.ico
assets/css/pages.css               styles des pages secondaires
assets/js/pages.js                 script des pages secondaires (cookies, formulaire, sommaire)
assets/fonts/                      Inter + Instrument Serif (auto-hébergées, licence OFL)
assets/img/                        logo, favicons, image de partage (og-image.png)
```

Les liens entre pages sont relatifs : le site marche aussi bien à la racine du domaine que dans un sous-dossier (aperçu GitHub Pages).
Seule `404.html` utilise des chemins absolus (`/assets/…`), car elle peut être servie à n'importe quelle adresse.

## Adresses utilisées ailleurs (à garder)

| Adresse                                          | Utilisée par                                  |
|--------------------------------------------------|-----------------------------------------------|
| `https://photopermis.fr/termes/`                 | App Store : politique de confidentialité      |
| `https://photopermis.fr/assistance`              | App Store : URL d'assistance                  |
| `https://photopermis.fr/politique-confidentialite/` | Google Play : politique de confidentialité |

## Mise en ligne (recommandé : Cloudflare Pages)

Gratuit, usage commercial autorisé, et le DNS de photopermis.fr est déjà chez Cloudflare.

1. Cloudflare → Workers & Pages → Créer → Pages → Importer un dépôt Git → `enzoamr/Manage`.
2. Branche de production `main` · Framework : aucun ·
   Commande de build : vide · Répertoire de sortie : `photopermis`.
   Ce qui est sur `main` est en ligne. Les autres branches (`claude/…`) ont chacune leur aperçu `….pages.dev`.
3. Vérifier le site sur l'adresse `….pages.dev` (le tag Google ne s'y charge pas, c'est voulu).
4. Domaines personnalisés → ajouter `photopermis.fr`. Si Cloudflare signale un enregistrement existant :
   supprimer les A/AAAA de `photopermis.fr` (l'ancien WordPress) puis recommencer.
   **Ne pas toucher** aux MX et TXT (mails Google Workspace, validations Google) ni à `app` et `aide`.
5. Règles → Redirect Rules → modèle « Redirect from WWW to root ».
   Aujourd'hui c'est WordPress qui renvoie `www` vers `photopermis.fr` : sans cette règle, `www` ne marchera plus.
6. SSL/TLS → Certificats Edge → « Toujours utiliser HTTPS » (même raison : c'était WordPress qui le faisait).
7. Mise en cache → Configuration → Purger tout.
8. Search Console → Sitemaps : ajouter `sitemap.xml` (les anciens sitemaps WordPress redirigent dessus).
9. Après quelques jours sans souci : résilier l'hébergement WordPress (pas le nom de domaine).

Sur Vercel : Root Directory `photopermis`, preset « Other », pas de build ; `vercel.json` gère les redirections.
Le plan gratuit Hobby de Vercel est réservé à un usage non commercial.

## Aperçu en ligne (GitHub Pages)

Settings → Pages → Source « Deploy from a branch », branche `claude/keen-davinci-0rt1sv`, dossier `/ (root)`.
Le site est servi sur `https://enzoamr.github.io/Manage/photopermis/` et se met à jour à chaque push.
Sur un compte GitHub gratuit, Pages ne marche que si le dépôt est public.
Une fois le site hébergé sur Cloudflare (ou Vercel), le dépôt peut repasser en privé : seul cet aperçu s'arrête.

## Annonces : une page par type de document

Sans paramètre, le titre est générique. Le paramètre `doc` l'adapte et présélectionne le document :

| URL finale de l'annonce                    | Titre affiché                     |
|--------------------------------------------|-----------------------------------|
| `https://photopermis.fr/`                  | Votre ePhoto officielle, faite chez vous. |
| `https://photopermis.fr/?doc=permis`       | Votre photo de permis…            |
| `https://photopermis.fr/?doc=titre-sejour` | Votre photo de titre de séjour…   |
| `https://photopermis.fr/?doc=identite`     | Votre photo d'identité…           |
| `https://photopermis.fr/?doc=passeport`    | Votre photo de passeport…         |

Tous les autres paramètres (`gclid`, `gbraid`, `wbraid`, `utm_*`…) sont recopiés sur les liens vers l'app pour garder l'attribution.

## Suivi

- Google tag `GT-WK5G75WT` (qui alimente GA4 `G-6MEWEBX4GV`) et Google Ads `AW-17833343350` sur toutes les pages, linker vers `app.photopermis.fr`.
- Clics vers l'app : mêmes événements que les 2 widgets de l'ancien site. `photo_cta_click` pour les boutons du haut,
  `photo_cta_click_v2` pour le bloc final, avec les mêmes paramètres + `cta_location`
  (`header`, `hero`, `documents`, `pricing`, `final`, `sticky`, `404`).
- Le tag ne se charge que sur `photopermis.fr` et `www.photopermis.fr` : les aperçus (GitHub, pages.dev, vercel.app) n'envoient rien.
- Balise de validation Search Console (`google-site-verification`) reprise de l'ancien site.
- Les boutons transmettent à l'app les paramètres d'arrivée (gclid, gbraid, wbraid, utm_…) ; le linker ajoute `_gl` quand les cookies sont acceptés.
- Le formulaire de contact envoie `contact_email_prepare` (avec le sujet choisi).
- Consent Mode v2 : tout est refusé par défaut jusqu'au choix dans le bandeau. Le choix est gardé 6 mois dans le cookie `pp_consent` posé sur `.photopermis.fr` (lisible aussi par l'app).

## Formulaire de contact

Un site statique n'a pas de serveur pour recevoir des messages : le formulaire prépare l'email
(destinataire, objet, nom, adresse, message) et l'ouvre dans la messagerie du visiteur.
« Partenariat » part vers `contact@`, les autres sujets vers `support@`. Si rien ne s'ouvre,
le visiteur peut passer par Gmail, Outlook ou copier le message.
Pour recevoir les messages sans passer par la messagerie du visiteur, brancher un service de formulaire
(Web3Forms, Formspree…) dans la partie 6 de `assets/js/pages.js`.

## Modifier

- Prix (11,99 €) : dans `index.html`, carte tarif (`price__amount` + `price__cur`), FAQ, sous le dernier bouton (`final__micro`) et données structurées (`11.99`). L'image de partage `assets/img/og-image.png` l'affiche aussi. Volontairement absent du haut de page et de la barre mobile.
- Textes des documents (titre, `dt` envoyé à l'app) : objet `window.PP_DOCS` dans `index.html`.
- Textes légaux : `termes/index.html` et `politique-confidentialite/index.html`, repris mot pour mot du WordPress.
  Seul ajout : l'encadré « Sur le site photopermis.fr » (cookies Google) dans l'article 11 de la politique de confidentialité.
- En-tête et pied de page des pages secondaires : identiques dans les 4 fichiers, à modifier partout.
