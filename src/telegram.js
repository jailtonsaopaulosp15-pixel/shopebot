// src/telegram.js
// Posta ofertas formatadas em um canal/grupo do Telegram usando o Bot API

async function postOfferToTelegram(offer) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    throw new Error(
      "TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID não configurados no .env"
    );
  }

  const desconto = offer.commissionRate
    ? `💰 Comissão: ${(Number(offer.commissionRate) * 100).toFixed(1)}%`
    : "";

  const caption = [
    `🔥 *${escapeMarkdown(offer.offerName || "Oferta Shopee")}*`,
    desconto,
    "",
    `👉 ${offer.offerLink}`,
  ]
    .filter(Boolean)
    .join("\n");

  const url = `https://api.telegram.org/bot${token}/sendPhoto`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      photo: offer.imageUrl,
      caption,
      parse_mode: "Markdown",
    }),
  });

  const data = await res.json();

  if (!data.ok) {
    // fallback: se a imagem falhar, manda só texto
    const fallback = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: caption,
          parse_mode: "Markdown",
        }),
      }
    );
    const fbData = await fallback.json();
    if (!fbData.ok) {
      throw new Error(`Erro ao postar no Telegram: ${JSON.stringify(fbData)}`);
    }
  }
}

function escapeMarkdown(text) {
  return text.replace(/([_*[\]()~`>#+\-=|{}.!])/g, "\\$1");
}

module.exports = { postOfferToTelegram };
