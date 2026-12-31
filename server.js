
const express = require("express");
const path = require("path");

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.post("/api/chat", async (req, res) => {
  try {
    const key = process.env.GROQ_API_KEY;

    if (!key) {
      return res.status(500).json({
        error: "Clé GROQ_API_KEY introuvable."
      });
    }

    const messages = req.body?.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Message manquant."
      });
    }

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${key}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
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
      console.error("Erreur Groq :", response.status, data);
      return res.status(502).json({
        error: "Erreur Groq HTTP " + response.status
      });
    }

    res.json({
      reply: data.choices[0].message.content
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      error: "Erreur de connexion à Groq."
    });
  }
});

app.listen(process.env.PORT || 3000);
