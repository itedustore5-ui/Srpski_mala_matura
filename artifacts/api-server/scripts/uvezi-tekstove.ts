import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Уноси тела одломака другог дела из обичних текстуалних фајлова у
 * `src/data/texts.ts`.
 *
 * Зашто овако, а не ручно у код: одломци се лепе из скениране збирке, па би
 * ручно уписивање у TypeScript значило и наводнике, и зарезе, и извртање
 * знака `"` — а свака од тих ситница руши build. Овде се лепи чист текст:
 * један ред = један пасус (или један стих), празан ред = размак између
 * целина. Скрипта сама пише исправан TypeScript.
 *
 * Покретање:
 *   pnpm --filter @workspace/api-server run uvezi-tekstove
 *
 * Без аргумената прави празне фајлове за све текстове који још чекају и
 * исписује шта је остало. Покренута поново, унеће оно што је у међувремену
 * залепљено. Текст који је већ унет се не дира.
 */

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const textsFile = path.join(root, "src/data/texts.ts");
const zadaciFile = path.join(root, "src/data/questions/napredni-citanje.ts");
const folder = path.join(root, "tekstovi");

const MARKER = "body: [ZA_LEPLJENJE],";

/** Стране у скенираном PDF-у, не у књизи — скен има помак (+2, па +4). */
const izvor: Record<string, { strane: string; pdf: string; napomena: string }> = {
  "gospodja-ministarka": {
    strane: "101–102",
    pdf: "99–100",
    napomena:
      "Свака реплика у свој ред, заједно са именом лица (ЖИВКА: ...). Дидаскалије у загради остају у истом реду. Последњи ред је (Оде.)",
  },
  "andric-svet-knjige": {
    strane: "110–111",
    pdf: "108–109",
    napomena: "Један пасус = један ред.",
  },
  "dnevnik-ane-frank": {
    strane: "114",
    pdf: "112",
    napomena:
      "ОБАВЕЗНО задржи бројеве пасуса 1–5 на почетку реда. Задатак 250 тражи од ученика да покаже на пасус по броју.",
  },
  kolumbar: {
    strane: "119–120",
    pdf: "117–118",
    napomena:
      "Прича има две целине раздвојене звездицом. Између њих остави празан ред, ред са звездицом, па опет празан ред.",
  },
  "voda-domanovic": {
    strane: "135–137",
    pdf: "133–135",
    napomena: "Најдужи одломак, три стране. Један пасус = један ред.",
  },
  "bajka-o-decaku-i-mesecu": {
    strane: "143–144",
    pdf: "139–140",
    napomena: "Један пасус = један ред.",
  },
  "mali-radojica": {
    strane: "147",
    pdf: "143",
    napomena:
      "Народна епска песма, у збирци у ДВЕ КОЛОНЕ. Прво цела лева колона, па цела десна. Један стих = један ред.",
  },
  "pokoseno-polje": {
    strane: "155–156",
    pdf: "151–152",
    napomena: "Један пасус = један ред.",
  },
  "nusic-autobiografija": {
    strane: "162–163",
    pdf: "158–159",
    napomena:
      "Два одломка, ПРЕДГОВОР и ШКОЛОВАЊЕ. Наслове задржи као засебне редове, а између целина остави празан ред.",
  },
  "pupin-sa-pasnjaka": {
    strane: "174",
    pdf: "170",
    napomena: "Један пасус = један ред.",
  },
  "cinovnikova-smrt": {
    strane: "180–181",
    pdf: "176–177",
    napomena: "Дијалози: свака реплика у свој ред.",
  },
  vanjka: {
    strane: "184–185",
    pdf: "180–181",
    napomena: "Писмо унутар приче је део текста, не издвајати га.",
  },
};

const zaglavlje = (key: string, naslov: string) => {
  const i = izvor[key];
  return [
    `# ${naslov}`,
    `#`,
    `# Збирка, стране ${i.strane}  →  у фајлу „Srpski .pdf“ отвори стране ${i.pdf}`,
    `# (скен има помак: страна у књизи није страна у PDF-у)`,
    `#`,
    `# ${i.napomena}`,
    `#`,
    `# ПРАВИЛА:`,
    `#   - један ред = један пасус (или један стих)`,
    `#   - празан ред између пасуса је у реду, не мења ништа`,
    `#   - два празна реда = видљив размак између целина`,
    `#   - све ћирилицом, ниједно латинично слово`,
    `#   - наводнике „ ” из збирке задржи, не мењај их`,
    `#   - [...] задржи тамо где га збирка има`,
    `#   - редови који почињу са # се не уносе, можеш их обрисати`,
    `#`,
    `# Залепи текст испод ове линије:`,
    ``,
  ].join("\n");
};

