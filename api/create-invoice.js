export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { orderId, amount, customerName, customerEmail, customerPhone, items } = req.body;
    const xenditSecret = process.env.XENDIT_SECRET_KEY;
    const appsScriptUrl = process.env.APPS_SCRIPT_URL;

    if (!xenditSecret) {
      return res.status(500).json({ error: "Server missing XENDIT_SECRET_KEY" });
    }

    // 1. Save order to Google Drive via Apps Script
    if (appsScriptUrl) {
      await fetch(appsScriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          action: "createOrder",
          orderId,
          customerName,
          customerEmail,
          customerPhone,
          deliveryAddress: req.body.deliveryAddress,
          items,
          totalAmount: amount
        })
      });
    }

    // 2. Create Xendit Checkout Invoice
    const authHeader = "Basic " + Buffer.from(xenditSecret + ":").toString("base64");
    const origin = req.headers.origin || "https://domingos-pizza.vercel.app";

    const xenditRes = await fetch("https://api.xendit.co/v2/invoices", {
      method: "POST",
      headers: {
        "Authorization": authHeader,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        external_id: orderId,
        amount: Number(amount),
        payer_email: customerEmail,
        description: `Domingo's Pizza Order #${orderId}`,
        currency: "PHP",
        customer: {
          given_names: customerName,
          email: customerEmail,
          mobile_number: customerPhone
        },
        success_redirect_url: `${origin}/products.html?payment=success&orderId=${orderId}`,
        failure_redirect_url: `${origin}/products.html?payment=failed&orderId=${orderId}`
      })
    });

    const data = await xenditRes.json();

    if (!xenditRes.ok) {
      return res.status(xenditRes.status).json({ error: data.message || "Xendit API Error" });
    }

    return res.status(200).json({ invoice_url: data.invoice_url });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}