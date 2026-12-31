
const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
  try {
    const key = process.env.OPENAI_API_KEY;

    if (!key) {
      return res.status(500).json({
        error: "Clé API OpenAI introuvable sur le serveur."
      });
    }

    const messages = req.body?.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Aucun message reçu."
      });
    }

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${key}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          messages: [
            {
              role: "system",
              content: "Tu es JARVIS, un assistant intelligent, poli et efficace. Tu parles français et appelles parfois l'utilisateur Monsieur."
            },
            ...messages
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Erreur OpenAI :", response.status, data.error);
      return res.status(502).json({
        error: "OpenAI refuse la requête (HTTP " + response.status + "). Vérifie la clé API et la facturation API."
      });
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      return res.status(502).json({
        error: "Aucune réponse reçue d'OpenAI."
      });
    }

    res.json({ reply });

  } catch (error) {
    console.error("Erreur serveur :", error);
    res.status(500).json({
      error: "Le serveur JARVIS rencontre un problème."
    });
  }
});

app.listen(process.env.PORT || 3000, () => {
  console.log("JARVIS est en ligne.");
});

