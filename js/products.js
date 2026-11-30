async function loadProducts() {
  let products = [
    { id: "PIZZA-01", name: "Pepperoni Feast", description: "Loaded with crispy pepperoni slices, rich tomato sauce, and 100% mozzarella.", price: 349, image: "images/pepperoni.jpeg", badge: "Best Seller" },
    { id: "PIZZA-02", name: "Hawaiian Tropical", description: "Sweet golden pineapple chunks, smoked honey ham, and melted mozzarella.", price: 329, image: "images/hawaiian.jpeg", badge: "Family Favorite" },
    { id: "PIZZA-03", name: "Four Cheese Melt", description: "Mozzarella, Aged Cheddar, Parmesan, and Creamy Gouda with garlic herb butter.", price: 379, image: "images/cheese.jpeg", badge: "Chef's Pick" },
    { id: "PIZZA-04", name: "Meat Lovers Supreme", description: "Italian sausage, smoky bacon, ground beef, pepperoni, and ham over marinara.", price: 429, image: "images/allmeat.jpeg", badge: "Heavyweight" },
    { id: "PIZZA-05", name: "Margherita Classic", description: "Fresh sweet basil leaves, vine-ripened tomatoes, olive oil, and fresh mozzarella.", price: 299, image: "images/veggie.jpeg", badge: "Vegetarian" }
  ];

  try {
    if (CONFIG.APPS_SCRIPT_URL && CONFIG.APPS_SCRIPT_URL.startsWith("https")) {
      const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getProducts`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) products = data;
    }
  } catch (e) {
    console.warn("Using local fallback menu:", e);
  }

  const containers = [
    document.getElementById("featured-menu"),
    document.getElementById("store-products")
  ].filter(Boolean);

  containers.forEach(container => {
    container.innerHTML = "";
    products.forEach(pizza => {
      const card = document.createElement("article");
      card.className = "product-card";
      card.innerHTML = `
        <img src="${pizza.image}" alt="${pizza.name}" loading="lazy" />
        <div class="product-body">
          <div>
            <span class="badge">${pizza.badge}</span>
            <h3 style="margin-top:8px;">${pizza.name}</h3>
            <p style="color:#57534e; font-size:0.92rem; margin-top:6px;">${pizza.description}</p>
          </div>
          <div>
            <div class="product-price">₱${pizza.price}</div>
            <button class="btn btn-primary btn-full" onclick='addToCart(${JSON.stringify(pizza)})'>Add to Cart</button>
          </div>
        </div>
      `;
      container.appendChild(card);
    });
  });
}

async function loadReviewsAndTracking() {
  const reviewsContainer = document.getElementById("reviews-list");
  const trackBtn = document.getElementById("track-btn");

  if (reviewsContainer && CONFIG.APPS_SCRIPT_URL && CONFIG.APPS_SCRIPT_URL.startsWith("https")) {
    try {
      const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getStoreData`);
      const data = await res.json();
      reviewsContainer.innerHTML = (data.reviews || []).map(r => `
        <div class="review-card">
          <strong>${r.name}</strong> <span>${"⭐".repeat(r.rating)}</span>
          <p style="margin-top:8px;">"${r.comment}"</p>
          <small style="color:#78716c;">${r.date}</small>
        </div>
      `).join("");
    } catch (e) {
      console.error(e);
    }
  }

  const revForm = document.getElementById("review-form");
  if (revForm) {
    revForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      await fetch(CONFIG.APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          action: "addReview",
          name: document.getElementById("rev-name").value,
          rating: document.getElementById("rev-rating").value,
          comment: document.getElementById("rev-comment").value
        })
      });
      alert("Thank you! Your review has been posted.");
      revForm.reset();
      loadReviewsAndTracking();
    });
  }

  if (trackBtn) {
    trackBtn.addEventListener("click", async () => {
      const id = document.getElementById("track-order-id").value.trim();
      const out = document.getElementById("track-result");
      out.textContent = "Searching Google Drive database...";
      const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getStoreData`);
      const data = await res.json();
      const order = (data.orders || []).find(o => o.orderId === id);
      if (order) {
        out.innerHTML = `<p style="margin-top:10px;"><strong>Order ${order.orderId}:</strong> Payment is <b>${order.paymentStatus}</b> | Kitchen Status: <b>${order.orderStatus}</b></p>`;
      } else {
        out.innerHTML = `<p style="margin-top:10px; color:#d92b2b;">Order ID not found.</p>`;
      }
    });
  }

  const params = new URLSearchParams(window.location.search);
  const banner = document.getElementById("payment-banner");
  if (banner && params.get("payment") === "success") {
    banner.classList.remove("hidden");
    banner.innerHTML = `✅ Payment Confirmed via Xendit! Your Order ID is <strong>${params.get("orderId")}</strong>. Save this ID to track your pizza below.`;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  loadProducts();
  loadReviewsAndTracking();
});
