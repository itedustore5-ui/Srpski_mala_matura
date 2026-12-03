# Lepljenje tekstova drugog dela

Dvanaest odlomaka drugog dela još nema telo. Zadaci uz njih **jesu uneti i
boduju se** — nedostaje samo tekst koji učenik čita. Ovo je uputstvo kako se
svaki od njih zalepi.

Razlog zašto nisu prepisani: duže doslovne odlomke iz objavljenih književnih
dela prekida filter sadržaja na strani modela. Kratki isečci prolaze, pa su
zadaci (koji citiraju po rečenicu-dve) uneti u celini.

## Gde se lepi

Jedan jedini fajl:

```
artifacts/api-server/src/data/texts.ts
```

U njemu svaki tekst koji čeka ima red:

```ts
    body: [ZA_LEPLJENJE],
```

Taj red se **zamenjuje** pasusima. Pošto taj red izgleda isto na dvanaest
mesta, **ne traži ga po broju reda** — brojevi se pomeraju čim zalepiš prvi
tekst. Traži `key: "..."` iz tabele ispod i zameni `body` odmah ispod njega.

### Primer — pre

```ts
  {
    key: "pupin-sa-pasnjaka",
    title: "Са пашњака до научењака",
    author: "Михаило Пупин",
    body: [ZA_LEPLJENJE],
    note: "Одломак: збирка, страна 174.",
  },
```

### Primer — posle

```ts
  {
    key: "pupin-sa-pasnjaka",
    title: "Са пашњака до научењака",
    author: "Михаило Пупин",
    body: [
      "Први пасус одломка, cela rečenica do kraja pasusa.",
      "Други пасус.",
      "Трећи пасус.",
    ],
  },
```

`note` posle lepljenja slobodno obriši — on je postojao samo zato da kaže gde
se tekst nalazi u zbirci. Može i da ostane, ništa ne kvari.

## Pravila koja moraju da se poštuju

1. **Jedan pasus = jedan string u nizu.** Ne lepi ceo odlomak kao jedan
   ogroman string — zadaci se pozivaju na pasuse, a na ekranu se svaki string
   prikazuje kao zaseban pasus.
2. **Prazan string `""` razdvaja celine** (strofe u pesmi, delove priče).
3. **Sve ćirilicom.** Nijedno latinično slovo ne sme da se provuče u srpski
   tekst — `verify:tekst` to hvata i obara proveru. Najčešće se provuku `a`,
   `e`, `o`, `j`, `c`, `p`, `x` jer izgledaju isto.
4. **Navodnici iz zbirke se zadržavaju** („ i ”), ne menjaj ih u `"`.
5. **Običan navodnik `"` unutar stringa mora da se izbegne** kao `\"`. Ako
   koristiš „ ” iz zbirke, ovaj problem i ne nastaje.
6. **`[...]` se zadržava** tamo gde ga zbirka ima — to je oznaka da je deo
   odlomka izostavljen i učenik treba da je vidi.
7. **Ništa ne skraćuj i ne prepričavaj.** Zadaci se pozivaju na konkretne
   rečenice; ako nestane rečenica, zadatak postaje nerešiv.

## Spisak — šta, odakle, za koje zadatke

Zbirka je skenirana sa pomakom: **strana u knjizi nije strana u PDF-u.** Do
strane 139 pomak je +2, posle 139 je +4 (jer strane 140–141 nedostaju u
skenu). U koloni „PDF” stoji strana koju treba otvoriti u `Srpski .pdf`.

