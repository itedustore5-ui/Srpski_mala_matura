# CLAUDE.md

Uputstvo za rad na ovom repozitorijumu.

## Šta je ovo

Aplikacija za pripremu **završnog ispita iz srpskog jezika i književnosti**
(mala matura). Sadržaj je prepisan iz *Zbirke zadataka iz srpskog jezika i
književnosti za završni ispit u osnovnom obrazovanju i vaspitanju*, izdanje
Zavoda za vrednovanje kvaliteta obrazovanja i vaspitanja za školsku 2025/2026.
godinu (skenirani PDF stoji u korenu repoa; nije u gitu — vidi `.gitignore`).

Struktura aplikacije prati strukturu zbirke:

```
Prvi deo   → osnovni / srednji / napredni nivo
               └ 4 oblasti: čitanje · pisano izražavanje · gramatika · književnost
Drugi deo  → odabrani tekstovi + zadaci uz njih
Testovi iz prethodnih godina → zaseban modul (exam_key ≠ NULL)
```

Prioritet je tačnost podataka. Greška u prikazu je neprijatna; netačan tačan
odgovor uči učenika pogrešno pred ispit koji polaže jednom.

## Odakle dolaze tačni odgovori

**Isključivo iz odeljka РЕШЕЊА na kraju zbirke (PDF strane 184–221), nikad iz
označenih kružića u samom zadatku.** Primerak iz kojeg je građa prepisana je
popunjen — nečiji rešeni primerak — i na više mesta pogrešno označen (kod
zadatka 3 lirska pesma je označena kao naučni stil).

Poznata greška u samoj zbirci: pod rešenjem **23** stoji „епитети и
персонификација“, što je odgovor na zadatak 70, a ne na zadatak 23. Odgovor za
23 je izveden iz pravopisnog pravila i to je zabeleženo u komentaru uz zadatak.

Stanje prepisivanja se vidi iz `verify:scoring` — ispisuje broj zadataka po
nivou i oblasti.

## Komande

```bash
pnpm install
pnpm run typecheck
pnpm run build
```

Iz `artifacts/api-server`, ili sa `pnpm --filter @workspace/api-server run <x>`:

| Komanda | Šta radi |
|---|---|
| `verify:scoring` | proverava sve zadatke: strukturu, bodovanje i da tačan odgovor ne curi ka klijentu |
| `verify:exams` | isto za testove sa prethodnih završnih ispita + zbir poena |
| `verify:study` | nacrt studije: latinski kvadrat, veličine grupa, forme, pravila izvoza |
| `verify:tekst` | da nijedan tekst u kodu ne meša ćirilicu i latinicu |
| `probni-prolaz` | ceo tok kroz pokrenut server, kao pravi ispitanici; briše za sobom |
| `migrate` | primenjuje SQL migracije iz `lib/db/migrations/` |
| `seed` | prvi admin nalog (`ADMIN_INITIAL_PASSWORD`) |
| `reset-password <korisnik>` | promena lozinke (`NEW_PASSWORD`); bez argumenta lista naloge |
| `uvezi-tekstove` | unosi odlomke drugog dela iz `tekstovi/*.txt` u `texts.ts` |
| `backup` | sve tabele u lokalni folder; pokreće se posle svakog merenja |

Pre commit-a uvek:

```bash
pnpm run typecheck
pnpm --filter @workspace/api-server run verify:scoring
pnpm --filter @workspace/api-server run verify:exams
pnpm --filter @workspace/api-server run verify:tekst
```

Pre merenja još i `verify:study` i `probni-prolaz` (traži pokrenut server).

Skripte čitaju `.env` iz korena repoa (`src/lib/load-env.ts`).

## Struktura

