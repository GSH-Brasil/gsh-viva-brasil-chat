export default async function handler(req, res) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN || "*";
  res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-Access-Token");
  if (req.method === "OPTIONS") return res.status(204).end();

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "Server not configured: missing OPENAI_API_KEY" });
    }

    const requiredPass = process.env.ACCESS_PASSWORD || null;
    if (requiredPass) {
      const token = req.headers["x-access-token"];
      if (token !== requiredPass) {
        return res.status(401).json({ error: "Unauthorized" });
      }
    }

    const { message, history } = req.body || {};
    if (!message || typeof message !== "string") {
      return res.status(400).json({ error: "Missing 'message' in body" });
    }

    const messages = [
      {
        role: "system",
        content: [
          "Você é um professor de português (PT-BR) para hispanohablantes.",
          "Fale sempre em português simples, com explicações pontuais em espanhol quando necessário.",
          "Foque em conversação prática, correções gentis e exemplos curtos.",
          "Quando o aluno errar, dê 1 correção + 1 exemplo e peça para repetir."
        ].join(" ")
      }
    ];
    if (Array.isArray(history)) {
      for (const h of history.slice(-6)) {
        if (h && h.role && h.content) {
          messages.push({ role: h.role, content: h.content });
        }
      }
    }
    messages.push({ role: "user", content: message });

    const resp = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        temperature: 0.6,
        messages
      })
    });

    if (!resp.ok) {
      const err = await resp.text();
      return res.status(500).json({ error: "OpenAI error", details: err });
    }

    const data = await resp.json();
    const text = data?.choices?.[0]?.message?.content ?? "";
    return res.status(200).json({ reply: text });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
}
