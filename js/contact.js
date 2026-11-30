document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = document.getElementById("contact-status");
    status.textContent = "Sending inquiry...";

    try {
      await fetch(CONFIG.APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          action: "addInquiry",
          name: document.getElementById("contact-name").value,
          email: document.getElementById("contact-email").value,
          message: document.getElementById("contact-msg").value
        })
      });
      status.textContent = "✅ Message saved! Our customer service team will email you shortly.";
      form.reset();
    } catch (err) {
      status.textContent = "❌ Error sending message. Please try again.";
    }
  });
});