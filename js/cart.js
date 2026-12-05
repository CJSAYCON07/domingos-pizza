let cart = JSON.parse(localStorage.getItem("domingos_cart")) || [];

const FALLBACK_PRICES = {
  "pepperoni feast": 349,
  "hawaiian tropical": 329,
  "four cheese melt": 379,
  "meat lovers supreme": 429,
  "margherita classic": 299,
  "truffle mushroom bianco": 449,
  "bbq chicken & bacon": 389,
  "spicy diavola": 399,
  "garlic shrimp scampi": 459,
  "garden veggie primavera": 319
};

function openCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("cart-backdrop");
  if (drawer) drawer.classList.remove("hidden");
  if (backdrop) backdrop.classList.remove("hidden");
}

function closeCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("cart-backdrop");
  if (drawer) drawer.classList.add("hidden");
  if (backdrop) backdrop.classList.add("hidden");
}

function ensureCartExitControls() {
  const drawer = document.getElementById("cart-drawer");
  if (!drawer) return;

  if (!document.getElementById("cart-backdrop")) {
    const backdrop = document.createElement("div");
    backdrop.id = "cart-backdrop";
    backdrop.className = "cart-backdrop hidden";
    backdrop.addEventListener("click", closeCartDrawer);
    drawer.parentNode.insertBefore(backdrop, drawer);
  }

  const footer = drawer.querySelector(".cart-footer");
  if (footer && !document.getElementById("keep-browsing-btn")) {
    const keepBtn = document.createElement("button");
    keepBtn.type = "button";
    keepBtn.id = "keep-browsing-btn";
    keepBtn.className = "btn btn-outline btn-full keep-browsing-btn";
    keepBtn.textContent = "← Keep Browsing Menu";
    keepBtn.addEventListener("click", closeCartDrawer);
    footer.appendChild(keepBtn);
  }
}

function saveCart() {
  localStorage.setItem("domingos_cart", JSON.stringify(cart));
  updateCartUI();
}

function normalizePrice(rawPrice, fallbackName = "") {
  if (typeof rawPrice === "number") {
    if (Number.isFinite(rawPrice) && rawPrice > 0) return rawPrice;
  } else if (rawPrice !== undefined && rawPrice !== null) {
    const cleaned = String(rawPrice).replace(/[^0-9.]/g, "");
    const parsed = parseFloat(cleaned);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }

  const key = String(fallbackName || "").trim().toLowerCase();
  return FALLBACK_PRICES[key] ?? 0;
}

function resolveProductFields(rawProduct) {
  if (!rawProduct) {
    return { id: "pizza-item", name: "Artisan Pizza", price: 0 };
  }

  if (typeof rawProduct === "string") {
    const cleanName = rawProduct.trim() || "Artisan Pizza";
    const slug =
      cleanName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "pizza-item";
    return {
      id: slug,
      name: cleanName,
      price: normalizePrice(null, cleanName)
    };
  }

  const rawName =
    rawProduct.name ??
    rawProduct.title ??
    rawProduct.productName ??
    rawProduct.flavor ??
    "Artisan Pizza";

  const name = String(rawName).trim() || "Artisan Pizza";

  const rawId =
    rawProduct.id ??
    rawProduct._id ??
    rawProduct.productId ??
    rawProduct.sku ??
    rawProduct.code;

  const id =
    rawId !== undefined && rawId !== null && String(rawId).trim() !== ""
      ? String(rawId).trim()
      : name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "") || "pizza-item";

  const rawPrice =
    rawProduct.price ??
    rawProduct.amount ??
    rawProduct.unitPrice ??
    rawProduct.cost;

  const price = normalizePrice(rawPrice, name);

  return { id, name, price };
}

function addToCart(product) {
  const normalized = resolveProductFields(product);

  const existing = cart.find(
    item =>
      String(item.id) === normalized.id ||
      String(item.name || "").trim().toLowerCase() === normalized.name.toLowerCase()
  );

  if (existing) {
    existing.qty = (Number(existing.qty) || 1) + 1;
    if (!existing.name) existing.name = normalized.name;
    if (!(Number(existing.price) > 0) && normalized.price > 0) {
      existing.price = normalized.price;
    }
  } else {
    cart.push({
      id: normalized.id,
      name: normalized.name,
      price: normalized.price,
      qty: 1
    });
  }

  saveCart();
}

