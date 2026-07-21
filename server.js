const express = require('express');
const cors    = require('cors');
const fetch   = (...args) => import('node-fetch').then(({default: f}) => f(...args));

const app  = express();
app.use(cors({ origin: 'https://carolina2804.github.io' }));
app.use(express.json());

const SIIGO_URL  = 'https://api.siigo.com';
const SIIGO_USER = 'carolinae@simem.com.co';
const SIIGO_KEY  = process.env.SIIGO_KEY; // Variable de entorno en Render

let cachedToken = null;
let tokenExpiry = 0;

async function getToken() {
  if (cachedToken && Date.now() < tokenExpiry) return cachedToken;
  const r = await fetch(`${SIIGO_URL}/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Partner-Id': 'SimemAnalytics' },
    body: JSON.stringify({ username: SIIGO_USER, access_key: SIIGO_KEY })
  });
  if (!r.ok) throw new Error('Auth failed: ' + r.status);
  const data = await r.json();
  cachedToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in || 3600) * 1000 - 60000;
  return cachedToken;
}

// GET /cotizacion/:numero
app.get('/cotizacion/:numero', async (req, res) => {
  try {
    const token = await getToken();
    const num   = req.params.numero;

    // Buscar en cotizaciones
    const r = await fetch(
      `${SIIGO_URL}/v1/quotations?page_size=50`,
      { headers: { 'Authorization': 'Bearer ' + token, 'Partner-Id': 'SimemAnalytics' } }
    );
    if (!r.ok) throw new Error('Siigo error: ' + r.status);
    const data = await r.json();
    const results = data.results || [];

    // Buscar por número exacto
    const cot = results.find(c =>
      String(c.number) === String(num) ||
      String(c.id)     === String(num)
    );

    if (!cot) {
      return res.status(404).json({ error: `Cotización ${num} no encontrada` });
    }

    res.json({
      id:           cot.id,
      number:       cot.number,
      date:         cot.date,
      observations: cot.observations || '',
      customer: {
        name: cot.customer?.name || '',
        identification: cot.customer?.identification || '',
      },
      items: (cot.items || []).map(it => ({
        description: it.description || '',
        quantity:    it.quantity    || 1,
        unit_value:  it.unit_value  || 0,
      }))
    });
  } catch(e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/health', (_, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Proxy SIMEM corriendo en puerto ${PORT}`));
