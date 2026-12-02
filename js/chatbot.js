function injectChatbot() {
  const widgetHTML = `
    <button class="chatbot-toggle" onclick="toggleChatbot()">💜 Ask UbeBot AI</button>
    <div class="chatbot-window" id="chatbot-window">
      <div class="chatbot-header">
        <span>✨ UbeBot Pastry Assistant</span>
        <span style="cursor:pointer;" onclick="toggleChatbot()">✕</span>
      </div>
      <div class="chatbot-messages" id="chat-messages">
        <div class="msg bot">Hi there! 💜 Welcome to <strong>Ube Munch</strong>! Ask me about our 5 ube desserts, flavors, or gifting boxes!</div>
      </div>
      <form class="chatbot-input" onsubmit="sendChatMessage(event)">
        <input type="text" id="chat-input" placeholder="Ask about ube cakes, fudge..." required />
        <button type="submit">Send</button>
      </form>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', widgetHTML);
}

function toggleChatbot() {
  document.getElementById('chatbot-window').classList.toggle('open');
}

async function sendChatMessage(event) {
  event.preventDefault();
  const input = document.getElementById('chat-input');
  const messages = document.getElementById('chat-messages');
  const userText = input.value.trim();
  if (!userText) return;

  messages.innerHTML += `<div class="msg user">${userText}</div>`;
  input.value = '';
  messages.scrollTop = messages.scrollHeight;

  try {
    const res = await fetch(CONFIG.VERCEL_CHAT_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userText })
    });
    const data = await res.json();
    messages.innerHTML += `<div class="msg bot">${data.reply}</div>`;
  } catch (err) {
    messages.innerHTML += `<div class="msg bot">Oops! My purple brain froze for a moment. Try again! 💜</div>`;
  }
  messages.scrollTop = messages.scrollHeight;
}