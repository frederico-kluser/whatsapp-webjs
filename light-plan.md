# WhatsApp + n8n: Light Plan - POC Rápida

## 🎯 Objetivo

Validar rapidamente a viabilidade de integrar WhatsApp com n8n através de uma POC minimalista que:
1. **Recebe mensagens** WhatsApp (conteúdo + remetente)
2. **Envia mensagens** de texto para números
3. **Conecta com n8n** via nodes básicos

**Foco:** Velocidade de implementação e validação da arquitetura.

---

## 📦 Escopo Reduzido da POC

### O que INCLUIR (MVP)
- ✅ API Node.js simples (Express)
- ✅ Sessão única WhatsApp (1 conta)
- ✅ Webhook em memória (sem CRUD, sem banco)
- ✅ Envio de mensagem texto
- ✅ Recebimento de mensagem
- ✅ 2 nodes n8n básicos (Action + Trigger)

### O que DEIXAR FORA (v1)
- ❌ Multi-tenant (múltiplas sessões)
- ❌ Redis/Bull (fila)
- ❌ Banco de dados
- ❌ HMAC-SHA256 (segurança)
- ❌ Retry logic
- ❌ Mídia (imagens, áudio)
- ❌ Grupos
- ❌ Docker

---

## 🏗️ Arquitetura Simplificada

```
┌─────────────────────────────────────┐
│   API Node.js (Express)             │
│                                     │
│  ┌───────────────────────────────┐ │
│  │ SessionManager                │ │
│  │  - 1 sessão WhatsApp          │ │
│  │  - Eventos em memória         │ │
│  └───────────────────────────────┘ │
│                                     │
│  ┌───────────────────────────────┐ │
│  │ WebhookManager (Simples)      │ │
│  │  - Array em memória           │ │
│  │  - POST direto (sem HMAC)     │ │
│  └───────────────────────────────┘ │
│                                     │
│  Endpoints:                         │
│  - POST /session/create             │
│  - POST /session/send               │
│  - POST /webhooks/register          │
└─────────────────────────────────────┘
            ↓ HTTP Webhooks
┌─────────────────────────────────────┐
│   n8n Instance                      │
│                                     │
│  ┌───────────────────────────────┐ │
│  │ WhatsApp Action Node          │ │
│  │  - Enviar mensagem            │ │
│  └───────────────────────────────┘ │
│                                     │
│  ┌───────────────────────────────┐ │
│  │ WhatsApp Trigger Node         │ │
│  │  - Receber mensagem           │ │
│  │  - Auto-registro webhook      │ │
│  └───────────────────────────────┘ │
└─────────────────────────────────────┘
```

---

## 💻 Implementação da API

### Estrutura mínima

```
poc-api/
├── package.json
├── index.js          # Server principal
├── session.js        # SessionManager simplificado
└── webhook.js        # WebhookManager simplificado
```

### package.json

```json
{
  "name": "whatsapp-api-poc",
  "version": "0.1.0",
  "main": "index.js",
  "scripts": {
    "start": "node index.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "cors": "^2.8.5",
    "whatsapp-web.js": "^1.34.1",
    "qrcode": "^1.5.3"
  }
}
```

### session.js - SessionManager Simples

