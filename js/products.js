const PENDING_REVIEWS_KEY = "domingos_pending_reviews";

function getPendingReviews() {
  try {
    return JSON.parse(sessionStorage.getItem(PENDING_REVIEWS_KEY) || "[]");
  } catch {
    return [];
  }
}

function savePendingReview(rev) {
  const existing = getPendingReviews();
  existing.push(rev);
  sessionStorage.setItem(PENDING_REVIEWS_KEY, JSON.stringify(existing));
}

function clearMatchedPendingReviews(serverReviews) {
  const pending = getPendingReviews();
  if (pending.length === 0) return;
  const remaining = pending.filter(p => {
    const pName = String(p.name || "").trim().toLowerCase();
    const pComment = String(p.comment || "").trim().toLowerCase();
    return !serverReviews.some(
      s =>
        String(s.name || "").trim().toLowerCase() === pName &&
        String(s.comment || "").trim().toLowerCase() === pComment
    );
  });
  sessionStorage.setItem(PENDING_REVIEWS_KEY, JSON.stringify(remaining));
}

function hasValidReviewContent(review) {
  if (!review || typeof review !== "object") return false;
  const author = String(review.name || "").trim();
  const comment = String(review.comment || "").trim();
  return author.length > 0 && comment.length > 0;
}

function deduplicateReviews(list) {
  const seen = new Set();
  return list.filter(r => {
    const key = [
      String(r.name || "").trim().toLowerCase(),
      String(r.comment || "").trim().toLowerCase(),
      String(r.rating || "5").trim()
    ].join("|");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function renderReviewsList(reviewsContainer, rawReviews) {
  const combined = deduplicateReviews(
    [...(Array.isArray(rawReviews) ? rawReviews : []), ...getPendingReviews()].filter(
      hasValidReviewContent
    )
  );

  if (combined.length > 0) {
    reviewsContainer.innerHTML = combined
      .map(
        r => `
      <div class="card review-card">
        <strong>${String(r.name).trim()}</strong> <span>${"⭐".repeat(Number(r.rating) || 5)}</span>
        <p style="margin-top:8px;">"${String(r.comment).trim()}"</p>
        <small style="color:#78716c;">${r.date || "Just now"}</small>
      </div>
    `
      )
      .join("");
  } else {
    reviewsContainer.innerHTML = `<p style="color:#78716c;">No customer reviews yet.</p>`;
  }
}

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

async function loadReviewsAndTracking() {
  const reviewsContainer = document.getElementById("reviews-list");
  const trackBtn = document.getElementById("track-btn");

  if (reviewsContainer && typeof CONFIG !== "undefined" && CONFIG.APPS_SCRIPT_URL && CONFIG.APPS_SCRIPT_URL.startsWith("https")) {
    try {
      const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getStoreData&t=${Date.now()}`, {
        cache: "no-store"
      });
      const data = await res.json();
      const serverReviews = Array.isArray(data.reviews) ? data.reviews : [];
      clearMatchedPendingReviews(serverReviews);
      renderReviewsList(reviewsContainer, serverReviews);
    } catch (e) {
      console.error(e);
      renderReviewsList(reviewsContainer, []);
    }
  }

  const revForm = document.getElementById("review-form");
  if (revForm && typeof CONFIG !== "undefined" && CONFIG.APPS_SCRIPT_URL && !revForm.dataset.bound) {
    revForm.dataset.bound = "true";
    revForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nameEl = document.getElementById("rev-name") || document.getElementById("reviewer-name");
      const ratingEl = document.getElementById("rev-rating") || document.getElementById("review-rating");
      const commentEl = document.getElementById("rev-comment") || document.getElementById("review-comment");
      const submitBtn = revForm.querySelector('button[type="submit"]');

      const nameVal = nameEl ? nameEl.value.trim() : "";
      const ratingVal = ratingEl ? ratingEl.value : "5";
      const commentVal = commentEl ? commentEl.value.trim() : "";

      if (!nameVal || !commentVal) {
        alert("Please enter both your name and your review comment.");
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Posting...";
      }

      const newReview = {
        name: nameVal,
        rating: ratingVal,
        comment: commentVal,
        date: new Date().toISOString().slice(0, 10)
      };

      try {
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

        savePendingReview(newReview);
        if (reviewsContainer) {
          renderReviewsList(reviewsContainer, []);
        }

        alert("Thank you! Your review has been posted.");
        revForm.reset();

        await new Promise(resolve => setTimeout(resolve, 800));
        await loadReviewsAndTracking();
      } catch (err) {
        console.error("Error posting review:", err);
        alert("Could not post review right now. Please try again.");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Post Review";
        }
      }
    });
  }

  if (trackBtn && typeof CONFIG !== "undefined" && CONFIG.APPS_SCRIPT_URL && !trackBtn.dataset.bound) {
    trackBtn.dataset.bound = "true";
    trackBtn.addEventListener("click", async () => {
      const id = document.getElementById("track-order-id").value.trim();
      const out = document.getElementById("track-result");
      out.textContent = "Searching Google Drive database...";
      const res = await fetch(`${CONFIG.APPS_SCRIPT_URL}?action=getStoreData&t=${Date.now()}`, {
        cache: "no-store"
      });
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
