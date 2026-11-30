export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const callbackToken = req.headers["x-callback-token"];
    if (process.env.XENDIT_WEBHOOK_TOKEN && callbackToken !== process.env.XENDIT_WEBHOOK_TOKEN) {
      return res.status(401).json({ error: "Unauthorized webhook token" });
    }

    const { external_id, status } = req.body;
    const appsScriptUrl = process.env.APPS_SCRIPT_URL;

    if (appsScriptUrl && external_id && status) {
      await fetch(appsScriptUrl, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          action: "updatePaymentStatus",
          orderId: external_id,
          status: status
        })
      });
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}