```javascript
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode');

class SessionManager {
  constructor(webhookManager) {
    this.client = null;
    this.webhookManager = webhookManager;
    this.sessionData = {
      status: 'disconnected',
      qrCode: null,
      phoneNumber: null
    };
  }

  async createSession() {
    if (this.client) {
      throw new Error('Session already exists');
    }

    this.client = new Client({
      authStrategy: new LocalAuth({ clientId: 'poc-session' }),
      puppeteer: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu'
        ]
      }
    });

    this.setupEvents();

    await this.client.initialize();

    return this.sessionData;
  }

  setupEvents() {
    // QR Code
    this.client.on('qr', async (qr) => {
      console.log('[QR] QR Code recebido');
      this.sessionData.qrCode = await qrcode.toDataURL(qr);
      this.sessionData.status = 'qr_code';
    });

    // Pronto
    this.client.on('ready', () => {
      console.log('[READY] WhatsApp conectado!');
      const info = this.client.info;
      this.sessionData.status = 'connected';
      this.sessionData.phoneNumber = info?.wid?.user;
      this.sessionData.qrCode = null;
    });

    // Mensagem recebida
    this.client.on('message', async (msg) => {
      // Ignorar mensagens próprias
      if (msg.fromMe) return;

      console.log(`[MESSAGE] De: ${msg.from} | Texto: ${msg.body}`);

      const messageData = {
        id: msg.id._serialized,
        from: msg.from,
        fromNumber: msg.from.replace('@c.us', ''),
        body: msg.body,
        timestamp: msg.timestamp,
        hasMedia: msg.hasMedia
      };

      // Disparar webhook
      await this.webhookManager.dispatchEvent('message', messageData);
    });

    // Desconectado
    this.client.on('disconnected', () => {
      console.log('[DISCONNECTED] WhatsApp desconectado');
      this.sessionData.status = 'disconnected';
      this.client = null;
    });
  }

  async sendMessage(to, text) {
    if (!this.client) {
      throw new Error('Session not initialized');
    }

    // Adicionar @c.us se não tiver
    const chatId = to.includes('@c.us') ? to : `${to}@c.us`;

    const message = await this.client.sendMessage(chatId, text);

    return {
      id: message.id._serialized,
      to: chatId,
      body: text,
      timestamp: message.timestamp
    };
  }

  getStatus() {
    return this.sessionData;
  }
}

module.exports = SessionManager;
```

### webhook.js - WebhookManager Simples

```javascript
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
```

### index.js - Server Principal

```javascript
const express = require('express');
const cors = require('cors');
const SessionManager = require('./session');
const WebhookManager = require('./webhook');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Managers
const webhookManager = new WebhookManager();
const sessionManager = new SessionManager(webhookManager);

// ========== ROUTES ==========

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date() });
});

// Criar sessão WhatsApp
app.post('/session/create', async (req, res) => {
  try {
    const session = await sessionManager.createSession();
    res.json({
      success: true,
      session
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Status da sessão
app.get('/session/status', (req, res) => {
  const status = sessionManager.getStatus();
  res.json(status);
});

// Enviar mensagem
app.post('/session/send', async (req, res) => {
  try {
    const { to, text } = req.body;

    if (!to || !text) {
      return res.status(400).json({
        success: false,
        error: 'Parâmetros "to" e "text" são obrigatórios'
      });
    }

    const result = await sessionManager.sendMessage(to, text);

    res.json({
      success: true,
      message: result
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Registrar webhook
app.post('/webhooks/register', (req, res) => {
  try {
    const { url, events } = req.body;

    if (!url) {
      return res.status(400).json({
        success: false,
        error: 'Parâmetro "url" é obrigatório'
      });
    }

    const webhook = webhookManager.registerWebhook(url, events);

    res.json({
      success: true,
      webhook
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message
    });
  }
});

// Listar webhooks
app.get('/webhooks', (req, res) => {
  const webhooks = webhookManager.listWebhooks();
  res.json({ webhooks });
});

// Deletar webhook
app.delete('/webhooks/:webhookId', (req, res) => {
  const { webhookId } = req.params;
  const deleted = webhookManager.deleteWebhook(webhookId);

  if (deleted) {
    res.json({ success: true, message: 'Webhook deletado' });
  } else {
    res.status(404).json({ success: false, error: 'Webhook não encontrado' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 API WhatsApp POC rodando em http://localhost:${PORT}`);
  console.log(`\nEndpoints disponíveis:`);
  console.log(`  POST   /session/create       - Criar sessão WhatsApp`);
  console.log(`  GET    /session/status       - Ver status da sessão`);
  console.log(`  POST   /session/send         - Enviar mensagem`);
  console.log(`  POST   /webhooks/register    - Registrar webhook`);
  console.log(`  GET    /webhooks             - Listar webhooks`);
  console.log(`  DELETE /webhooks/:id         - Deletar webhook\n`);
});
```

---

## 🔌 n8n Nodes Simplificados

### WhatsApp Action Node (Enviar Mensagem)

Crie em: `n8n-nodes-whatsapp-poc/nodes/WhatsApp/WhatsApp.node.ts`

```typescript
import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  NodeConnectionType,
} from 'n8n-workflow';