// ── Чишћење онога што се залепи заједно с текстом ─────────────────────────

/**
 * Латинична слова која изгледају исто као ћирилична. Ако се нађу у речи која
 * је иначе ћирилична, то није туђа реч него траг копирања — замењују се.
 * Свако друго латинично слово се пријављује, јер може бити и прави латинични
 * назив, а то људско око мора да види.
 */
const BLIZANCI: Record<string, string> = {
  a: "а", c: "с", e: "е", j: "ј", o: "о", p: "р", x: "х", y: "у",
  A: "А", B: "В", C: "С", E: "Е", H: "Н", J: "Ј", K: "К",
  M: "М", O: "О", P: "Р", T: "Т", X: "Х", Y: "У",
};

const CIRILICA = /[Ѐ-ӿ]/;
const LATINICA = /[A-Za-z]/;

const popravke: string[] = [];
const sumnjivo: string[] = [];
const izbaceniUvodi: string[] = [];

function ocistiRed(red: string, fajl: string, broj: number): string {
  // Збирка одломак штампа курзивом, а markdown курзив се залепи као звездице.
  // Ред који је сам звездица је раздвајач целина и он остаје.
  let r = red.replace(/^\\\*$/, "*");
  if (r !== "*") r = r.replace(/\*/g, "");

  // Мешана писма: реч по реч, да се не дира прави латинични назив.
  r = r
    .split(/(\s+)/)
    .map((rec) => {
      if (!CIRILICA.test(rec) || !LATINICA.test(rec)) return rec;
      const latinicna = rec.match(/[A-Za-z]/g) ?? [];
      if (latinicna.every((s) => s in BLIZANCI)) {
        const nova = rec.replace(/[A-Za-z]/g, (s) => BLIZANCI[s]);
        popravke.push(`${fajl}:${broj}  ${rec} → ${nova}`);
        return nova;
      }
      sumnjivo.push(`${fajl}:${broj}  ${rec}`);
      return rec;
    })
    .join("");

  return r.trim();
}

/** Уводна реченица збирке („Прочитај одломак… па одговори на задатке.”) није
 *  део књижевног текста — она уводи задатке, а њих ученик већ види. */
// `\b` се не ослања на ћирилицу (граница речи се рачуна само за A-Za-z0-9_),
// па се иза „Прочитај“ тражи размак.
const UVOD = /^Прочитај\s.*(задатке|задатака|захтеве|причу|песму)\.?$/;

// ── Читање залепљеног ─────────────────────────────────────────────────────
type Red = { tekst: string; broj: number };

const razvijeneTabele: string[] = [];

/**
 * Текст штампан у две колоне (нпр. народна песма) залепи се као markdown
 * табела, па се стихове леве и десне колоне нађу у истом реду. На страни се
 * чита цела лева колона па цела десна — овде се тако и развија.
 */
function razvijTabele(redovi: Red[], fajl: string): Red[] {
  const out: Red[] = [];
  let i = 0;
  while (i < redovi.length) {
    if (!redovi[i].tekst.startsWith("|")) {
      out.push(redovi[i++]);
      continue;
    }
    const blok: Red[] = [];
    while (i < redovi.length && redovi[i].tekst.startsWith("|")) blok.push(redovi[i++]);

    const celije = blok
      .map((r) => r.tekst.split("|").slice(1, -1).map((c) => c.trim()))
      .filter((r) => !r.every((c) => c === "" || /^-+$/.test(c)));
    const kolona = Math.max(1, ...celije.map((r) => r.length));
    const broj = blok[0].broj;

    for (let k = 0; k < kolona; k++) {
      for (const r of celije) {
        const c = r[k] ?? "";
        if (c !== "") out.push({ tekst: c, broj });
      }
    }
    razvijeneTabele.push(
      `${fajl}:${broj}  ${celije.length} реда × ${kolona} колоне → читано колона по колона`,
    );
  }
  return out;
}

