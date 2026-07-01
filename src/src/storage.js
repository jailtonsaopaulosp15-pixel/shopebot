// src/storage.js
// Guarda quais ofertas já foram postadas para não repetir (arquivo JSON simples)

const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "data", "postadas.json");

function ensureDb() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DB_PATH)) fs.writeFileSync(DB_PATH, JSON.stringify([]));
}

function getPosted() {
  ensureDb();
  return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
}

function markPosted(id) {
  ensureDb();
  const posted = getPosted();
  posted.push({ id, date: new Date().toISOString() });
  // mantém só os últimos 500 registros pra não crescer pra sempre
  const trimmed = posted.slice(-500);
  fs.writeFileSync(DB_PATH, JSON.stringify(trimmed, null, 2));
}

function alreadyPosted(id) {
  const posted = getPosted();
  return posted.some((p) => p.id === id);
}

module.exports = { getPosted, markPosted, alreadyPosted };
