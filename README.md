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


## Ennätysjärjestelmä ja ylläpito

Backend-toteutus on tiedostossa `_worker.js`. Se tarvitsee Cloudflare Workerille D1-sidonnan nimellä `DB`, tietokannan skeeman tiedostosta `db/schema.sql`, sekä Worker-secrets-arvot `ADMIN_PASSWORD` ja `SESSION_SECRET`.

Cloudflare Dashboardissa:
1. Luo D1 Database nimellä `pelipesa-scores`.
2. Avaa D1:n Console ja suorita koko `db/schema.sql`-tiedoston SQL.
3. Avaa Worker > Settings > Bindings > Add > D1 database. Binding name: `DB`; valitse luotu tietokanta.
4. Avaa Worker > Settings > Variables and Secrets. Lisää salaisuudet `ADMIN_PASSWORD` (vahva oma salasana) ja `SESSION_SECRET` (pitkä satunnainen merkkijono, vähintään 32 merkkiä).
5. Tallenna ja käynnistä uusi deployment tarvittaessa.

Ylläpito: `/admin/`. Admin-salasanaa ei tallenneta GitHubiin. Älä koskaan lisää salaisuuksia lähdekoodiin.

Päivä lasketaan palvelimella aikavyöhykkeellä Europe/Helsinki. Päivän parhaat tulokset säilyvät arkistossa; julkinen päivätaulu vaihtuu automaattisesti keskiyöllä. All-time-taulu näyttää jokaisen nimimerkin parhaan tuloksen koko arkistosta.

Huomio: selainpelin pistemäärä lähetetään palvelimelle asiakkaalta. Tämä sopii rentoon yhteisöpeliin, mutta ei ole huijaussuojattu kilpailujärjestelmä. Nimimerkkejä ei varmenneta kirjautumisella.