function pasusi(sadrzaj: string, fajl = ""): string[] {
  const sirovi: Red[] = [];
  sadrzaj.split(/\r?\n/).forEach((r, i) => {
    if (r.trimStart().startsWith("#")) return;
    sirovi.push({ tekst: r.trim(), broj: i + 1 });
  });

  const out: string[] = [];
  let prazno = 0;
  let prviSadrzajni = true;

  for (const red of razvijTabele(sirovi, fajl)) {
    const r = red.tekst === "" ? "" : ocistiRed(red.tekst, fajl, red.broj);
    if (r === "") {
      prazno++;
      continue;
    }

    if (prviSadrzajni) {
      prviSadrzajni = false;
      if (UVOD.test(r)) {
        izbaceniUvodi.push(`${fajl}: ${r}`);
        prazno = 0;
        continue;
      }
    }

    // Један празан ред значи само нови пасус, а пасуси су ионако засебни
    // елементи низа — да се не уписује празан пасус на свака два реда.
    // Видљив размак између целина тражи два празна реда.
    if (prazno >= 2 && out.length) out.push("");
    prazno = 0;
    out.push(r);
  }

  while (out.length && out[out.length - 1] === "") out.pop();
  return out;
}

const kaoTs = (s: string) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

// ── Главни ток ────────────────────────────────────────────────────────────
fs.mkdirSync(folder, { recursive: true });

let texts = fs.readFileSync(textsFile, "utf8");
const uneto: string[] = [];
const cekaju: string[] = [];
const gotovi: string[] = [];

for (const key of Object.keys(izvor)) {
  const pocetak = texts.indexOf(`key: "${key}"`);
  if (pocetak === -1) {
    console.error(`Текст „${key}“ не постоји у texts.ts — прескачем.`);
    continue;
  }
  // Крај уноса: следећи `key: "` или крај низа. Маркер се тражи само унутар
  // тог опсега, да се не би заменио туђи.
  const sledeci = texts.indexOf('key: "', pocetak + 6);
  const kraj = sledeci === -1 ? texts.length : sledeci;
  const blok = texts.slice(pocetak, kraj);

  const naslov = blok.match(/title:\s*"([^"]+)"/)?.[1] ?? key;

  if (!blok.includes(MARKER)) {
    gotovi.push(naslov);
    continue;
  }

  const fajl = path.join(folder, `${key}.txt`);
  if (!fs.existsSync(fajl)) {
    fs.writeFileSync(fajl, zaglavlje(key, naslov), "utf8");
    cekaju.push(`${naslov}  →  tekstovi/${key}.txt  (PDF ${izvor[key].pdf})`);
    continue;
  }

  const telo = pasusi(fs.readFileSync(fajl, "utf8"), `${key}.txt`);
  if (telo.length === 0) {
    cekaju.push(`${naslov}  →  tekstovi/${key}.txt  (PDF ${izvor[key].pdf})`);
    continue;
  }

  // Репо је на Windows-у са CRLF; генерисани редови морају да прате фајл,
  // иначе унос умеша оба краја реда и цео фајл испадне измењен у git-у.
  const EOL = texts.includes("\r\n") ? "\r\n" : "\n";
  const zamena = ["body: [", ...telo.map((p) => `      ${kaoTs(p)},`), "    ],"].join(EOL);
  const noviBlok = blok.replace(MARKER, zamena);
  texts = texts.slice(0, pocetak) + noviBlok + texts.slice(kraj);
  uneto.push(`${naslov} — ${telo.filter((p) => p !== "").length} пасуса/стихова`);
}

if (uneto.length) fs.writeFileSync(textsFile, texts, "utf8");

// ── Задатак 144 ───────────────────────────────────────────────────────────
// Стоји закоментарисан у napredni-citanje.ts и чека два одломка. Раздвајају
// се редом који садржи само ---.
const fajl144 = path.join(folder, "zadatak-144.txt");
// `NL` стоји одвојено намерно: записан у истом реду, низ \\n\\n одмах испред
// ћирилице изгледа `verify:tekst` као реч „nТЕКСТ“ и обара проверу.
const NL = "\\n";
const PASSAGE_144 = `passage: "ТЕКСТ 1 — ЗАЛЕПИТИ${NL}${NL}ТЕКСТ 2 — ЗАЛЕПИТИ",`;
let zadaci = fs.readFileSync(zadaciFile, "utf8");
let poruka144 = "";

