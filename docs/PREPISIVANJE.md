# Stanje prepisivanja zbirke

Zbirka ima **450 zadataka** i **svih 450 je uneto**, zajedno sa svim odlomcima
drugog dela. Tačan broj u svakom trenutku ispisuje `verify:scoring`, po nivou i
oblasti:

```bash
pnpm --filter @workspace/api-server run verify:scoring
```

## Kako se zadatak prepisuje

1. Tekst zadatka sa strane iz `Srpski .pdf` (skeniran, bez tekstualnog sloja —
   strane se renderuju u sliku i čitaju vizuelno).
2. **Tačan odgovor isključivo iz odeljka REŠENJA** (PDF strane 184–221), nikad
   iz označenih kružića u samom zadatku — primerak je rešen i mestimično
   pogrešno označen.
3. Zadatak ide u `src/data/questions/<nivo>-<oblast>.ts` (prvi deo) ili u
   `questions/drugi-deo.ts` (uz tekst), sa brojem koji ima u zbirci.
4. Prilozi (plakat, obrazac, rečnik) se seku iz PDF-a u
   `artifacts/srpski-kviz/public/images/zadatak-NNN.png`.

## Odlomci drugog dela — kako su ušli

Pisanje dužih doslovnih odlomaka iz objavljenih književnih dela prekidao je
filter sadržaja na strani modela; kratki isečci prolaze, pa su zadaci (koji
citiraju po rečenicu-dve) uneti odmah, a odlomci su morali drugim putem.

Rešenje je skripta `uvezi-tekstove`: tekst se lepi u obične `.txt` fajlove u
`artifacts/api-server/tekstovi/`, a skripta ga unese u `texts.ts` kao ispravan
TypeScript. Usput sama ispravlja ono što se zalepi zajedno sa tekstom —
markdown kurziv, dvokolonske tabele, latinična slova koja izgledaju kao
ćirilična, i uvodnu rečenicu zbirke („Прочитај одломак… па одговори“), koja
uvodi zadatke a nije deo književnog teksta.

Postupak je opisan u [LEPLJENJE-TEKSTOVA.md](LEPLJENJE-TEKSTOVA.md). Isto važi
i za zadatak 144, čija su dva odlomka ušla istim putem.

## Zadaci 326–333 — strane kojih nema u skenu

Skeniranje nije potpuno. Brojevi strana u podnožju idu 139 → **142** i
187 → **189**, pa u PDF-u nema strana 140–141 (zadaci 326–333 uz Domanovićevu
*Vođu*) ni strane 188 (prazna/pregradna pre odeljka REŠENJA).

Zadaci 326–333 su na kraju uneti sa **fotografija te dve strane**. Tačni
odgovori ni tu nisu uzimani sa fotografije — primerak je rešen — nego iz
odeljka REŠENJA na strani 216, koji u skenu postoji. Kod zadatka 326 se to i
isplatilo: po normi iza zatvorenih navodnika dolazi zapeta, pa tačan odgovor
nije onaj koji deluje očekivano.

Ako nekad zatreba još koja strana, pomak je: **strana u knjizi = strana u PDF-u
+ 2** do strane 139, **+ 4** od 142 do 187, i **+ 5** od 189 nadalje.

## Posle svake dopune

```bash
pnpm run typecheck
pnpm --filter @workspace/api-server run verify:scoring
```
