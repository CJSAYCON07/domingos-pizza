document.addEventListener("DOMContentLoaded", () => {
  const host = document.getElementById("ai-chatbot");
  if (!host) return;

  host.innerHTML = `
    <button class="chat-toggle" id="chat-open">🤖 Pizza AI Assistant</button>
    <div class="chat-window hidden" id="chat-box">
      <div class="chat-head">
        <span>Domingo's AI Concierge</span>
        <button id="chat-close" style="background:none;border:none;color:#fff;cursor:pointer;">✕</button>
      </div>
      <div class="chat-body" id="chat-messages">
        <div class="msg-bot">Hi! I'm Domingo's AI Assistant. Ask me about our 5 pizza flavors, prices, allergens, or Xendit payment methods!</div>
      </div>
      <div class="chat-input-row">
        <input type="text" id="chat-input" placeholder="Ask about pizzas..." />
        <button id="chat-send">Send</button>
      </div>
    </div>
  `;

  const box = document.getElementById("chat-box");
  document.getElementById("chat-open").onclick = () => box.classList.toggle("hidden");
  document.getElementById("chat-close").onclick = () => box.classList.add("hidden");

  function replyToUser(text) {
    const q = text.toLowerCase();
    if (q.includes("flavor") || q.includes("menu") || q.includes("pizza")) {
      return "We serve 5 signature flavors: Pepperoni Feast (₱349), Hawaiian Tropical (₱329), Four Cheese Melt (₱379), Meat Lovers Supreme (₱429), and Margherita Classic (₱299).";
    }
    if (q.includes("vegetarian") || q.includes("no meat")) {
      return "Our Margherita Classic (₱299) and Four Cheese Melt (₱379) are 100% meat-free!";
    }
    if (q.includes("pay") || q.includes("xendit") || q.includes("gcash") || q.includes("maya")) {
      return "We use Xendit Secure Checkout! You can pay via GCash, Maya, Credit/Debit Cards, or Online Banking.";
    }
    if (q.includes("best") || q.includes("recommend")) {
      return "Our #1 bestseller is the Pepperoni Feast (₱349), and for heavy appetites, try the Meat Lovers Supreme (₱429)!";
    }
    return "You can order directly on our Menu page and track your order using your DOM- order ID. Need flavor recommendations?";
  }

  function handleSend() {
    const input = document.getElementById("chat-input");
    const msgs = document.getElementById("chat-messages");
    const val = input.value.trim();
    if (!val) return;

    msgs.innerHTML += `<div class="msg-user">${val}</div>`;
    input.value = "";
    setTimeout(() => {
      msgs.innerHTML += `<div class="msg-bot">${replyToUser(val)}</div>`;
      msgs.scrollTop = msgs.scrollHeight;
    }, 350);
  }

  document.getElementById("chat-send").onclick = handleSend;
  document.getElementById("chat-input").addEventListener("keypress", (e) => {
    if (e.key === "Enter") handleSend();
  });
});