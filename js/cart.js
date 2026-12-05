let cart = JSON.parse(localStorage.getItem("domingos_cart")) || [];

function saveCart() {
  localStorage.setItem("domingos_cart", JSON.stringify(cart));
  updateCartUI();
}

function normalizePrice(rawPrice) {
  if (typeof rawPrice === "number") return Number.isFinite(rawPrice) ? rawPrice : 0;
  const cleaned = String(rawPrice || "0").replace(/[^0-9.]/g, "");
  const parsed = parseFloat(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

function addToCart(product) {
  if (!product || !product.name) return;

  const normalizedId = String(
    product.id ?? product.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  );
  const normalizedPrice = normalizePrice(product.price);

  const existing = cart.find(item => String(item.id) === normalizedId);
  if (existing) {
    existing.qty = (Number(existing.qty) || 1) + 1;
  } else {
    cart.push({
      id: normalizedId,
      name: product.name,
      price: normalizedPrice,
      qty: 1
    });
  }

  saveCart();
  const drawer = document.getElementById("cart-drawer");
  if (drawer) drawer.classList.remove("hidden");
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
  countEls.forEach(el => (el.textContent = totalQty));

  const itemsContainer = document.getElementById("cart-items");
  const totalPriceEl = document.getElementById("cart-total-price");
  if (!itemsContainer || !totalPriceEl) return;

  itemsContainer.innerHTML = cart.length === 0 ? "<p>Your cart is empty.</p>" : "";

  let total = 0;
  cart.forEach(item => {
    const unitPrice = normalizePrice(item.price);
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
        <span>${qty}</span>
        <button type="button" onclick="changeItemQty('${item.id}', 1)" aria-label="Increase quantity">+</button>
        <button type="button" onclick="removeFromCart('${item.id}')" class="btn btn-outline" style="padding: 6px 10px; font-size: 0.8rem;">Remove</button>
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
  wrapper.style.marginTop = "14px";
  wrapper.style.marginBottom = "14px";
  wrapper.style.padding = "12px";
  wrapper.style.border = "1px solid #d1d5db";
  wrapper.style.borderRadius = "8px";

  wrapper.innerHTML = `
    <p style="margin: 0 0 8px; font-weight: 600;">Choose Payment Option</p>
    <label style="display: block; margin-bottom: 6px; cursor: pointer;">
      <input type="radio" name="payment_option" value="xendit" checked />
      Pay via Xendit (Test Mode)
    </label>
    <label style="display: block; margin-bottom: 10px; cursor: pointer;">
      <input type="radio" name="payment_option" value="gcash_qr" />
      Pay via GCash QR Code
    </label>

    <div id="gcash-qr-panel-details" style="display: none;">
      <p style="margin: 0 0 6px; font-size: 0.85rem;">
        Scan the GCash QR code, then enter your reference number:
      </p>
      <img
        src="images/gcash-qr.jpg"
        alt="GCash QR Code"
        style="max-width: 150px; width: 100%; height: auto; display: block; margin: 0 auto 8px; border-radius: 6px;"
      />
      <label for="gcash-ref-input" style="display: block; font-size: 0.85rem; margin-bottom: 4px;">
        GCash Reference Number *
      </label>
      <input
        type="text"
        id="gcash-ref-input"
        placeholder="e.g. 1234 567 890123"
        style="width: 100%; padding: 8px; border: 1px solid #9ca3af; border-radius: 6px; box-sizing: border-box;"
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
  updateCartUI();
  renderGcashQrPaymentUI();

  const openBtn = document.getElementById("open-cart-btn");
  const closeBtn = document.getElementById("close-cart-btn");
  const drawer = document.getElementById("cart-drawer");

  if (openBtn && drawer) {
    openBtn.addEventListener("click", () => drawer.classList.remove("hidden"));
  }
  if (closeBtn && drawer) {
    closeBtn.addEventListener("click", () => drawer.classList.add("hidden"));
  }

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
      const totalAmount = cart.reduce((sum, i) => sum + normalizePrice(i.price) * (Number(i.qty) || 1), 0);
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
