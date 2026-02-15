const axios = require('axios');

class WebhookManager {
  constructor() {
    // Array simples em memória
    this.webhooks = [];
  }

  registerWebhook(url, events = ['message']) {
    const webhook = {
      id: `webhook_${Date.now()}`,
      url,
      events,
      enabled: true,
      createdAt: new Date()
    };

    this.webhooks.push(webhook);

    console.log(`[WEBHOOK] Registrado: ${url}`);

    return webhook;
  }

  async dispatchEvent(event, data) {
    const relevantWebhooks = this.webhooks.filter(
      w => w.enabled && w.events.includes(event)
    );

    if (relevantWebhooks.length === 0) {
      console.log(`[WEBHOOK] Nenhum webhook para evento: ${event}`);
      return;
    }

    const payload = {
      event,
      timestamp: Date.now(),
      data
    };

    for (const webhook of relevantWebhooks) {
      try {
        console.log(`[WEBHOOK] Enviando para: ${webhook.url}`);

        await axios.post(webhook.url, payload, {
          timeout: 10000,
          headers: { 'Content-Type': 'application/json' }
        });

        console.log(`[WEBHOOK] Sucesso: ${webhook.url}`);
      } catch (error) {
        console.error(`[WEBHOOK] Falha: ${webhook.url}`, error.message);
      }
    }
  }

  deleteWebhook(webhookId) {
    const index = this.webhooks.findIndex(w => w.id === webhookId);
    if (index !== -1) {
      this.webhooks.splice(index, 1);
      console.log(`[WEBHOOK] Deletado: ${webhookId}`);
      return true;
    }
    return false;
  }

  listWebhooks() {
    return this.webhooks;
  }
}

module.exports = WebhookManager;