export class WhatsAppPOC implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'WhatsApp POC',
    name: 'whatsAppPoc',
    icon: 'file:whatsapp.svg',
    group: ['communication'],
    version: 1,
    description: 'Enviar mensagens WhatsApp (POC)',
    defaults: {
      name: 'WhatsApp POC',
    },
    inputs: [NodeConnectionType.Main],
    outputs: [NodeConnectionType.Main],
    properties: [
      {
        displayName: 'API URL',
        name: 'apiUrl',
        type: 'string',
        default: 'http://localhost:3000',
        required: true,
        description: 'URL da API WhatsApp',
      },
      {
        displayName: 'Número',
        name: 'to',
        type: 'string',
        default: '',
        required: true,
        placeholder: '5511999999999',
        description: 'Número com código do país (sem +)',
      },
      {
        displayName: 'Mensagem',
        name: 'text',
        type: 'string',
        typeOptions: {
          rows: 4,
        },
        default: '',
        required: true,
        description: 'Texto da mensagem',
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];

    for (let i = 0; i < items.length; i++) {
      const apiUrl = this.getNodeParameter('apiUrl', i) as string;
      const to = this.getNodeParameter('to', i) as string;
      const text = this.getNodeParameter('text', i) as string;

      try {
        const response = await this.helpers.request({
          method: 'POST',
          url: `${apiUrl}/session/send`,
          body: {
            to,
            text,
          },
          json: true,
        });

        returnData.push({
          json: response,
          pairedItem: { item: i },
        });
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({
            json: {
              error: error.message,
            },
            pairedItem: { item: i },
          });
          continue;
        }
        throw error;
      }
    }

    return [returnData];
  }
}
```

### WhatsApp Trigger Node (Receber Mensagem)

Crie em: `n8n-nodes-whatsapp-poc/nodes/WhatsAppTrigger/WhatsAppTrigger.node.ts`

```typescript
import {
  INodeType,
  INodeTypeDescription,
  IWebhookFunctions,
  IWebhookResponseData,
  IHookFunctions,
  NodeConnectionType,
} from 'n8n-workflow';

export class WhatsAppTriggerPOC implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'WhatsApp Trigger POC',
    name: 'whatsAppTriggerPoc',
    icon: 'file:whatsapp.svg',
    group: ['trigger'],
    version: 1,
    description: 'Recebe mensagens WhatsApp (POC)',
    defaults: {
      name: 'WhatsApp Trigger POC',
    },
    inputs: [],
    outputs: [NodeConnectionType.Main],
    webhooks: [
      {
        name: 'default',
        httpMethod: 'POST',
        responseMode: 'onReceived',
        path: 'whatsapp',
      },
    ],
    properties: [
      {
        displayName: 'API URL',
        name: 'apiUrl',
        type: 'string',
        default: 'http://localhost:3000',
        required: true,
        description: 'URL da API WhatsApp',
      },
    ],
  };

  webhookMethods = {
    default: {
      async checkExists(this: IHookFunctions): Promise<boolean> {
        const webhookData = this.getWorkflowStaticData('node');
        return !!webhookData.webhookId;
      },

      async create(this: IHookFunctions): Promise<boolean> {
        const apiUrl = this.getNodeParameter('apiUrl') as string;
        const webhookUrl = this.getNodeWebhookUrl('default') as string;
        const webhookData = this.getWorkflowStaticData('node');

        const response = await this.helpers.request({
          method: 'POST',
          url: `${apiUrl}/webhooks/register`,
          body: {
            url: webhookUrl,
            events: ['message'],
          },
          json: true,
        });

        webhookData.webhookId = response.webhook.id;

        console.log('Webhook registrado:', response.webhook.id);

        return true;
      },

      async delete(this: IHookFunctions): Promise<boolean> {
        const apiUrl = this.getNodeParameter('apiUrl') as string;
        const webhookData = this.getWorkflowStaticData('node');

        if (!webhookData.webhookId) {
          return true;
        }

        try {
          await this.helpers.request({
            method: 'DELETE',
            url: `${apiUrl}/webhooks/${webhookData.webhookId}`,
            json: true,
          });

          delete webhookData.webhookId;

          console.log('Webhook deletado');

          return true;
        } catch (error) {
          return false;
        }
      },
    },
  };

  async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
    const body = this.getBodyData();

    return {
      workflowData: [this.helpers.returnJsonArray([body])],
    };
  }
}
```

---

## 🚀 Tutorial de Implementação

### Passo 1: Criar API

```bash
# Criar pasta
mkdir whatsapp-poc-api
cd whatsapp-poc-api

