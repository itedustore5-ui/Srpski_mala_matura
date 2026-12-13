# Lepljenje tekstova drugog dela

Dvanaest odlomaka drugog dela još nema telo. Zadaci uz njih **jesu uneti i
boduju se** — nedostaje samo tekst koji učenik čita.

Razlog zašto nisu prepisani: duže doslovne odlomke iz objavljenih književnih
dela prekida filter sadržaja na strani modela. Kratki isečci prolaze, pa su
zadaci (koji citiraju po rečenicu-dve) uneti u celini.

**U kod se ne dira ništa.** Tekst se lepi u obične `.txt` fajlove, a skripta ga
sama unese u `texts.ts` — sa svim navodnicima, zarezima i izvrtanjem znaka `"`
kako treba.

## Postupak

### 1. Napravi prazne fajlove (već su napravljeni)

```powershell
pnpm --filter @workspace/api-server run uvezi-tekstove
```

Bez ičega zalepljenog, skripta napravi `artifacts/api-server/tekstovi/` sa po
jednim fajlom za svaki tekst koji čeka i ispiše spisak. Svaki fajl u zaglavlju
već kaže koju stranu PDF-a da otvoriš i na šta kod tog teksta treba paziti.

### 2. Zalepi tekst

Otvori fajl, otvori zbirku na strani koju zaglavlje navodi, i zalepi ispod
linije `# Залепи текст испод ове линије:`.

- **jedan red = jedan pasus** (ili jedan stih)
- **prazan red = razmak između celina**
- redovi koji počinju sa `#` se ne unose
- sve ćirilicom, nijedno latinično slovo
- navodnike „ ” iz zbirke zadrži, ne menjaj ih u `"`
- `[...]` zadrži tamo gde ga zbirka ima
- ništa ne skraćuj — zadaci se pozivaju na konkretne rečenice

### 3. Pokreni unos

```powershell
pnpm --filter @workspace/api-server run uvezi-tekstove
```

Unosi samo ono što je u međuvremenu zalepljeno; već unet tekst ne dira. Možeš
je pokretati posle svakog fajla ili jednom na kraju.

### 4. Proveri

```powershell
pnpm run typecheck
```

```powershell
pnpm --filter @workspace/api-server run verify:tekst
```

```powershell
pnpm --filter @workspace/api-server run verify:scoring
```

`verify:tekst` prijavi tačan red u kom se pomešala ćirilica i latinica —
najčešće se provuku `a`, `e`, `o`, `j`, `c`, jer izgledaju isto.
`verify:scoring` na kraju izlaza nabraja tekstove koji još čekaju; taj spisak
treba da se skraćuje. Kad ostane prazan, drugi deo je potpun.

## Spisak — šta, odakle, za koje zadatke

Zbirka je skenirana sa pomakom: **strana u knjizi nije strana u PDF-u.** Do
strane 139 pomak je +2, posle 139 je +4 (strane 140–141 nedostaju u skenu). U
koloni „PDF” stoji strana koju treba otvoriti u `Srpski .pdf`.

| Fajl u `tekstovi/` | Naslov | Zbirka | **PDF** | Zadaci | Na šta paziti |
|---|---|---|---|---|---|
| `gospodja-ministarka.txt` | Госпођа министарка, Чин други, 10. сцена | 101–102 | **99–100** | 213–237 | Svaka replika u svoj red, zajedno sa imenom lica (`ЖИВКА: ...`). Didaskalije u zagradi ostaju u istom redu. Poslednji red je `(Оде.)` |
| `andric-svet-knjige.txt` | Како сам улазио у свет књиге и књижевности | 110–111 | **108–109** | 238–249 | Pasus po pasus. |
| `dnevnik-ane-frank.txt` | Дневник Ане Франк (четвртак, 2. март 1944) | 114 | **112** | 250–269 | **Brojevi pasusa 1–5 ostaju na početku reda.** Zadatak 250 traži od učenika da pokaže na pasus po broju; bez brojeva je nerešiv. |
| `kolumbar.txt` | Колумбар | 119–120 | **117–118** | 270–288 | Dve celine razdvojene zvezdicom. Između njih: prazan red, red sa `*`, prazan red. |
| `voda-domanovic.txt` | Вођа | 135–137 | **133–135** | 317–337 | Najduži odlomak, tri strane. |
| `bajka-o-decaku-i-mesecu.txt` | Бајка о дечаку и Месецу | 143–144 | **139–140** | 338–349 | Pasus po pasus. |
| `mali-radojica.txt` | Мали Радојица | 147 | **143** | 350–365 | Pesma je u zbirci **u dve kolone**: prvo cela leva, pa cela desna. Jedan stih = jedan red. |
| `pokoseno-polje.txt` | Покошено поље | 155–156 | **151–152** | 366–381 | Pasus po pasus. |
| `nusic-autobiografija.txt` | Аутобиографија (Предговор) | 162–163 | **158–159** | 382–397 | Dva odlomka, **ПРЕДГОВОР** i **ШКОЛОВАЊЕ**. Naslove zadrži kao zasebne redove, između celina prazan red. |
| `pupin-sa-pasnjaka.txt` | Са пашњака до научењака | 174 | **170** | 414–433 | Pasus po pasus. |
| `cinovnikova-smrt.txt` | Чиновникова смрт | 180–181 | **176–177** | 434–441 | Dijalozi: svaka replika u svoj red. |
| `vanjka.txt` | Вањка | 184–185 | **180–181** | 442–450 | Pismo unutar priče je deo teksta, ne izdvajati ga. |

Tri teksta drugog dela **već stoje u celini** i njih ne diraj: *Потрага за
Старим Расом*, Илићев *Свети Сава* i Антићева *Одлука*.

## Zadatak 144

Ide u isti folder, fajl `tekstovi/zadatak-144.txt`, ali radi malo drukčije: tu
su **dva odlomka koja se porede**, razdvojena redom koji sadrži samo `---`.

- Текст 1 — Михајло Пупин, *Са пашњака до научењака* (прилагођено), zbirka 64, **PDF 62**
- Текст 2 — *Легенда о Светом Сави*, zbirka 65, **PDF 63**

Zadatak sada stoji zakomentarisan u
`src/data/questions/napredni-citanje.ts`; kad se fajl popuni, skripta unese
odlomke **i skine komentar**, pa zbirka ima 442 unetih zadataka umesto 441.

## Ručno, ako zatreba

Skripta samo zamenjuje red `body: [ZA_LEPLJENJE],` u
`artifacts/api-server/src/data/texts.ts`. Isto se može i rukom — naći
`key: "..."` i zameniti `body` nizom stringova, jedan string po pasusu. Pošto
taj red izgleda isto na dvanaest mesta, traži ga po `key`, ne po broju reda.
