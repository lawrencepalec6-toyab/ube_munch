export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { items, customer, total, gcashReference } = req.body;

  if (!items || !items.length || !customer?.email) {
    return res.status(400).json({ error: 'Invalid cart or customer details.' });
  }

  // Validate 13-digit GCash Reference Number
  const cleanRef = String(gcashReference || '').trim();
  if (!/^\d{13}$/.test(cleanRef)) {
    return res.status(400).json({ error: 'Please enter a valid 13-digit GCash Reference Number.' });
  }

  return res.status(200).json({
    gateway: 'gcash_qr',
    verified: true,
    reference: `GCASH-${cleanRef}`,
    amountPaid: total
  });
}