# Criar arquivos
touch package.json index.js session.js webhook.js

# Copiar código dos arquivos acima

# Instalar dependências
npm install

# Iniciar servidor
npm start
```

### Passo 2: Testar API

```bash
# 1. Criar sessão WhatsApp
curl -X POST http://localhost:3000/session/create

# 2. Ver QR Code
curl http://localhost:3000/session/status

# Copie o qrCode (base64) e visualize em: https://base64.guru/converter/decode/image

# 3. Após escanear, verificar status
curl http://localhost:3000/session/status
# Deve retornar: "status": "connected"

# 4. Enviar mensagem teste
curl -X POST http://localhost:3000/session/send \
  -H 'Content-Type: application/json' \
  -d '{
    "to": "5511999999999",
    "text": "Olá, teste!"
  }'
```

### Passo 3: Testar Webhook

```bash
# 1. Abrir webhook.site e copiar URL único
# https://webhook.site/seu-uuid-aqui

# 2. Registrar webhook
curl -X POST http://localhost:3000/webhooks/register \
  -H 'Content-Type: application/json' \
  -d '{
    "url": "https://webhook.site/seu-uuid-aqui",
    "events": ["message"]
  }'

# 3. Enviar mensagem WhatsApp para o número conectado
# 4. Ver payload no webhook.site
```

### Passo 4: Criar n8n Nodes

```bash
# Criar projeto node
npm create @n8n/node@latest

# Nome: n8n-nodes-whatsapp-poc

# Copiar código dos nodes acima para:
# - nodes/WhatsApp/WhatsApp.node.ts
# - nodes/WhatsAppTrigger/WhatsAppTrigger.node.ts

# Build
npm run build

# Testar localmente
npm run dev
```

### Passo 5: Workflows no n8n

O plano contempla **3 formas** de usar os nodes:

#### 📱 Workflow 1: Enviar Mensagem Direta (Sem Receber)

Você pode **iniciar conversas** ou **enviar notificações** para qualquer número:

```
Manual Trigger
    ↓
WhatsApp POC (Action Node)
  API URL: http://localhost:3000
  Número: 5511999999999
  Mensagem: Teste via n8n!
```

**Casos de uso:**
- Enviar notificações agendadas
- Alertas de sistema
- Mensagens em massa
- Iniciar conversas proativamente

---

#### 🔄 Workflow 2: Responder Mensagem Diretamente

Recebe mensagem e **responde imediatamente** sem processamento:

```
WhatsApp Trigger POC
  API URL: http://localhost:3000
    ↓
WhatsApp POC (Action Node)
  Número: {{$json.data.fromNumber}}
  Mensagem: Obrigado pela mensagem!
