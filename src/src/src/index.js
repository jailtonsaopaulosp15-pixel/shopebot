// src/index.js
require("dotenv").config();
const cron = require("node-cron");
const { getOffers } = require("./shopee");
const { postOfferToTelegram } = require("./telegram");
const { alreadyPosted, markPosted } = require("./storage");

const KEYWORD = process.env.SHOPEE_KEYWORD || ""; // ex: "eletronicos", "casa", deixe vazio p/ geral
const MAX_POSTS_PER_RUN = Number(process.env.MAX_POSTS_PER_RUN || 3);

async function runOnce() {
  console.log(`[${new Date().toLocaleString("pt-BR")}] Buscando ofertas...`);

  try {
    const { nodes: offers } = await getOffers({ keyword: KEYWORD, limit: 20 });

    const novas = offers.filter(
      (o) => !alreadyPosted(o.offerLink) && o.commissionRate > 0
    );

    if (novas.length === 0) {
      console.log("Nenhuma oferta nova encontrada.");
      return;
    }

    const paraPostar = novas.slice(0, MAX_POSTS_PER_RUN);

    for (const offer of paraPostar) {
      await postOfferToTelegram(offer);
      markPosted(offer.offerLink);
      console.log(`✅ Postado: ${offer.offerName}`);
      // pequena pausa entre posts pra não parecer spam
      await new Promise((r) => setTimeout(r, 3000));
    }
  } catch (err) {
    console.error("❌ Erro no ciclo:", err.message);
  }
}

// Agenda: roda a cada 2 horas (ajuste no .env com CRON_SCHEDULE se quiser)
const schedule = process.env.CRON_SCHEDULE || "0 */2 * * *";

console.log(`🤖 Robô de ofertas Shopee iniciado. Agenda: "${schedule}"`);
runOnce(); // roda uma vez imediatamente ao iniciar

cron.schedule(schedule, runOnce);
