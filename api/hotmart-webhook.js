/*
 * LZN FILMS — Webhook da Hotmart (estrutura preparada, inativa até o deploy)
 *
 * Recebe as notificações de compra da Hotmart (Webhook / Postback 2.0) e
 * relaciona a compra aprovada à produção contratada do catálogo (data/produtos.js).
 *
 * Funciona como Serverless Function na Vercel (pasta /api) ou adaptado para
 * Netlify Functions / Cloudflare Workers. Hospedagem só de arquivos estáticos
 * NÃO executa este arquivo: nesse caso use as notificações por e-mail da Hotmart.
 *
 * Variáveis de ambiente:
 *   HOTMART_HOTTOK      token "Hottok" exibido na Hotmart (Ferramentas > Webhook)
 *   LZN_NOTIFY_URL      opcional: URL que recebe o resumo da venda (Make, Zapier, n8n, Slack…)
 */
const CATALOGO = {
  // hotmart_produto_id (ID numérico do produto na Hotmart) -> id da produção no site
  "9148120": "color-system",      // LZN Color System
  "9148162": "powergrades",       // LZN PowerGrade Collection
  "9148163": "luts",              // LZN LUT Collection
  "9148166": "creative-process",  // LZN Creative Process
};

const APROVADOS = new Set(['PURCHASE_APPROVED', 'PURCHASE_COMPLETE']);

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ ok: false });

  const hottok = req.headers['x-hotmart-hottok'];
  if (!process.env.HOTMART_HOTTOK || hottok !== process.env.HOTMART_HOTTOK) {
    return res.status(401).json({ ok: false, erro: 'hottok inválido' });
  }

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  const evento = body.event;
  const d = body.data || {};
  const produtoHotmart = d.product && String(d.product.id);
  const sck = d.purchase && d.purchase.origin && d.purchase.origin.sck; // ex.: site_lzn_athlete-film
  const producao = CATALOGO[produtoHotmart] || (sck && sck.startsWith('site_lzn_') ? sck.slice(9) : null);

  const venda = {
    evento,
    aprovada: APROVADOS.has(evento),
    producao,                                   // id em data/produtos.js
    produto_hotmart: produtoHotmart,
    transacao: d.purchase && d.purchase.transaction,
    status: d.purchase && d.purchase.status,
    comprador: d.buyer ? { nome: d.buyer.name, email: d.buyer.email } : null,
    recebido_em: new Date().toISOString(),
  };

  if (venda.aprovada && process.env.LZN_NOTIFY_URL) {
    try {
      await fetch(process.env.LZN_NOTIFY_URL, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(venda),
      });
    } catch (e) { console.error('notify falhou', e); }
  }
  console.log('hotmart', JSON.stringify(venda));
  return res.status(200).json({ ok: true });
};
