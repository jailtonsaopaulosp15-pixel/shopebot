// src/shopee.js
// Integração com a Shopee Affiliate Open API (GraphQL) - endpoint Brasil
// Docs base: https://open-api.affiliate.shopee.com.br/graphql

const crypto = require("crypto");

const ENDPOINT = "https://open-api.affiliate.shopee.com.br/graphql";

/**
 * Gera o header de autenticação exigido pela Shopee:
 * Authorization: SHA256 Credential={AppId}, Timestamp={Timestamp}, Signature={Signature}
 * Signature = SHA256(AppId + Timestamp + Payload + Secret)
 */
function buildAuthHeader(appId, secret, payload) {
  const timestamp = Math.floor(Date.now() / 1000);
  const raw = `${appId}${timestamp}${payload}${secret}`;
  const signature = crypto.createHash("sha256").update(raw).digest("hex");
  return {
    timestamp,
    header: `SHA256 Credential=${appId}, Timestamp=${timestamp}, Signature=${signature}`,
  };
}

async function shopeeGraphQL(query, variables = {}) {
  const appId = process.env.SHOPEE_APP_ID;
  const secret = process.env.SHOPEE_SECRET;

  if (!appId || !secret) {
    throw new Error(
      "SHOPEE_APP_ID / SHOPEE_SECRET não configurados no .env"
    );
  }

  const body = { query, variables };
  const payload = JSON.stringify(body);
  const { header } = buildAuthHeader(appId, secret, payload);

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: header,
    },
    body: payload,
  });

  const data = await res.json();

  if (data.errors) {
    throw new Error(
      `Erro na API Shopee: ${JSON.stringify(data.errors)}`
    );
  }

  return data.data;
}

/**
 * Busca ofertas/campanhas gerais da Shopee (promoções, flash sales, coleções).
 * Já vem com o link de afiliado pronto no campo offerLink.
 *
 * @param {Object} opts
 * @param {string} opts.keyword - palavra-chave para filtrar (ex: "eletronicos")
 * @param {number} opts.page
 * @param {number} opts.limit
 */
async function getOffers({ keyword = "", page = 1, limit = 20 } = {}) {
  const query = `
    query GetOffers($keyword: String, $page: Int, $limit: Int) {
      shopeeOfferV2(keyword: $keyword, sortType: 1, page: $page, limit: $limit) {
        nodes {
          commissionRate
          imageUrl
          offerLink
          originalLink
          offerName
          offerType
          categoryId
          collectionId
          periodStartTime
          periodEndTime
        }
        pageInfo {
          page
          limit
          hasNextPage
        }
      }
    }
  `;

  const data = await shopeeGraphQL(query, { keyword, page, limit });
  return data.shopeeOfferV2;
}

module.exports = { getOffers, shopeeGraphQL };
