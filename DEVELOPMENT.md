# dthrcrpz.dev

My portfolio. One page, built with [Astro](https://astro.build), plain CSS and a few tiny scripts. No UI framework.

## Run it

```sh
npm install
npm run dev
```

## Contact form

The form posts straight to EmailJS. Copy `.env.example` to `.env` and fill in the service id, template id and public key before building, otherwise sending just shows the error message.

## Tests

```sh
npm test
```

Builds the site and checks the output (fonts, meta, js size, a11y bits) plus the small helper scripts.

## Deploy

Firebase Hosting serves `dist/`. Building also rewrites the Content-Security-Policy in `firebase.json` to match the inline scripts and styles, so always build before deploying and commit that change.

```sh
npm run build
firebase deploy
```
