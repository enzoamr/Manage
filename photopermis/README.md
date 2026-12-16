# photopermis.fr — page d'accueil

Landing page statique (HTML/CSS/JS sans dépendance) pour les campagnes Google Ads.
Tous les boutons mènent vers `https://app.photopermis.fr/step1?dt=<document>`.

## Contenu

```
index.html                  page complète (CSS et JS intégrés)
favicon.ico
assets/fonts/               Inter + Instrument Serif (auto-hébergées, licence OFL)
assets/img/                 logo, favicons, image de partage (og-image.png)
```

## Mise en ligne

Déposer le contenu du dossier à la racine de `photopermis.fr` (Cloudflare Pages, Netlify ou FTP chez l'hébergeur).
Le pied de page pointe vers `https://photopermis.fr/termes/` et `https://photopermis.fr/assistance/` :
ces pages existent sur le WordPress actuel ; si le WordPress est retiré, il faut les recréer.

## Aperçu en ligne (GitHub Pages)

Pour voir la page sans rien installer : dans GitHub, Settings → Pages → Source « Deploy from a branch »,
branche `claude/keen-davinci-0rt1sv`, dossier `/ (root)`. La page est alors servie sur
`https://enzoamr.github.io/Manage/photopermis/` et se met à jour à chaque push.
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

- Google tag `GT-WK5G75WT` (qui alimente GA4 `G-6MEWEBX4GV`) et Google Ads `AW-17833343350`, linker vers `app.photopermis.fr`.
- Chaque clic sur un bouton envoie `photo_cta_click` (mêmes paramètres qu'avant) + `cta_location` (`header`, `hero`, `documents`, `pricing`, `final`, `sticky`).
- Consent Mode v2 : tout est refusé par défaut jusqu'au choix dans le bandeau. Le choix est gardé 6 mois dans le cookie `pp_consent` posé sur `.photopermis.fr` (lisible aussi par l'app).

## Modifier

- Prix (11,99 €) : dans `index.html`, carte tarif (`price__amount` + `price__cur`), FAQ, sous le dernier bouton (`final__micro`) et données structurées (`11.99`). L'image de partage `assets/img/og-image.png` l'affiche aussi. Volontairement absent du haut de page et de la barre mobile.
- Textes des documents (titre, `dt` envoyé à l'app) : objet `window.PP_DOCS` dans `index.html`.