```

**Casos de uso:**
- Auto-resposta instantânea
- Confirmação de recebimento
- Mensagem de ausência

---

#### 🧠 Workflow 3: Receber → Processar → Responder (MAIS IMPORTANTE)

Este é o **fluxo principal** que você quer validar! Permite **processar a mensagem** com outros nodes antes de responder:

```
WhatsApp Trigger POC
  API URL: http://localhost:3000
    ↓
[PROCESSAMENTO - Pode ser qualquer coisa aqui]
    │
    ├─→ Code Node (lógica customizada)
    ├─→ IF Node (condicionais)
    ├─→ Switch Node (múltiplos caminhos)
    ├─→ HTTP Request (consultar APIs)
    ├─→ Database (buscar dados)
    ├─→ AI Node (processar com IA)
    └─→ Qualquer outro node n8n...
    ↓
WhatsApp POC (Action Node)
  Número: {{$json.to}}
  Mensagem: {{$json.response}}
```

**Exemplo concreto - Echo Bot com processamento:**

```
WhatsApp Trigger POC
    ↓
Code Node
  // Processar a mensagem recebida
  const message = $json.data.body;
  const from = $json.data.fromNumber;

  console.log('Recebi:', message, 'de:', from);

  // Lógica de processamento
  let response;
  if (message.toLowerCase().includes('oi')) {
    response = 'Olá! Como posso ajudar?';
  } else if (message.toLowerCase().includes('ajuda')) {
    response = 'Comandos: oi, ajuda, status';
  } else {
    response = `Você disse: ${message}`;
  }

  return [{
    json: {
      to: from,
      response: response
    }
  }];
    ↓
WhatsApp POC (Action Node)
  Número: {{$json.to}}
  Mensagem: {{$json.response}}
```

**Exemplo avançado - Integração com API externa:**

```
WhatsApp Trigger POC
    ↓
IF Node (verificar comando)
  Condition: {{$json.data.body}} starts with "clima"
    │
    ├─[TRUE]─→ Code (extrair cidade)
    │              ↓
    │          HTTP Request (API de clima)
    │              ↓
    │          Code (formatar resposta)
    │              ↓
    │          WhatsApp POC (enviar clima)
    │
    └─[FALSE]─→ WhatsApp POC (enviar "comando não encontrado")
```

**Exemplo com IA:**

```
WhatsApp Trigger POC
    ↓
OpenAI Node (processar com GPT)
  Prompt: Você é um assistente. Responda: {{$json.data.body}}
    ↓
Code (preparar resposta)
  return [{
    json: {
      to: $json.data.fromNumber,
      text: $item(0).$json.choices[0].message.content
    }
  }];
    ↓
WhatsApp POC (Action Node)
  Número: {{$json.to}}
  Mensagem: {{$json.text}}
```

---

#### 🌐 Workflow 4: Múltiplos Destinatários

Enviar para vários números de uma vez:

```
Manual Trigger
    ↓
Code (gerar lista)
  return [
    { json: { to: '5511111111111', text: 'Oi pessoa 1' } },
    { json: { to: '5511222222222', text: 'Oi pessoa 2' } },
    { json: { to: '5511333333333', text: 'Oi pessoa 3' } }
  ];
    ↓
WhatsApp POC (Action Node)
  Número: {{$json.to}}
  Mensagem: {{$json.text}}