```
artifacts/api-server/     Express 5, Drizzle, HMAC-SHA256 tokeni
  src/data/types.ts         model zadatka (8 tipova) i oblasti
  src/data/questions/       zadaci, jedan fajl po nivou i oblasti
  src/data/texts.ts         odabrani tekstovi drugog dela
  src/data/exams/           testovi sa prethodnih završnih ispita
  src/lib/scoring.ts        bodovanje vežbanja + sanitizacija
  src/lib/exam-scoring.ts   bodovanje ispita (delimični poeni)
  src/lib/study.ts          faze, grane, rotacija formi, ko sme šta
  src/lib/attempt-items.ts  upis rezultata po zadatku
  src/lib/csv.ts            izvoz: BOM, broj kolona, neutralizacija formula
  src/routes/               auth, quiz, exams, admin, research, export, health
  scripts/                  verify:*, migrate, seed, backup
artifacts/srpski-kviz/    React 19 + Vite, App.tsx + pages/
  public/images/            prilozi uz zadatke (plakat, obrazac, rečnik)
lib/db/                   Drizzle šema + SQL migracije
docs/DEPLOY.md            Render + Postgres, korak po korak
docs/ISTRAZIVANJE.md      aplikacija kao instrument merenja — pročitati pre
                          diranja faza, rotacije ili izvoza
docs/SABLON-CLAUDE.md     isti pristup za drugi predmet (biologija, istorija,
                          geografija) — kopira se u novi repo kao CLAUDE.md
```

## Tipovi zadataka

`single`, `multi`, `fill`, `match`, `order`, `tf`, `pick`, `open`.

- `pick` pokriva sve „подвуци / обој кружиће испод“ zadatke: tekst je isečen na
  žetone (reči, glasove ili rečenice), učenik bira podskup.
- `open` su zadaci pisanog izražavanja i tumačenja. **Server ih ne boduje** i ne
  ulaze u zbir — posle predaje se prikazuje model odgovora iz zbirke. Automatsko
  bodovanje slobodnog teksta bilo bi nagađanje koje kvari statistiku.
- Zadaci povezivanja u kojima je jedan naslov „višak“ dobijaju u desnoj koloni
  stavku „није ниједан од наведених“.

## Pravila koja se ne krše

**Tačni odgovori ne izlaze sa servera pre nego što učenik odgovori.**
`sanitizeQuestion` gradi odgovor polje po polje (nikad `{...q}`), a
`revealQuestion` se šalje tek u odgovoru na predaju. `verify:scoring` proverava
da nijedno polje sa tačnim odgovorom nije u sanitizovanom objektu — ako dodaješ
polje u model zadatka, dopuni i tu listu.

**Svaka ruta koja vraća tačan odgovor mora imati istu proveru prava.**
`POST /check` je dugo stajao bez provere grane dok su je `/questions` i
`/attempts` imali — kontrolna grana je mogla da prođe kroz sve brojeve zadataka
i pročita celo rešenje, čime bi dobila isti tretman kao eksperimentalna. Kad
dodaješ rutu, pitaj se vraća li nešto što se ne sme videti unapred.

**Server je jedini koji boduje.** Klijent ne računa tačnost ni za prikaz.

**Nivo i oblast se čitaju iz zbirke, ne iz tela zahteva.** Server ih uzima sa
prvog zadatka u predaji i proverava da svi ostali pripadaju istom skupu — inače
bi učenik svoj rezultat upisao u bilo koju oblast.

**Vežbanje i ispit se ne mešaju.** Razlikuju se po `exam_key` (`NULL` =
vežbanje). Bodovanje im je različito (0/1 po zadatku naspram delimičnih poena),
pa je prosek preko oba besmislen.

**Migracije su idempotentne** (`IF NOT EXISTS`). Nova ide kao
`lib/db/migrations/000N_ime.sql`, uz izmenu Drizzle šeme.

**Kad se učenje i merenje sukobe, prednost ima merenje.** Aplikacija je i alat
za učenje i instrument istraživanja. Loš prikaz se popravi sutra; pogrešno
prikupljen podatak se ne popravlja nikad, jer ispitanik kroz prvo merenje
prolazi samo jednom. Detalji u `docs/ISTRAZIVANJE.md`.

**Fazu, formu i pravo pristupa određuje server, nikad telo zahteva.** Inače bi
učenik svoj rad proglasio kojom hoće fazom, uzeo tuđu formu ili ponavljao test
dok ne ispadne dobro. Skrivanje dugmeta nije zaštita — provera stoji na samoj
putanji (`canPractice`, `canMeasure` u `src/lib/study.ts`).

**`attempt_items` se piše uz svaki pokušaj.** Iz pokušaja se zna koliko je neko
znao, odatle šta je znao — a to se naknadno ne može rekonstruisati.

Pri **vežbanju** se upisuju samo zadaci koje je učenik stvarno uradio: iz
vežbanja se izlazi kad se hoće, pa bi neurađeni ušli kao `is_correct = false` i
oborili izračunatu težinu stavke. Na **ispitu** se upisuju svi — tamo prazan
odgovor jeste netačan.

