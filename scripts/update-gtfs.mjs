// Actualiza el GTFS estático de ArroyoBus. Ejecutar desde la raíz del repo.
//   node scripts/update-gtfs.mjs                      descarga de api.arroyobus.net
//   node scripts/update-gtfs.mjs mi.zip               usa un zip tuyo
//   node scripts/update-gtfs.mjs carpeta/             usa una carpeta editada a mano
//   ... --hasta 20270630                              alarga la vigencia (calendar y feed_info)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";

const URL_GTFS = "https://api.arroyobus.net/gtfs-static.zip";
const args = process.argv.slice(2);
const i = args.indexOf("--hasta");
const hasta = i >= 0 ? args.splice(i, 2)[1] : null;
if (i >= 0 && !/^\d{8}$/.test(hasta ?? "")) throw new Error("--hasta necesita una fecha AAAAMMDD");
const source = args[0] ?? URL_GTFS;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "gtfs-"));
const dir = path.join(tmp, "gtfs");
fs.mkdirSync(dir);
let zip = path.join(tmp, "gtfs.zip");

if (/^https?:/.test(source)) {
  const res = await fetch(source, { cache: "no-store" });
  if (!res.ok) throw new Error(`Descarga fallida: HTTP ${res.status}`);
  fs.writeFileSync(zip, Buffer.from(await res.arrayBuffer()));
  execFileSync("unzip", ["-o", "-q", zip, "-d", dir]);
} else if (fs.statSync(source).isDirectory()) {
  fs.cpSync(source, dir, { recursive: true });
  zip = null;
} else {
  zip = path.resolve(source);
  execFileSync("unzip", ["-o", "-q", zip, "-d", dir]);
}

for (const f of ["agency", "stops", "routes", "trips", "stop_times", "calendar", "shapes"]) {
  if (!fs.existsSync(path.join(dir, `${f}.txt`))) throw new Error(`Falta ${f}.txt`);
}

// Cambia una columna de un CSV sencillo (sin comas dentro de los campos)
function setColumn(file, column, value) {
  const p = path.join(dir, file);
  if (!fs.existsSync(p)) return;
  const [head, ...rows] = fs.readFileSync(p, "utf8").trimEnd().split(/\r?\n/);
  const n = head.replace(/^\uFEFF/, "").split(",").indexOf(column);
  if (n < 0) return;
  const out = rows.map((r) => { const c = r.split(","); c[n] = value; return c.join(","); });
  fs.writeFileSync(p, [head, ...out].join("\r\n") + "\r\n");
}
if (hasta) {
  setColumn("calendar.txt", "end_date", hasta);
  setColumn("feed_info.txt", "feed_end_date", hasta);
  zip = null;
}

const read = (f) => fs.readFileSync(path.join(dir, f), "utf8").replace(/^\uFEFF/, "").trim().split(/\r?\n/).map((r) => r.split(","));
const [head, ...rows] = read("calendar.txt");
const end = rows.map((r) => r[head.indexOf("end_date")]).sort().at(-1);
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date()).replaceAll("-", "");
if (!end || end < today) throw new Error(`GTFS caducado (termina el ${end}). No se ha cambiado nada.`);

if (fs.existsSync(path.join(dir, "feed_info.txt"))) {
  const [h, r] = read("feed_info.txt");
  for (const col of ["feed_start_date", "feed_end_date"]) {
    const v = r?.[h.indexOf(col)];
    if (v && !/^\d{8}$/.test(v)) console.warn(`AVISO: ${col} mal escrito en feed_info.txt: ${v}`);
  }
}

if (!zip) {
  zip = path.join(tmp, "nuevo.zip");
  execFileSync("zip", ["-q", "-X", "-r", zip, "."], { cwd: dir });
}
if (path.resolve("public/GTFS_Static.zip") !== zip) fs.copyFileSync(zip, "public/GTFS_Static.zip");

const run = (...a) => execFileSync("node", a, { stdio: "inherit" });
run("scripts/gen-gtfs-data.mjs", dir);
run("scripts/gen-shapes.mjs");
run("scripts/gen-stop-slugs.mjs");
console.log(`GTFS actualizado, vigente hasta ${end}`);
