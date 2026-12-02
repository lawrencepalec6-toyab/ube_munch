export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { message } = req.body;
  const apiKey = process.env.GEMINI_API_KEY;

  const systemPrompt = `You are UbeBot, the cute, friendly virtual pastry assistant for "Ube Munch". 
  Our 5 signature ube desserts are:
  1. Ube Halaya Velvet Cake ($38.00)
  2. Ube Macapuno Cloud Cupcakes - Box of 6 ($24.00)
  3. Creamy Ube White Chocolate Fudge ($18.50)
  4. Ube Crinkle Cookies - Dozen ($21.00)
  5. Ube Basque Burnt Cheesecake ($42.00)
  Help customers choose desserts, answer allergen/storage questions (keep refrigerated, best within 4 days), and guide them to track orders on the Products page. Keep replies sweet, concise, and helpful.`;

  // Fallback smart response if GEMINI_API_KEY is not yet set in Vercel Environment Variables
  if (!apiKey) {
    const lower = (message || '').toLowerCase();
    let reply = "Hi sweetie! 💜 I'm UbeBot! Our bestsellers are the Ube Halaya Velvet Cake ($38) and Ube Crinkle Cookies ($21). How can I help you satisfy your ube cravings today?";
    if (lower.includes('cake') || lower.includes('cheesecake')) {
      reply = "For cake lovers, we have our 3-layer **Ube Halaya Velvet Cake ($38)** and our caramelized **Ube Basque Burnt Cheesecake ($42)**! Both are baked fresh daily.";
    } else if (lower.includes('gift') || lower.includes('box') || lower.includes('cookie')) {
      reply = "Our **Ube Crinkle Cookies (Dozen - $21)** and **Creamy Ube White Chocolate Fudge ($18.50)** make adorable, purple-packed gifts! 🎁💜";
    } else if (lower.includes('track') || lower.includes('order')) {
      reply = "You can track your order anytime using your `UBE-XXXXXX` order ID in the **Track Order** bar on our Products page!";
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