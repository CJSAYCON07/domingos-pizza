document.addEventListener("DOMContentLoaded", () => {
  const host = document.getElementById("ai-chatbot");
  if (!host) return;

  host.innerHTML = `
    <button type="button" class="chat-toggle" id="chat-open">🤖 Pizza AI Assistant</button>
    <div class="chat-window hidden" id="chat-box">
      <div class="chat-head">
        <span>Domingo's AI Concierge</span>
        <button type="button" id="chat-close" class="chat-close-btn" aria-label="Close chat">✕</button>
      </div>
      <div class="chat-body" id="chat-messages">
        <div class="msg-bot">Hi! I'm Domingo's AI Assistant. Ask me about our pizza flavors, prices, vegetarian options, or Xendit payment methods!</div>
      </div>
      <div class="chat-input-row">
        <input type="text" id="chat-input" placeholder="Ask about pizzas..." autocomplete="off" />
        <button type="button" id="chat-send">Send</button>
      </div>
    </div>
  `;

  const box = document.getElementById("chat-box");
  const openBtn = document.getElementById("chat-open");
  const closeBtn = document.getElementById("chat-close");
  const input = document.getElementById("chat-input");
  const sendBtn = document.getElementById("chat-send");
  const msgs = document.getElementById("chat-messages");

  openBtn.addEventListener("click", () => {
    box.classList.toggle("hidden");
    if (!box.classList.contains("hidden")) {
      input.focus();
    }
  });

  closeBtn.addEventListener("click", () => {
    box.classList.add("hidden");
  });

  function escapeHTML(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function replyToUser(text) {
    const q = text.toLowerCase();

    if (q.includes("flavor") || q.includes("menu") || q.includes("pizza") || q.includes("price")) {
      return "Our menu features Pepperoni Feast (₱349), Hawaiian Tropical (₱329), Four Cheese Melt (₱379), Meat Lovers Supreme (₱429), Margherita Classic (₱299), Truffle Mushroom Bianco (₱449), BBQ Chicken & Bacon (₱389), Spicy Diavola (₱399), Garlic Shrimp Scampi (₱459), and Garden Veggie Primavera (₱319).";
    }
    if (q.includes("vegetarian") || q.includes("no meat") || q.includes("veggie")) {
      return "Margherita Classic (₱299), Four Cheese Melt (₱379), and Garden Veggie Primavera (₱319) are meat-free options!";
    }
    if (q.includes("pay") || q.includes("xendit") || q.includes("gcash") || q.includes("maya")) {
      return "We use Xendit Secure Checkout! You can pay via GCash, Maya, Credit/Debit Cards, or Online Banking.";
    }
    if (q.includes("best") || q.includes("recommend") || q.includes("bestseller")) {
      return "Pepperoni Feast (₱349) is a top seller, Truffle Mushroom Bianco (₱449) is a gourmet favorite, and Spicy Diavola (₱399) brings great heat!";
    }
    if (q.includes("track") || q.includes("order")) {
      return "You can place your order via the cart drawer and track it using your DOM- order ID in the Track Your Order section.";
    }

    return "Ask me about our pizza flavors, prices, vegetarian choices, recommendations, or Xendit payment methods!";
  }

  function handleSend() {
    const val = input.value.trim();
    if (!val) return;

    msgs.innerHTML += `<div class="msg-user">${escapeHTML(val)}</div>`;
    input.value = "";
    msgs.scrollTop = msgs.scrollHeight;

    setTimeout(() => {
      msgs.innerHTML += `<div class="msg-bot">${replyToUser(val)}</div>`;
      msgs.scrollTop = msgs.scrollHeight;
    }, 300);
  }

  sendBtn.addEventListener("click", handleSend);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  });
});
