let cart = JSON.parse(localStorage.getItem("domingos_cart")) || [];

function saveCart() {
  localStorage.setItem("domingos_cart", JSON.stringify(cart));
  updateCartUI();
}

function addToCart(product) {
  const existing = cart.find(item => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
  const drawer = document.getElementById("cart-drawer");
  if (drawer) drawer.classList.remove("hidden");
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
}

function updateCartUI() {
  const countEls = document.querySelectorAll("#nav-cart-count");
  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  countEls.forEach(el => (el.textContent = totalQty));

  const itemsContainer = document.getElementById("cart-items");
  const totalPriceEl = document.getElementById("cart-total-price");
  if (!itemsContainer || !totalPriceEl) return;

  itemsContainer.innerHTML = cart.length === 0 ? "<p>Your cart is empty.</p>" : "";
  let total = 0;

  cart.forEach(item => {
    total += item.price * item.qty;
    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <div>
        <strong>${item.name}</strong><br/>
        <small>₱${item.price} x ${item.qty}</small>
      </div>
      <button onclick="removeFromCart('${item.id}')" class="btn btn-outline">Remove</button>
    `;
    itemsContainer.appendChild(div);
  });

  totalPriceEl.textContent = total.toLocaleString();
}

document.addEventListener("DOMContentLoaded", () => {
  updateCartUI();

  const openBtn = document.getElementById("open-cart-btn");
  const closeBtn = document.getElementById("close-cart-btn");
  const drawer = document.getElementById("cart-drawer");

  if (openBtn && drawer) openBtn.addEventListener("click", () => drawer.classList.remove("hidden"));
  if (closeBtn && drawer) closeBtn.addEventListener("click", () => drawer.classList.add("hidden"));

  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (cart.length === 0) return alert("Please add at least one pizza to your cart.");

      const payBtn = document.getElementById("pay-xendit-btn");
      payBtn.disabled = true;
      payBtn.textContent = "Connecting to Xendit...";

      const totalAmount = cart.reduce((sum, i) => sum + i.price * i.qty, 0);
      const orderId = "DOM-" + Date.now();

      try {
        const res = await fetch("/api/create-invoice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            amount: totalAmount,
            customerName: document.getElementById("cust-name").value,
            customerEmail: document.getElementById("cust-email").value,
            customerPhone: document.getElementById("cust-phone").value,
            deliveryAddress: document.getElementById("cust-address").value,
            items: cart
          })
        });

        const data = await res.json();
        if (data.invoice_url) {
          localStorage.removeItem("domingos_cart");
          window.location.href = data.invoice_url;
        } else {
          alert("Payment Error: " + (data.error || "Unable to create Xendit invoice."));
          payBtn.disabled = false;
          payBtn.textContent = "Pay Securely via Xendit";
        }
      } catch (err) {
        alert("Network error connecting to payment gateway.");
        payBtn.disabled = false;
        payBtn.textContent = "Pay Securely via Xendit";
      }
    });
  }
});