if (!zadaci.includes(PASSAGE_144)) {
  poruka144 = "Задатак 144: већ унет.";
} else if (!fs.existsSync(fajl144)) {
  fs.writeFileSync(
    fajl144,
    [
      `# Задатак 144 — два одломка која се упоређују`,
      `#`,
      `# Збирка, стране 64–65  →  у фајлу „Srpski .pdf“ отвори стране 62–63`,
      `#`,
      `# Текст 1 — Михајло Пупин, Са пашњака до научењака (прилагођено), страна 64`,
      `# Текст 2 — Легенда о Светом Сави, страна 65`,
      `#`,
      `# Одломке раздвој редом који садржи само три цртице: ---`,
      `# Остала правила иста као за остале текстове.`,
      `#`,
      `# Залепи испод:`,
      ``,
      `ТЕКСТ 1`,
      ``,
      ``,
      `---`,
      ``,
      `ТЕКСТ 2`,
      ``,
      ``,
    ].join("\n"),
    "utf8",
  );
  poruka144 = "Задатак 144: направљен tekstovi/zadatak-144.txt — чека лепљење.";
} else {
  const delovi = fs
    .readFileSync(fajl144, "utf8")
    .split(/\r?\n/)
    .filter((r) => !r.trimStart().startsWith("#"))
    .join("\n")
    .split(/^\s*---\s*$/m)
    .map((d) => pasusi(d, "zadatak-144.txt"));

  if (delovi.length !== 2 || delovi.some((d) => d.length < 2)) {
    poruka144 = "Задатак 144: фајл још није попуњен (треба два одломка, раздвојена са ---).";
  } else {
    const spojeno = delovi.map((d) => d.join("\\n")).join("\\n\\n");
    zadaci = zadaci.replace(PASSAGE_144, `passage: ${kaoTs(spojeno).replace(/\\\\n/g, "\\n")},`);

    // Укидање блок-коментара око задатка. Ознаке стоје саме у свом реду, али
    // фајл је CRLF — зато `\r?\n` свуда, а затварач се тражи по положају (од
    // `id: 144` надаље), не слепим обрасцем, да се не ухвати туђи `*/`.
    zadaci = zadaci.replace(
      /[ \t]*\/\/ ЗАДАТАК 144 ЈОШ НИЈЕ УНЕТ\.[\s\S]*?\r?\n[ \t]*\/\*\r?\n/,
      "",
    );
    zadaci = zadaci.replace(
      /[ \t]*\/\/ ЗАЛЕПИ ОВДЕ[\s\S]*?\(„Текст 1“\)\.\r?\n/,
      "",
    );
    const gdeJe144 = zadaci.indexOf("id: 144,");
    const zatvarac = zadaci.indexOf("*/", gdeJe144);
    if (gdeJe144 !== -1 && zatvarac !== -1) {
      const pocetakReda = zadaci.lastIndexOf("\n", zatvarac) + 1;
      const krajReda = zadaci.indexOf("\n", zatvarac) + 1;
      zadaci = zadaci.slice(0, pocetakReda) + zadaci.slice(krajReda);
    }

    fs.writeFileSync(zadaciFile, zadaci, "utf8");
    poruka144 = zadaci.includes("/*")
      ? "Задатак 144: унет, али блок-коментар НИЈЕ скинут — провери ручно."
      : "Задатак 144: унет и откоментарисан.";
  }
}

// ── Извештај ──────────────────────────────────────────────────────────────
if (izbaceniUvodi.length) {
  console.log(`Избачена уводна реченица збирке (${izbaceniUvodi.length}) — уводи задатке, није део текста:`);
  for (const u of izbaceniUvodi) console.log(`  ${u}`);
  console.log("");
}
if (razvijeneTabele.length) {
  console.log(`Развијене табеле из две колоне (${razvijeneTabele.length}):`);
  for (const t of razvijeneTabele) console.log(`  ${t}`);
  console.log("");
}
if (popravke.length) {
  console.log(`Исправљена мешана писма (${popravke.length}):`);
  for (const p of popravke) console.log(`  ${p}`);
  console.log("");
}
if (sumnjivo.length) {
  console.log(`ПРОВЕРИ РУЧНО — латиница коју нисам смео сам да мењам (${sumnjivo.length}):`);
  for (const s of sumnjivo) console.log(`  ${s}`);
  console.log("");
}
if (uneto.length) {
  console.log("Унето:");
  for (const u of uneto) console.log(`  ${u}`);
  console.log("");
}
if (gotovi.length) console.log(`Већ унетих текстова: ${gotovi.length}.`);
if (cekaju.length) {
  console.log(`\nЧека лепљење (${cekaju.length}):`);
  for (const c of cekaju) console.log(`  ${c}`);
  console.log(`\nФајлови су у: ${folder}`);
} else {
  console.log("Сви текстови другог дела су унети.");
}
console.log(poruka144);

console.log("\nПосле уноса обавезно:");
console.log("  pnpm run typecheck");
console.log("  pnpm --filter @workspace/api-server run verify:tekst");
console.log("  pnpm --filter @workspace/api-server run verify:scoring");
