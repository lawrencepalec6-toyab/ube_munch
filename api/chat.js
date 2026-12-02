export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { message } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  const systemPrompt = `You are UbeBot, the cute, friendly virtual pastry assistant for "Ube Munch". 
  Our 5 signature ube desserts (priced in Philippine Pesos ₱) are:
  1. Ube Halaya Velvet Cake (₱850.00)
  2. Ube Macapuno Cloud Cupcakes - Box of 6 (₱420.00)
  3. Creamy Ube White Chocolate Fudge (₱280.00)
  4. Ube Crinkle Cookies - Dozen (₱350.00)
  5. Ube Basque Burnt Cheesecake (₱950.00)
  Help customers choose desserts, answer allergen/storage questions (keep refrigerated, best within 4 days), and guide them to pay via GCash QR or track orders on the Ube Menu page. Keep replies sweet, concise, and helpful.`;

  if (!apiKey) {
    const lower = (message || '').toLowerCase();
    let reply = "Hi sweetie! 💜 I'm UbeBot! Our bestsellers are the Ube Halaya Velvet Cake (₱850) and Ube Crinkle Cookies (₱350). How can I help satisfy your ube cravings today?";
    if (lower.includes('cake') || lower.includes('cheesecake')) {
      reply = "For cake lovers, we have our 3-layer **Ube Halaya Velvet Cake (₱850)** and our caramelized **Ube Basque Burnt Cheesecake (₱950)**! Both are baked fresh daily.";
    } else if (lower.includes('gift') || lower.includes('box') || lower.includes('cookie') || lower.includes('fudge')) {
      reply = "Our **Ube Crinkle Cookies (Dozen - ₱350)** and **Creamy Ube White Chocolate Fudge (₱280)** make adorable, purple-packed gifts! 🎁💜";
    } else if (lower.includes('track') || lower.includes('order')) {
      reply = "You can track your order anytime using your `UBE-XXXXXX` order ID in the **Track Your Order** bar on our Ube Menu page!";
    }
    return res.status(200).json({ reply });
  }

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${systemPrompt}\n\nCustomer: ${message}` }] }]
        })
      }
    );
    const data = await response.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || "I'm having a tiny sugar rush! Ask me again in a second 💜";
    return res.status(200).json({ reply });
  } catch (error) {
    return res.status(500).json({ reply: "Oops! UbeBot had a hiccup. Please try again!" });
  }
}
