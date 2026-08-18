// Vercel serverless function — proxies quote/contact form submissions to the CRM-QM API.
// Keeps the CRM Bearer token server-side only (set CRM_API_TOKEN in Vercel project env vars).

const CRM_API_URL = "https://thequotemasters.com/crm_api/api.php?action=push_lead";
const INDUSTRY_ID = 23; // Recurring commercial cleaning, per CRM-QM API docs

function splitName(fullName) {
  const trimmed = (fullName || "").trim();
  if (!trimmed) return { first_name: "", last_name: "" };
  const parts = trimmed.split(/\s+/);
  const first_name = parts.shift();
  const last_name = parts.join(" ");
  return { first_name, last_name };
}

module.exports = async (req, res) => {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }

  const token = process.env.CRM_API_TOKEN;
  if (!token) {
    console.error("CRM_API_TOKEN is not configured");
    return res.status(500).json({ ok: false, error: "Server misconfiguration" });
  }

  const body = req.body || {};
  const { first_name, last_name } = splitName(body.name);

  if (!first_name || !body.phone) {
    return res.status(400).json({ ok: false, error: "Name and phone are required" });
  }

  const payload = {
    zip: body.zip || "",
    customer: {
      company_name: body.company || "",
      first_name,
      last_name,
      position: "",
      phone: body.phone,
      email: body.email || "",
      email2: "",
      address: body.city || "",
      service_address: body.city || "",
      notes: [body.notes, body.sqft && `Sq ft: ${body.sqft}`, body.frequency && `Frequency: ${body.frequency}`]
        .filter(Boolean)
        .join(" | "),
    },
    industry: INDUSTRY_ID,
    questions: [],
    appointments: [],
    number_of_quotes: "1",
    utm_source: body.utm_source || "",
  };

  try {
    const crmResponse = await fetch(CRM_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const text = await crmResponse.text();

    if (!crmResponse.ok) {
      console.error("CRM API error", crmResponse.status, text);
      return res.status(502).json({ ok: false, error: "Lead submission failed" });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error("CRM API request failed", err);
    return res.status(502).json({ ok: false, error: "Lead submission failed" });
  }
};
