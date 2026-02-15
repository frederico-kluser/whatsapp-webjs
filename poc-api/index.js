const express = require("express");
const cors = require("cors");
const SessionManager = require("./session");
const WebhookManager = require("./webhook");

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
// Aumenta limite para 50mb (para suportar vídeos em base64)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Managers
const webhookManager = new WebhookManager();
const sessionManager = new SessionManager(webhookManager);

// ========== ROUTES ==========

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});

// Status da sessão
app.get("/session/status", (req, res) => {
  const status = sessionManager.getStatus();
  res.json(status);
});

// Enviar mensagem
app.post("/session/send", async (req, res) => {
  try {
    const { to, text } = req.body;

    if (!to || !text) {
      return res.status(400).json({
        success: false,
        error: 'Parâmetros "to" e "text" são obrigatórios',
      });
    }

    const result = await sessionManager.sendMessage(to, text);

    res.json({
      success: true,
      message: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Enviar áudio (MP3) como mensagem de voz com simulação de gravação
app.post("/session/send-audio", async (req, res) => {
  try {
    const { to, audio } = req.body;

    if (!to || !audio) {
      return res.status(400).json({
        success: false,
        error:
          'Parâmetros "to" e "audio" são obrigatórios. "audio" deve ser uma string base64.',
      });
    }

    // Validar se audio é base64 válido
    if (typeof audio !== "string" || audio.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Parâmetro "audio" deve ser uma string base64 não vazia',
      });
    }

    const result = await sessionManager.sendAudio(to, audio);

    res.json({
      success: true,
      audio: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Enviar imagem (renderizada no WhatsApp)
app.post("/session/send-image", async (req, res) => {
  try {
    const { to, image, mimeType, caption } = req.body;

    if (!to || !image) {
      return res.status(400).json({
        success: false,
        error:
          'Parâmetros "to" e "image" são obrigatórios. "image" deve ser uma string base64.',
      });
    }

    // Validar se image é base64 válido
    if (typeof image !== "string" || image.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Parâmetro "image" deve ser uma string base64 não vazia',
      });
    }

    const result = await sessionManager.sendImage(
      to,
      image,
      mimeType || "image/jpeg",
      { caption: caption || "" },
    );

    res.json({
      success: true,
      image: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Enviar arquivo/documento
app.post("/session/send-file", async (req, res) => {
  try {
    const { to, file, mimeType, filename, caption } = req.body;

    if (!to || !file || !mimeType || !filename) {
      return res.status(400).json({
        success: false,
        error:
          'Parâmetros "to", "file", "mimeType" e "filename" são obrigatórios. "file" deve ser uma string base64.',
      });
    }

    // Validar se file é base64 válido
    if (typeof file !== "string" || file.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Parâmetro "file" deve ser uma string base64 não vazia',
      });
    }

    const result = await sessionManager.sendFile(to, file, mimeType, filename, {
      caption: caption || "",
    });

    res.json({
      success: true,
      file: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Registrar webhook
app.post("/webhooks/register", (req, res) => {
  try {
    const { url, events } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'Parâmetro "url" é obrigatório',
      });
    }

    const webhook = webhookManager.registerWebhook(url, events);

    res.json({
      success: true,
      webhook,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

// Listar webhooks
app.get("/webhooks", (req, res) => {
  const webhooks = webhookManager.listWebhooks();
  res.json({ webhooks });
});

// Deletar webhook
app.delete("/webhooks/:webhookId", (req, res) => {
  const { webhookId } = req.params;
  const deleted = webhookManager.deleteWebhook(webhookId);

  if (deleted) {
    res.json({ success: true, message: "Webhook deletado" });
  } else {
    res.status(404).json({ success: false, error: "Webhook não encontrado" });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`🚀 API WhatsApp POC - http://localhost:${PORT}`);
  console.log(`${"=".repeat(60)}\n`);
  console.log(`Endpoints disponíveis:`);
  console.log(`  GET    /health              - Health check`);
  console.log(`  GET    /session/status      - Ver status do WhatsApp`);
  console.log(`  POST   /session/send        - Enviar mensagem texto`);
  console.log(`  POST   /session/send-audio  - Enviar áudio (MP3 base64)`);
  console.log(`  POST   /session/send-image  - Enviar imagem (base64)`);
  console.log(
    `  POST   /session/send-file   - Enviar arquivo/documento (base64)`,
  );
  console.log(`  POST   /webhooks/register   - Registrar webhook`);
  console.log(`  GET    /webhooks            - Listar webhooks`);
  console.log(`  DELETE /webhooks/:id        - Deletar webhook\n`);
  console.log(`${"=".repeat(60)}\n`);

  // Inicializar WhatsApp automaticamente
  sessionManager.initialize();
});
