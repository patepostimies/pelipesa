# Pelipesä – oma pelikirjasto

Staattinen, responsiivinen pelikirjasto. Mukana on pelattava Matopeli-esimerkki.

## Paikallinen testaus
Avaa `index.html` selaimessa. Kaikki pelit ovat tavallisia HTML/CSS/JavaScript-tiedostoja.

## Uuden pelin lisääminen
1. Luo kansio `games/uusi-peli/` ja lisää sinne `index.html` (sekä tarvittavat CSS/JS-tiedostot).
2. Lisää yksi tietue tiedostoon `games.js`:

```js
{ id:'uusi-peli', title:'Pelin nimi', category:'Toiminta', description:'Lyhyt kuvaus.', emoji:'🎯', url:'games/uusi-peli/' }
```

3. Julkaise päivitetyt tiedostot GitHubiin. GitHubiin yhdistetty Cloudflare Pages julkaisee muutokset automaattisesti.

## Julkaisu Cloudflare Pagesiin
- Luo GitHub-repositorio ja lisää tämän kansion sisältö sen juureen.
- Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
- Valitse repositorio. Framework preset: None; Build command: jätä tyhjäksi; Build output directory: `/` tai projektin juurikansio Cloudflaren käyttöliittymän ohjeen mukaan.
- Julkaisun jälkeen saat osoitteen muodossa `projektin-nimi.pages.dev`.

Sivusto on julkinen. Älä lisää repositorioon salasanoja, API-avaimia tai yksityisiä tietoja.