| `key` | Naslov | Strana u zbirci | PDF | Zadaci | Na šta paziti |
|---|---|---|---|---|---|
| `gospodja-ministarka` | Госпођа министарка, Чин други, 10. сцена | 101–102 | **99–100** | 213–237 | Svaka replika je svoj string, zajedno sa imenom lica: `"ЖИВКА: ..."`. Didaskalije u zagradi ostaju u istom stringu u kom su. Poslednji red je `"(Оде.)"`. |
| `andric-svet-knjige` | Како сам улазио у свет књиге и књижевности | 110–111 | **108–109** | 238–249 | Pasus po pasus. |
| `dnevnik-ane-frank` | Дневник Ане Франк (четвртак, 2. март 1944) | 114 | **112** | 250–269 | **Brojevi pasusa 1–5 ostaju na početku stringa** (`"1. ..."`). Zadatak 250 traži od učenika da pokaže na pasus po broju; bez brojeva je nerešiv. |
| `kolumbar` | Колумбар | 119–120 | **117–118** | 270–288 | Priča ima dve celine razdvojene zvezdicom. Zadrži razdvajanje: `"",` pa `"*",` pa `"",` između njih. |
| `voda-domanovic` | Вођа | 135–137 | **133–135** | 317–337 | Najduži odlomak, tri strane. Zadaci 326–333 ionako nedostaju (vidi dole), ali tekst je potreban zbog 317–325 i 334–337. |
| `bajka-o-decaku-i-mesecu` | Бајка о дечаку и Месецу | 143–144 | **139–140** | 338–349 | Pasus po pasus. |
| `mali-radojica` | Мали Радојица | 147 | **143** | 350–365 | Narodna epska pesma, u zbirci **u dve kolone**. Prvo cela leva kolona, pa cela desna. **Jedan stih = jedan string.** |
| `pokoseno-polje` | Покошено поље | 155–156 | **151–152** | 366–381 | Pasus po pasus. |
| `nusic-autobiografija` | Аутобиографија (Предговор) | 162–163 | **158–159** | 382–397 | Dva odlomka pod naslovima **ПРЕДГОВОР** i **ШКОЛОВАЊЕ**. Naslove zadrži kao zasebne stringove, a između celina stavi `""`. |
| `pupin-sa-pasnjaka` | Са пашњака до научењака | 174 | **170** | 414–433 | Pasus po pasus. |
| `cinovnikova-smrt` | Чиновникова смрт | 180–181 | **176–177** | 434–441 | Dijalozi: svaka replika svoj string. |
| `vanjka` | Вањка | 184–185 | **180–181** | 442–450 | Pismo unutar priče je deo teksta, ne izdvajati ga. |

Tri teksta drugog dela **već stoje u celini** i njih ne diraj: *Потрага за
Старим Расом*, Илићев *Свети Сава* i Антићева *Одлука*.

## Posebno: zadatak 144

Ovaj ne ide u `texts.ts` nego u:

```
artifacts/api-server/src/data/questions/napredni-citanje.ts
```

Zadatak stoji **zakomentarisan** (oznake `/*` i `*/` okružuju ceo zadatak),
odmah posle zadatka 143. Zahtev, ponuđeni odgovori i tačni odgovori su već
upisani — nedostaje samo `passage`, koji sada glasi:

```ts
    passage: "ТЕКСТ 1 — ЗАЛЕПИТИ\n\nТЕКСТ 2 — ЗАЛЕПИТИ",
```

Treba:

1. Otvoriti zbirku na stranama **64–65** (PDF **62–63**).
2. Zameniti `passage` tako da sadrži oba odlomka, razdvojena sa `\n\n`, svaki
   sa svojim naslovom na početku:
   - Текст 1 — Михајло Пупин, *Са пашњака до научењака* (прилагођено), strana 64
   - Текст 2 — *Легенда о Светом Сави*, strana 65
3. **Ukloniti `/*` iznad i `*/` ispod zadatka**, da zadatak počne da postoji.

Posle toga zbirka ima 442 unetih zadataka umesto 441.

## Posle svakog lepljenja

```powershell
pnpm run typecheck
```

```powershell
pnpm --filter @workspace/api-server run verify:tekst
```

```powershell
pnpm --filter @workspace/api-server run verify:scoring
```

`verify:scoring` na kraju izlaza nabraja tekstove koji još čekaju. Taj spisak
treba da se skraćuje za po jedan posle svakog lepljenja. Kad ostane prazan,
drugi deo je potpun.

`verify:tekst` je tu zbog pravila 3 — on prijavi tačan red u kom se pomešala
ćirilica i latinica.

## Šta se ne može popraviti lepljenjem

Zadaci **326–333** (uz Домановићеву *Вођу*) stoje na stranama knjige 140–141,
a tih strana **nema u skenu** — brojevi u podnožju idu 139 → 142. Rešenja za
njih postoje na strani 216, ali bez teksta zahteva unos bi bio nagađanje. Za
njih je potreban potpuniji sken, ne lepljenje.
