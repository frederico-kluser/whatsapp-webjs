# WhatsApp + n8n Integration (whatsapp-web.js)

Integração WhatsApp + n8n usando whatsapp-web.js via API REST e webhooks.

## Fase Atual e O Que Falta

**Fase: POC funcional (v0.3.0)** — a integração básica está completa e validada.

**Implementado:**
- API REST com sessão única WhatsApp (auto-connect, QR no terminal)
- Envio de texto, áudio (com simulação de gravação), imagens e arquivos
- Recebimento de mensagens, mensagens próprias e replies via webhook
- Download automático de mídia recebida (áudio, imagem, vídeo, documento) em base64
- Nodes n8n customizados (Action + Trigger) com auto-registro de webhook
- Tracking de messageId para rastreamento

**Falta para produção:**
- [ ] Segurança HMAC-SHA256 nos webhooks
- [ ] Multi-sessão (múltiplas contas WhatsApp)
- [ ] Persistência (PostgreSQL/MongoDB para webhooks e sessões)
- [ ] Retry logic com backoff para webhooks falhados
- [ ] Envio de vídeo e localização
- [ ] Suporte a grupos WhatsApp
- [ ] Docker / containerização
- [ ] Monitoring e logs estruturados
- [ ] Envio de contato
- [ ] Read receipts / status online

---

## Estrutura

```
whatsapp-webjs/
├── poc-api/                        # API Node.js (Express + whatsapp-web.js)
│   ├── index.js                    # Servidor com 9 endpoints
│   ├── session.js                  # SessionManager (WhatsApp)
│   ├── webhook.js                  # WebhookManager (notificações)
│   ├── test-api.js                 # Teste automático
│   ├── test-new-features.js        # Teste messageId/replies
│   └── example.js                  # Código de exemplo
│
├── n8n-nodes-whatsapp-poc/         # Custom nodes n8n
│   ├── credentials/
│   │   └── WhatsAppPocApi.credentials.ts
│   ├── nodes/
│   │   ├── WhatsAppPoc/            # Action Node (enviar)
│   │   └── WhatsAppPocTrigger/     # Trigger Node (receber)
│   ├── install.sh / uninstall.sh
│   └── rebuild.sh
│
└── README.md                       # Este arquivo
```

---

## Quick Start (~8 minutos)

### 1. Iniciar API

```bash
cd poc-api
npm install
npm start
```

O QR Code aparece direto no terminal. Escaneie com WhatsApp.

### 2. Instalar nodes n8n

```bash
cd n8n-nodes-whatsapp-poc
./install.sh
pkill -f n8n && n8n start
```

### 3. Configurar credencial no n8n

1. Abra http://localhost:5678
2. Settings → Credentials → New Credential
3. Busque "WhatsApp POC API"
4. API URL: `http://localhost:3000`
5. Save

### 4. Usar

**Enviar mensagem:**
```
Manual Trigger → WhatsApp POC (Phone: 5511999999999, Message: Olá!)
```

**Receber e responder:**
```
WhatsApp POC Trigger → Code (processar) → WhatsApp POC (responder)
```

**Com IA:**
```
WhatsApp POC Trigger → OpenAI Chat Model → WhatsApp POC
```

---

## API Endpoints

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/health` | Health check |
| GET | `/session/status` | Status do WhatsApp |
| POST | `/session/send` | Enviar texto (`to`, `text`) |
| POST | `/session/send-audio` | Enviar áudio MP3 base64 (`to`, `audio`) |
| POST | `/session/send-image` | Enviar imagem base64 (`to`, `image`, `mimeType?`, `caption?`) |
| POST | `/session/send-file` | Enviar documento base64 (`to`, `file`, `mimeType`, `filename`, `caption?`) |
| POST | `/webhooks/register` | Registrar webhook (`url`, `events[]`) |
| GET | `/webhooks` | Listar webhooks |
| DELETE | `/webhooks/:id` | Deletar webhook |

**Eventos de webhook:** `message`, `message_own`, `message_reply`

---

## n8n Nodes

### WhatsApp POC (Action Node)

4 operações: Send Message, Send Audio, Send Image, Send File. Retorna `messageId` para rastreamento.

### WhatsApp POC Trigger (Trigger Node)

3 tipos de evento:
- **Message Received** (`message`) — mensagens de outros contatos
- **Own Message Sent** (`message_own`) — mensagens enviadas por você
- **Reply Received** (`message_reply`) — respostas com `quotedMessageId`

Auto-registra webhook ao ativar workflow, auto-remove ao desativar.

Suporte completo a mídia recebida: array `files[]` com base64 de áudio, imagem, vídeo, documento.

---

## Troubleshooting

**Build falha (TypeScript):**
```bash
cd n8n-nodes-whatsapp-poc
rm -rf node_modules package-lock.json
npm install && npm run build
```

**Nodes não aparecem no n8n:**
```bash
cd n8n-nodes-whatsapp-poc
./install.sh
pkill -f n8n && n8n start
```

**Webhook não registra:**
```bash
curl http://localhost:3000/health          # API rodando?
curl http://localhost:3000/webhooks        # Webhooks registrados?
# Desative e reative o workflow no n8n
```

**Reinstalação completa:**
```bash
cd n8n-nodes-whatsapp-poc
rm -rf node_modules package-lock.json dist
cd ~/.n8n/custom && rm -rf node_modules package-lock.json
cd -
./install.sh
pkill -f n8n && n8n start
```

---

## Referências Técnicas

- **whatsapp-web.js**: biblioteca Node.js não-oficial para WhatsApp Web via Puppeteer. Requer Node 18+, ~100-200MB RAM por sessão
- **Limitações**: risco de ban (API não-oficial), memory leaks após dias, buttons/lists depreciados, vídeos requerem Chrome completo
- **Alternativa oficial**: WhatsApp Business Cloud API (preço por mensagem, conversas de atendimento gratuitas e ilimitadas desde nov/2024)

---

## Licença

MIT