```

---

### 🎯 Resumo das Capacidades

| Capacidade | Contemplado? | Como usar |
|------------|--------------|-----------|
| **Receber mensagens** | ✅ | WhatsApp Trigger POC |
| **Enviar para qualquer número** | ✅ | WhatsApp POC (Action) com parâmetro "to" |
| **Responder mensagem recebida** | ✅ | Trigger → Action (usar `$json.data.fromNumber`) |
| **Processar antes de responder** | ✅ | Trigger → [Nodes] → Action |
| **Iniciar conversa** | ✅ | Manual Trigger → Action |
| **Integrar com APIs** | ✅ | Trigger → HTTP Request → Action |
| **IA no meio do fluxo** | ✅ | Trigger → OpenAI/AI → Action |

**O plano CONTEMPLA TOTALMENTE** o que você precisa! Os nodes são **independentes** e **flexíveis**:

- **Action Node** envia para QUALQUER número (não apenas responde)
- **Trigger Node** apenas recebe e passa dados adiante
- Você pode **processar com quantos nodes quiser** entre receber e enviar

---

## ✅ Checklist de Validação

### API
- [ ] Servidor inicia sem erros
- [ ] POST /session/create retorna QR code
- [ ] QR code escaneia e conecta
- [ ] Status muda para "connected"
- [ ] POST /session/send envia mensagem
- [ ] Webhook é registrado
- [ ] Mensagem recebida dispara webhook

### n8n Nodes
- [ ] Nodes aparecem no n8n
- [ ] Action Node envia mensagem
- [ ] Trigger Node registra webhook
- [ ] Webhook é acionado ao receber mensagem
- [ ] Workflow recebe dados corretos
- [ ] Webhook é deletado ao desativar workflow

### Fluxo Completo
- [ ] Enviar mensagem via n8n funciona
- [ ] Receber mensagem via webhook funciona
- [ ] Resposta automática funciona
- [ ] Dados estão no formato correto

---

## 📊 Dados Esperados

### Payload Webhook (Mensagem Recebida)

```json
{
  "event": "message",
  "timestamp": 1728645000000,
  "data": {
    "id": "true_5511999999999@c.us_ABC123",
    "from": "5511999999999@c.us",
    "fromNumber": "5511999999999",
    "body": "Olá, como vai?",
    "timestamp": 1728645000,
    "hasMedia": false
  }
}
```

### Resposta API (Enviar Mensagem)

```json
{
  "success": true,
  "message": {
    "id": "true_5511988888888@c.us_DEF456",
    "to": "5511988888888@c.us",
    "body": "Resposta automática",
    "timestamp": 1728645010
  }
}
```

---

## 🎯 Próximos Passos (Após Validação)

Se a POC funcionar perfeitamente, considere:

1. **Adicionar segurança**: HMAC-SHA256 nos webhooks
2. **Multi-sessão**: Suporte a múltiplas contas WhatsApp
3. **Persistência**: Salvar webhooks em banco de dados
4. **Retry logic**: Retentar webhooks falhados
5. **Mídia**: Suporte a imagens, áudio, vídeo
6. **Grupos**: Gerenciar grupos WhatsApp
7. **Docker**: Containerizar a aplicação
8. **Monitoring**: Logs e métricas

---

## 🐛 Troubleshooting

### API não inicia
```bash
# Verificar Node.js
node --version  # Deve ser v18+

# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

### QR Code não aparece
```bash
# Limpar cache
rm -rf .wwebjs_auth .wwebjs_cache

# Reiniciar API
npm start
```

### Webhook não dispara
```bash
# Verificar se está registrado
curl http://localhost:3000/webhooks

# Verificar logs da API
# Deve aparecer: [WEBHOOK] Enviando para: ...

# Testar URL manualmente
curl -X POST https://webhook.site/seu-uuid \
  -H 'Content-Type: application/json' \
  -d '{"test": true}'
```

### n8n node não aparece
```bash
# Rebuild
npm run build

# Verificar package.json
# Deve ter: "keywords": ["n8n-community-node-package"]

# Reiniciar n8n
pkill n8n
n8n start
```

---

## 📝 Conclusão

Esta POC simplificada valida os conceitos principais:
- ✅ API Node.js com whatsapp-web.js funciona
- ✅ Webhooks podem notificar n8n
- ✅ n8n nodes podem controlar WhatsApp
- ✅ Arquitetura desacoplada é viável

**Tempo estimado de implementação**: 2-4 horas

Após validação, consulte [whatsapp-api-webhook-architecture.md](./whatsapp-api-webhook-architecture.md) para versão completa com segurança, escalabilidade e produção-ready.