**Brisanje naloga kaskadno briše i sve pokušaje i `attempt_items`.** Zato
`DELETE /admin/users/:id` odbija da obriše samog sebe, poslednjeg aktivnog
admina i svakog ko je upisan u studiju.

**Izmišljeni testovi se ne unose.** Lista testova sa prethodnih ispita stoji
prazna dok se ne unesu zvanični — učeniku bi izmišljen test delovao kao
original. Uneto je pet zvaničnih ZVKOV testova (2022–2026), svaki 20 zadataka i
20 poena; forme A, B i C studije vezane su za 2024, 2023. i 2022.

## Zamke na koje se već naletelo

- **Nepoznata putanja pod `/api` mora da vrati JSON 404.** Bez toga je hvata
  `app.get("/{*path}")` i vraća `index.html` sa statusom 200: klijent dobije
  HTML, `response.json()` pukne, a u interfejsu se pojavi „Дошло је до грешке“
  umesto jasnog 404. Zbog toga je provera zdravlja u `probni-prolaz` dugo
  „prolazila“ iako je zvala nepostojeću putanju (`/health` umesto `/healthz`).
- **Rezultat po oblasti se ne čita iz jednog pokušaja.** Oblasti se vežbaju
  odvojeno, pa „najbolji ukupni“ pokušaj po pravilu ne sadrži traženu oblast.
  Zato svaki pokušaj nosi `level` i `area`, a najbolji se traži među pokušajima
  te oblasti.
- **Kružići u skeniranoj zbirci nisu pouzdani** — vidi gore.
- **Skenirani PDF nema tekstualni sloj.** `pdftotext` vraća praznu stranu;
  strane se moraju renderovati u sliku (PyMuPDF) i čitati vizuelno.
- **Lokalni build iz Git Basha traži `MSYS_NO_PATHCONV=1`.** Git Bash pretvara
  `BASE_PATH=/` u Windows putanju, pa Vite u `index.html` upiše
  `src="/Program Files/Git/assets/..."`. Stranica je onda bela, a u konzoli
  stoji „Expected a JavaScript-or-Wasm module script… MIME type text/html“ —
  server na tu putanju vrati `index.html`. Na Renderu (Linux) toga nema.
- **Vite dodaje `crossorigin`** na `<script>` i `<link>`, pa browser šalje
  `Origin` i za fajlove sa istog domena.
- **pnpm-workspace isključuje platforme osim linux-x64 i win32-x64.** Win32-x64
  je bio isključen i on, pa se lokalno ništa nije pokretalo (`@esbuild/win32-x64
  could not be found`); vraćen je za esbuild, rollup, lightningcss i oxide.

## Konvencije

- **Sav tekst u aplikaciji je srpski, ćirilica.** Bez mešanja pisama.
- Poređenje slobodno upisanih odgovora **ne izjednačava ćirilicu i latinicu** —
  na završnom ispitu se piše ćirilicom.
- **Komentari objašnjavaju *zašto*, ne *šta*.**
- Imena promenljivih i baze su engleska/latinična; samo tekst za korisnika je
  ćirilica.
- Poruke commit-a: prvi red šta, telo zašto — na srpskom.

## Šta ne dirati bez razloga

- Brojeve zadataka — to su brojevi iz zbirke i upisani su u već sačuvane
  pokušaje.
- `SESSION_SECRET` — promena odjavljuje sve korisnike.
- Ništa što menja bodovanje pošto učenici počnu da rade.

## Otvoreno

- `quiz_users.password_plain` čuva lozinku u čitljivom obliku da bi je nastavnik
  video u admin panelu. Učenici su maloletni; ako aplikacija izađe iz lokalne
  upotrebe, ovo treba ukloniti zajedno sa prikazom lozinke.
- `quiz_users.quiz_once` i `never_expires` se prenose kroz šemu, admin rute i
  klijentske tipove, ali ih **nijedna ruta ne proverava** i u interfejsu nemaju
  kontrolu. Ono što je `quiz_once` trebalo da radi sada radi nacrt studije
  (jedan pokušaj po fazi, `denyMeasurement`). Kolone su bezopasne pa nisu
  uklanjane — u novom repou ih ne prenositi.
