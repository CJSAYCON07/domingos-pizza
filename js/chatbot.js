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
        <div class="msg-bot">Hi! I'm Domingo's AI Assistant. Ask me about our pizza flavors, prices, meat-free options, or Xendit payment methods!</div>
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

  function scrollToBottom() {
    msgs.scrollTop = msgs.scrollHeight;
  }

  openBtn.addEventListener("click", () => {
    box.classList.toggle("hidden");
    if (!box.classList.contains("hidden")) {
      input.focus();
      scrollToBottom();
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
    if (q.includes("vegetarian") || q.includes("no meat") || q.includes("veggie") || q.includes("meat-free")) {
      return "Margherita Classic (₱299), Four Cheese Melt (₱379), and Garden Veggie Primavera (₱319) are great meat-free picks!";
    }
    if (q.includes("pay") || q.includes("xendit") || q.includes("gcash") || q.includes("maya") || q.includes("card")) {
      return "We use Xendit Secure Checkout! You can pay using GCash, Maya, Credit/Debit Cards, or Online Banking.";
    }
    if (q.includes("best") || q.includes("recommend") || q.includes("bestseller") || q.includes("spicy") || q.includes("seafood")) {
      return "Pepperoni Feast (₱349) is a bestseller, Truffle Mushroom Bianco (₱449) is a gourmet favorite, Spicy Diavola (₱399) brings heat, and Garlic Shrimp Scampi (₱459) is our seafood pick.";
    }
    if (q.includes("track") || q.includes("order") || q.includes("cart")) {
      return "Add items from the Menu page, open your cart drawer to check out, and use your DOM- order ID under Track Your Order to check status.";
    }

    return "Ask me about our pizza flavors, prices, meat-free choices, recommendations, or Xendit payment methods!";
  }

  function handleSend() {
    const val = input.value.trim();
    if (!val) return;

    msgs.innerHTML += `<div class="msg-user">${escapeHTML(val)}</div>`;
    input.value = "";
    scrollToBottom();

    setTimeout(() => {
      msgs.innerHTML += `<div class="msg-bot">${escapeHTML(replyToUser(val))}</div>`;
      scrollToBottom();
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