function changeItemQty(id, delta) {
  const target = cart.find(item => String(item.id) === String(id));
  if (!target) return;
  const nextQty = (Number(target.qty) || 1) + delta;
  if (nextQty <= 0) {
    removeFromCart(id);
  } else {
    target.qty = nextQty;
    saveCart();
  }
}

function removeFromCart(id) {
  cart = cart.filter(item => String(item.id) !== String(id));
  saveCart();
}

function updateCartUI() {
  const countEls = document.querySelectorAll("#nav-cart-count");
  const totalQty = cart.reduce((sum, i) => sum + (Number(i.qty) || 1), 0);
  countEls.forEach(el => {
    el.textContent = totalQty;
  });

  const itemsContainer = document.getElementById("cart-items");
  const totalPriceEl = document.getElementById("cart-total-price");
  if (!itemsContainer || !totalPriceEl) return;

  if (cart.length === 0) {
    itemsContainer.innerHTML = "<p class=\"empty-cart-msg\">🍕 Your cart is empty. Add a hot pizza from the menu!</p>";
    totalPriceEl.textContent = "0";
    return;
  }

  itemsContainer.innerHTML = "";
  let total = 0;

  cart.forEach(item => {
    const unitPrice = normalizePrice(item.price, item.name);
    const qty = Number(item.qty) || 1;
    const subtotal = unitPrice * qty;
    total += subtotal;

    const div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <div class="cart-item-details">
        <strong>${item.name}</strong>
        <small>₱${unitPrice.toLocaleString()} × ${qty} = <strong>₱${subtotal.toLocaleString()}</strong></small>
      </div>
      <div class="cart-item-controls">
        <button type="button" onclick="changeItemQty('${item.id}', -1)" aria-label="Decrease quantity">−</button>
        <span class="cart-qty-badge">${qty}</span>
        <button type="button" onclick="changeItemQty('${item.id}', 1)" aria-label="Increase quantity">+</button>
        <button type="button" onclick="removeFromCart('${item.id}')" class="cart-remove-btn" aria-label="Remove ${item.name}">×</button>
      </div>
    `;
    itemsContainer.appendChild(div);
  });

  totalPriceEl.textContent = total.toLocaleString();
}

function renderGcashQrPaymentUI() {
  const checkoutForm = document.getElementById("checkout-form");
  const payBtn = document.getElementById("pay-xendit-btn");
  const container =
    checkoutForm ||
    document.getElementById("checkout-payment-section") ||
    document.getElementById("cart-drawer");

  if (!container || document.getElementById("gcash-qr-panel")) return;

  const wrapper = document.createElement("div");
  wrapper.id = "gcash-qr-panel";
  wrapper.className = "payment-box";

  wrapper.innerHTML = `
    <p class="payment-box-title">💳 Choose Payment Option</p>
    <div class="payment-options-group">
      <label class="payment-radio-option">
        <input type="radio" name="payment_option" value="xendit" checked />
        <span>Pay via Xendit (Test Mode)</span>
      </label>
      <label class="payment-radio-option">
        <input type="radio" name="payment_option" value="gcash_qr" />
        <span>Pay via GCash QR Code</span>
      </label>
    </div>

    <div id="gcash-qr-panel-details" class="gcash-qr-details" style="display: none;">
      <div class="gcash-qr-card">
        <div class="gcash-qr-card-header">GCash Express QR Payment</div>
        <p class="gcash-qr-note">
          Scan with GCash App &amp; enter your reference number below
        </p>
        <img
          src="images/gcash-qr.jpg"
          alt="GCash QR Code"
          class="gcash-qr-img"
        />
      </div>
      <label for="gcash-ref-input" class="gcash-ref-label">
        GCash Reference Number *
      </label>
      <input
        type="text"
        id="gcash-ref-input"
        class="gcash-ref-input"
        placeholder="e.g. 1234 567 890123"
      />
    </div>
  `;

  if (payBtn && payBtn.parentNode) {
    payBtn.parentNode.insertBefore(wrapper, payBtn);
  } else {
    container.appendChild(wrapper);
  }

  const detailsEl = document.getElementById("gcash-qr-panel-details");
  const radios = wrapper.querySelectorAll('input[name="payment_option"]');

  radios.forEach(radio => {
    radio.addEventListener("change", () => {
      const useQr = radio.value === "gcash_qr" && radio.checked;
      detailsEl.style.display = useQr ? "block" : "none";
      if (useQr) {
        detailsEl.scrollIntoView({ behavior: "smooth", block: "end" });
      }
      if (payBtn) {
        payBtn.textContent = useQr ? "Submit GCash QR Order" : "Pay Securely via Xendit";
      }
    });
  });
}

function getGcashPaymentData() {
  const selectedPayment =
    document.querySelector('input[name="payment_option"]:checked')?.value || "xendit";

  if (selectedPayment === "gcash_qr") {
    const refInput = document.getElementById("gcash-ref-input");
    const gcashReference = refInput ? refInput.value.trim() : "";
    if (!gcashReference) {
      alert("Please enter your GCash reference number.");
      if (refInput) refInput.focus();
      return null;
    }
    return {
      paymentMethod: "GCASH_QR_MANUAL",
      gcashReference,
      paymentStatus: "Pending GCash Verification"
    };
  }

  return {
    paymentMethod: "XENDIT_INVOICE",
    paymentStatus: "Pending Payment"
  };
}

document.addEventListener("DOMContentLoaded", () => {
  ensureCartExitControls();
  updateCartUI();
  renderGcashQrPaymentUI();

  const openBtn = document.getElementById("open-cart-btn");
  const closeBtn = document.getElementById("close-cart-btn");

  if (openBtn) {
    openBtn.addEventListener("click", openCartDrawer);
  }
  if (closeBtn) {
    closeBtn.addEventListener("click", closeCartDrawer);
  }

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeCartDrawer();
    }
  });

  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (cart.length === 0) {
        return alert("Please add at least one pizza to your cart.");
      }

      const paymentInfo = getGcashPaymentData();
      if (!paymentInfo) return;

      const payBtn = document.getElementById("pay-xendit-btn");
      const totalAmount = cart.reduce(
        (sum, i) => sum + normalizePrice(i.price, i.name) * (Number(i.qty) || 1),
        0
      );
      const orderId = "DOM-" + Date.now();
      const customerName = document.getElementById("cust-name")?.value || "";
      const customerEmail = document.getElementById("cust-email")?.value || "";
      const customerPhone = document.getElementById("cust-phone")?.value || "";
      const deliveryAddress = document.getElementById("cust-address")?.value || "";

      if (payBtn) {
        payBtn.disabled = true;
        payBtn.textContent =
          paymentInfo.paymentMethod === "GCASH_QR_MANUAL"
            ? "Saving GCash QR Order..."
            : "Connecting to Xendit...";
      }

      try {
        const res = await fetch("/api/create-invoice", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            orderId,
            amount: totalAmount,
            customerName,
            customerEmail,
            customerPhone,
            deliveryAddress,
            items: cart,
            ...paymentInfo
          })
        });

        const data = await res.json();

        if (paymentInfo.paymentMethod === "GCASH_QR_MANUAL") {
          if (res.ok) {
            localStorage.removeItem("domingos_cart");
            cart = [];
            updateCartUI();
            alert(
              "Order " +
                orderId +
                " submitted with GCash Ref: " +
                paymentInfo.gcashReference
            );
          } else {
            alert("Order Error: " + (data.error || "Unable to save GCash QR order."));
          }
          if (payBtn) {
            payBtn.disabled = false;
            payBtn.textContent = "Submit GCash QR Order";
          }
          return;
        }

        if (data.invoice_url) {
          localStorage.removeItem("domingos_cart");
          window.location.href = data.invoice_url;
        } else {
          alert("Payment Error: " + (data.error || "Unable to create Xendit invoice."));
          if (payBtn) {
            payBtn.disabled = false;
            payBtn.textContent = "Pay Securely via Xendit";
          }
        }
      } catch (err) {
        alert("Network error connecting to payment gateway.");
        if (payBtn) {
          payBtn.disabled = false;
          payBtn.textContent =
            paymentInfo.paymentMethod === "GCASH_QR_MANUAL"
              ? "Submit GCash QR Order"
              : "Pay Securely via Xendit";
        }
      }
    });
  }
});
