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

## Mise en ligne

Déposer tout le contenu du dossier à la racine de `photopermis.fr` (hébergeur actuel en FTP, GitHub Pages, Cloudflare Pages ou Netlify).
Ensuite : vider le cache Cloudflare et déclarer `https://photopermis.fr/sitemap.xml` dans la Search Console
(l'ancien sitemap WordPress `sitemap_index.xml` disparaît).

## Aperçu en ligne (GitHub Pages)

Settings → Pages → Source « Deploy from a branch », branche `claude/keen-davinci-0rt1sv`, dossier `/ (root)`.
Le site est servi sur `https://enzoamr.github.io/Manage/photopermis/` et se met à jour à chaque push.
Sur un compte GitHub gratuit, Pages ne marche que si le dépôt est public.

## Annonces : une page par type de document

Le paramètre `doc` adapte le titre et présélectionne le document :

| URL finale de l'annonce                    | Titre affiché                     |
|--------------------------------------------|-----------------------------------|
| `https://photopermis.fr/`                  | Votre photo de permis…            |
| `https://photopermis.fr/?doc=titre-sejour` | Votre photo de titre de séjour…   |
| `https://photopermis.fr/?doc=identite`     | Votre photo d'identité…           |
| `https://photopermis.fr/?doc=passeport`    | Votre photo de passeport…         |

Tous les autres paramètres (`gclid`, `gbraid`, `wbraid`, `utm_*`…) sont recopiés sur les liens vers l'app pour garder l'attribution.

## Suivi

- Google tag `GT-WK5G75WT` (qui alimente GA4 `G-6MEWEBX4GV`) et Google Ads `AW-17833343350` sur toutes les pages, linker vers `app.photopermis.fr`.
- Chaque clic sur un bouton vers l'app envoie `photo_cta_click` (mêmes paramètres qu'avant) + `cta_location` (`header`, `hero`, `documents`, `pricing`, `final`, `sticky`, `404`).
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
