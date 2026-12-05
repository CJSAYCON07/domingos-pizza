async function loadProducts() {
  let products = [
    {
      id: "PIZZA-01",
      name: "Pepperoni Feast",
      description: "Loaded with crispy pepperoni slices, rich tomato sauce, and 100% mozzarella.",
      price: 349,
      image: "images/pepperoni.jpeg",
      badge: "Best Seller"
    },
    {
      id: "PIZZA-02",
      name: "Hawaiian Tropical",
      description: "Sweet golden pineapple chunks, smoked honey ham, and melted mozzarella.",
      price: 329,
      image: "images/hawaiian.jpeg",
      badge: "Family Favorite"
    },
    {
      id: "PIZZA-03",
      name: "Four Cheese Melt",
      description: "Mozzarella, Aged Cheddar, Parmesan, and Creamy Gouda with garlic herb butter.",
      price: 379,
      image: "images/cheese.jpeg",
      badge: "Chef's Pick"
    },
    {
      id: "PIZZA-04",
      name: "Meat Lovers Supreme",
      description: "Italian sausage, smoky bacon, ground beef, pepperoni, and ham over marinara.",
      price: 429,
      image: "images/allmeat.jpeg",
      badge: "Heavyweight"
    },
    {
      id: "PIZZA-05",
      name: "Margherita Classic",
      description: "Fresh sweet basil leaves, vine-ripened tomatoes, olive oil, and fresh mozzarella.",
      price: 299,
      image: "images/veggie.jpeg",
      badge: "Vegetarian"
    }
  ];

  try {
    if (typeof CONFIG !== "undefined" && CONFIG.APPS_SCRIPT_URL && CONFIG.APPS_SCRIPT_URL.startsWith("https")) {
      const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getProducts`);
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) products = data;
    }
  } catch (e) {
    console.warn("Using local fallback menu:", e);
  }

  const containers = [
    document.getElementById("featured-menu"),
    document.getElementById("home-featured-products"),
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
          </div>
        </div>
      `;

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-primary btn-full";
      addBtn.textContent = "Add to Cart";
      addBtn.addEventListener("click", () => {
        if (typeof addToCart === "function") {
          addToCart(pizza);
        }
      });

      const actionWrap = card.querySelector(".product-body > div:last-child");
      if (actionWrap) {
        actionWrap.appendChild(addBtn);
      } else {
        card.appendChild(addBtn);
      }

      container.appendChild(card);
    });
  });
}

function hasValidReviewContent(review) {
  if (!review || typeof review !== "object") return false;
  const author = String(review.name || "").trim();
  const comment = String(review.comment || "").trim();
  return author.length > 0 && comment.length > 0;
}

async function loadReviewsAndTracking() {
  const reviewsContainer = document.getElementById("reviews-list");
  const trackBtn = document.getElementById("track-btn");

  if (reviewsContainer && typeof CONFIG !== "undefined" && CONFIG.APPS_SCRIPT_URL && CONFIG.APPS_SCRIPT_URL.startsWith("https")) {
    try {
      const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getStoreData`);
      const data = await res.json();
      const validReviews = Array.isArray(data.reviews)
        ? data.reviews.filter(hasValidReviewContent)
        : [];

      if (validReviews.length > 0) {
        reviewsContainer.innerHTML = validReviews.map(r => `
          <div class="card review-card">
            <strong>${String(r.name).trim()}</strong> <span>${"⭐".repeat(Number(r.rating) || 5)}</span>
            <p style="margin-top:8px;">"${String(r.comment).trim()}"</p>
            <small style="color:#78716c;">${r.date || ""}</small>
          </div>
        `).join("");
      } else {
        reviewsContainer.innerHTML = `<p style="color:#78716c;">No customer reviews yet.</p>`;
      }
    } catch (e) {
      console.error(e);
    }
  }

  const revForm = document.getElementById("review-form");
  if (revForm && typeof CONFIG !== "undefined" && CONFIG.APPS_SCRIPT_URL) {
    revForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nameEl = document.getElementById("rev-name") || document.getElementById("reviewer-name");
      const ratingEl = document.getElementById("rev-rating") || document.getElementById("review-rating");
      const commentEl = document.getElementById("rev-comment") || document.getElementById("review-comment");

      const nameVal = nameEl ? nameEl.value.trim() : "";
      const ratingVal = ratingEl ? ratingEl.value : "5";
      const commentVal = commentEl ? commentEl.value.trim() : "";

      if (!nameVal || !commentVal) {
        alert("Please enter both your name and your review comment.");
        return;
      }

      await fetch(CONFIG.APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          action: "addReview",
          name: nameVal,
          rating: ratingVal,
          comment: commentVal
        })
      });
      alert("Thank you! Your review has been posted.");
      revForm.reset();
      loadReviewsAndTracking();
    });
  }

  if (trackBtn && typeof CONFIG !== "undefined" && CONFIG.APPS_SCRIPT_URL) {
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
