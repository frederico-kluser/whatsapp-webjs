# WhatsApp API POC

API Node.js simplificada para integração WhatsApp + n8n usando whatsapp-web.js.

## Fase Atual e O Que Falta

**Fase: POC funcional (v0.1.0)** — sessão única, sem persistência, sem segurança.

**Implementado:**
- [x] Conexão automática ao WhatsApp no startup (QR no terminal)
- [x] Envio de texto, áudio (MP3 com simulação de gravação), imagem e arquivo
- [x] Recebimento de mensagens com download automático de mídia em base64
- [x] 3 tipos de evento: `message`, `message_own`, `message_reply`
- [x] Detecção automática de replies com `quotedMessageId`
- [x] Retorno de `messageId` para rastreamento
- [x] Validação de tamanho (16MB imagens, 100MB documentos)

**Falta:**
- [ ] Multi-sessão (múltiplas contas)
- [ ] Persistência de webhooks (atualmente em memória)
- [ ] HMAC-SHA256 para segurança dos webhooks
- [ ] Retry logic para webhooks falhados
- [ ] Envio de vídeo, localização, contato
- [ ] Suporte a grupos
- [ ] Docker

---

## Quick Start

```bash
npm install
npm start
```

O servidor inicia na porta 3000, conecta ao WhatsApp automaticamente e exibe o QR Code no terminal. Escaneie com WhatsApp.

Verificar status:
```bash
curl http://localhost:3000/session/status
# Aguarde até "status": "connected"
```

---

## Endpoints

### Health Check
```bash
GET /health
# → {"status":"ok","timestamp":"..."}
```

### Status do WhatsApp
```bash
GET /session/status
# → {"status":"connected","phoneNumber":"5511999999999"}
```

Status possíveis: `initializing`, `qr_code`, `connected`, `auth_failure`, `disconnected`

### Enviar Texto
```bash
POST /session/send
Content-Type: application/json

{"to": "5511999999999", "text": "Olá!"}
```

Resposta:
```json
{
  "success": true,
  "message": {
    "messageId": "true_5511999999999@c.us_ABC123",
    "to": "5511999999999@c.us",
    "toNumber": "5511999999999",
    "body": "Olá!",
    "timestamp": 1728645000,
    "ack": 1
  }
}
```

### Enviar Áudio (MP3 como voz)
```bash
POST /session/send-audio
Content-Type: application/json

{"to": "5511999999999", "audio": "BASE64_DO_AUDIO_MP3"}
```

Calcula duração automaticamente, simula "gravando..." proporcional à duração, envia como mensagem de voz.

### Enviar Imagem
```bash
POST /session/send-image
Content-Type: application/json

{
  "to": "5511999999999",
  "image": "BASE64_DA_IMAGEM",
  "mimeType": "image/jpeg",
  "caption": "Legenda opcional"
}
```

Limite: 16MB. Formatos: JPEG, PNG, WebP, GIF.

### Enviar Arquivo/Documento
```bash
POST /session/send-file
Content-Type: application/json

{
  "to": "5511999999999",
  "file": "BASE64_DO_ARQUIVO",
  "mimeType": "application/pdf",
  "filename": "documento.pdf",
  "caption": "Legenda opcional"
}
```

Limite: 100MB. Formatos: PDF, ZIP, RAR, Office, TXT, MP3, MP4, etc.

### Registrar Webhook
```bash
POST /webhooks/register
Content-Type: application/json

{"url": "https://seu-n8n.com/webhook/whatsapp", "events": ["message"]}
```

Eventos disponíveis: `message`, `message_own`, `message_reply`

### Listar Webhooks
```bash
GET /webhooks
```

### Deletar Webhook
```bash
DELETE /webhooks/:webhookId
```

---

## Payloads de Webhook

### Mensagem recebida (`message`)
```json
{
  "event": "message",
  "timestamp": 1728645000000,
  "data": {
    "id": "true_5511999999999@c.us_ABC123",
    "from": "5511999999999@c.us",
    "fromNumber": "5511999999999",
    "body": "Olá!",
    "timestamp": 1728645000,
    "hasMedia": false
  }
}
```

### Com mídia (áudio, imagem, vídeo, documento)
```json
{
  "event": "message",
  "data": {
    "hasMedia": true,
    "files": [
      {
        "mimetype": "audio/ogg; codecs=opus",
        "data": "BASE64...",
        "filename": null
      }
    ]
  }
}
```

### Mensagem própria (`message_own`)
```json
{
  "event": "message_own",
  "data": {
    "fromNumber": "5511999999999",
    "body": "Mensagem enviada por mim"
  }
}
```

### Reply (`message_reply`)
```json
{
  "event": "message_reply",
  "data": {
    "body": "Resposta",
    "fromNumber": "5511999999999",
    "isReply": true,
    "quotedMessageId": "true_5511999999999@c.us_ORIGINAL123",
    "quotedMessage": {
      "id": "true_5511999999999@c.us_ORIGINAL123",
      "body": "Mensagem original",
      "from": "5511888888888@c.us"
    }
  }
}
```

---

## Testes

```bash
npm test              # Teste básico (edite test-api.js linha 65 com seu número)
npm run test:new      # Teste messageId, message_own, message_reply
```

---

## Troubleshooting

**API não inicia:** `node --version` deve ser v18+

**QR Code não aparece:** `rm -rf .wwebjs_auth .wwebjs_cache && npm start`

**Mensagem não envia:** verifique `curl http://localhost:3000/session/status` → deve ser `connected`

---

## Requisitos

- Node.js v18+
- ~512MB RAM (Chrome/Puppeteer)

## Licença

MIT

## 🎯 Características

Esta API conecta automaticamente ao WhatsApp no startup e mantém a conexão ativa, pronta para atender múltiplos nodes n8n simultaneamente.

### ✨ Como funciona

- **Conexão automática**: O WhatsApp conecta automaticamente ao executar `npm start`
- **QR Code no terminal**: QR code é exibido diretamente no terminal (não precisa acessar URL)
- **Sempre conectado**: A conexão permanece ativa e pronta para receber requisições
- **Multi-node**: Múltiplos nodes n8n podem usar a mesma API simultaneamente
- **Webhooks avançados**: Suporte a 3 tipos de eventos
  - `message` - Mensagens recebidas de outros
  - `message_own` - Mensagens enviadas por você (ex: para si mesmo)
  - `message_reply` - Respostas a mensagens anteriores
- **Message ID tracking**: Endpoint de envio retorna o ID da mensagem para rastreamento
- **Reply detection**: Detecta automaticamente quando uma mensagem é uma resposta
- **Suporte completo a mídia**: Download automático de arquivos (áudio, imagem, vídeo, documento) em base64
- **Envio de áudio com simulação realista**: Endpoint para enviar áudio MP3 com delay proporcional à duração (simula "gravando...")
- **Envio de imagens**: Endpoint dedicado para enviar imagens renderizadas com suporte a legenda
- **Envio de arquivos**: Endpoint para enviar qualquer tipo de documento (PDF, ZIP, Office, etc)
- **Validação automática de tamanho**: Bloqueia arquivos que excedem limites do WhatsApp (16MB/100MB)

## 🚀 Quick Start

### 1. Instalar dependências

```bash
npm install
```

### 2. Iniciar servidor

```bash
npm start
```

O servidor vai:
1. Iniciar na porta 3000
2. Conectar ao WhatsApp automaticamente
3. Exibir o QR Code no terminal (escaneie com seu WhatsApp)
4. Ficar pronto para receber requisições

**Exemplo de output:**

```
============================================================
🚀 API WhatsApp POC - http://localhost:3000
============================================================

Endpoints disponíveis:
  GET    /health              - Health check
  GET    /session/status      - Ver status do WhatsApp
  POST   /session/send        - Enviar mensagem texto
  POST   /session/send-audio  - Enviar áudio (MP3 base64)
  POST   /session/send-image  - Enviar imagem (base64)
  POST   /session/send-file   - Enviar arquivo/documento (base64)
  POST   /webhooks/register   - Registrar webhook
  GET    /webhooks            - Listar webhooks
  DELETE /webhooks/:id        - Deletar webhook

============================================================

🔄 Inicializando WhatsApp...

📱 QR CODE RECEBIDO - Escaneie com seu WhatsApp:

[QR CODE aparece aqui]

✅ Autenticação confirmada!

🚀 WhatsApp CONECTADO!
📞 Número: 5511999999999
```

### 3. Testar a API

Em **outro terminal**, execute:

```bash
npm test
```

O teste vai:
- ✅ Verificar se a API está rodando
- ✅ Aguardar WhatsApp conectar
- ✅ Enviar mensagem de teste
- ✅ Registrar webhook de exemplo

**Importante:** Edite `test-api.js` linha 65 e coloque seu número de teste!

## 📡 Endpoints

### Health Check

```bash
GET /health
```

**Resposta:**
```json
{
  "status": "ok",
  "timestamp": "2025-10-11T12:00:00.000Z"
}
```

### Ver Status do WhatsApp

```bash
GET /session/status
```

**Resposta (conectado):**
```json
{
  "status": "connected",
  "phoneNumber": "5511999999999"
}
```

**Resposta (aguardando QR):**
```json
{
  "status": "qr_code",
  "phoneNumber": null
}
```

**Status possíveis:**
- `initializing` - Inicializando cliente WhatsApp
- `qr_code` - Aguardando scan do QR
- `connected` - Conectado e pronto
- `auth_failure` - Falha na autenticação
- `disconnected` - Desconectado

### Enviar Mensagem

```bash
POST /session/send
Content-Type: application/json

{
  "to": "5511999999999",
  "text": "Olá!"
}
```

**Resposta:**
```json
{
  "success": true,
  "message": {
    "messageId": "true_5511999999999@c.us_ABC123",
    "id": "true_5511999999999@c.us_ABC123",
    "to": "5511999999999@c.us",
    "toNumber": "5511999999999",
    "body": "Olá!",
    "timestamp": 1728645000,
    "ack": 1
  }
}
```

**Campos da resposta:**
- `messageId` - **ID da mensagem enviada** (use este para rastrear a mensagem)
- `id` - Alias de `messageId` (mantido por compatibilidade)
- `to` - Número completo com sufixo @c.us
- `toNumber` - Número sem formatação
- `body` - Texto da mensagem
- `timestamp` - Unix timestamp
- `ack` - Status de confirmação (1=enviado, 2=recebido, 3=lido)

**Exemplo com curl:**
```bash
curl -X POST http://localhost:3000/session/send \
  -H 'Content-Type: application/json' \
  -d '{
    "to": "5511999999999",
    "text": "Teste via API!"
  }'
```

### Enviar Áudio

Envia áudio MP3 como mensagem de voz com simulação realista de "gravando...".

```bash
POST /session/send-audio
Content-Type: application/json

{
  "to": "5511999999999",
  "audio": "BASE64_DO_AUDIO_MP3"
}
```

**Comportamento:**
1. 📎 Calcula automaticamente a duração do áudio MP3
2. 🔴 Simula "gravando..." proporcional à duração (ex: áudio de 20s = espera 20s)
3. 📤 Envia como mensagem de voz (não como arquivo)
4. ⏱️ O destinatário vê "gravando..." antes de receber o áudio

**Resposta:**
```json
{
  "success": true,
  "audio": {
    "messageId": "true_5511999999999@c.us_ABC123",
    "id": "true_5511999999999@c.us_ABC123",
    "to": "5511999999999@c.us",
    "toNumber": "5511999999999",
    "type": "audio",
    "duration": 20.5,
    "timestamp": 1728645000,
    "ack": 1
  }
}
```

**Campos da resposta:**
- `messageId` - ID da mensagem enviada
- `type` - Sempre "audio"
- `duration` - Duração do áudio em segundos
- `timestamp` - Unix timestamp
- `ack` - Status de confirmação

**Exemplo com curl:**
```bash
# 1. Converter MP3 para base64
BASE64_AUDIO=$(base64 -i seu_audio.mp3)

# 2. Enviar via API
curl -X POST http://localhost:3000/session/send-audio \
  -H 'Content-Type: application/json' \
  -d "{
    \"to\": \"5511999999999\",
    \"audio\": \"$BASE64_AUDIO\"
  }"
```

**Exemplo com Node.js:**
```javascript
const fs = require('fs');
const axios = require('axios');

// Ler arquivo MP3
const audioBuffer = fs.readFileSync('./audio.mp3');
const audioBase64 = audioBuffer.toString('base64');

// Enviar via API
axios.post('http://localhost:3000/session/send-audio', {
  to: '5511999999999',
  audio: audioBase64
})
.then(response => {
  console.log('Áudio enviado!');
  console.log('Duração:', response.data.audio.duration, 'segundos');
})
.catch(error => {
  console.error('Erro:', error.response.data);
});
```

**Log esperado na API:**
```
🎤 Preparando envio de áudio para 5511999999999...
⏱️  Duração do áudio: 20.50s
🔴 Simulando gravação por 20.50s...
📤 Enviando áudio para 5511999999999...
✅ Áudio enviado - ID: true_5511999999999@c.us_ABC123
```

### Enviar Imagem

Envia imagem (JPEG, PNG, WebP) renderizada no WhatsApp.

```bash
POST /session/send-image
Content-Type: application/json

{
  "to": "5511999999999",
  "image": "BASE64_DA_IMAGEM",
  "mimeType": "image/jpeg",
  "caption": "Legenda opcional"
}
```

**Comportamento:**
1. 📸 Valida tamanho da imagem (máximo 16MB)
2. 🖼️ Envia como imagem renderizada (não como documento)
3. 📝 Suporta legenda opcional

**Limite de tamanho:** 16MB (WhatsApp)

**MIME types suportados:**
- `image/jpeg` (padrão)
- `image/png`
- `image/webp`
- `image/gif`

**Resposta:**
```json
{
  "success": true,
  "image": {
    "messageId": "true_5511999999999@c.us_ABC123",
    "id": "true_5511999999999@c.us_ABC123",
    "to": "5511999999999@c.us",
    "toNumber": "5511999999999",
    "type": "image",
    "mimeType": "image/jpeg",
    "size": 2.5,
    "caption": "Legenda opcional",
    "timestamp": 1728645000,
    "ack": 1
  }
}
```

**Exemplo com curl:**
```bash
# 1. Converter imagem para base64
BASE64_IMAGE=$(base64 -i foto.jpg)

# 2. Enviar via API
curl -X POST http://localhost:3000/session/send-image \
  -H 'Content-Type: application/json' \
  -d "{
    \"to\": \"5511999999999\",
    \"image\": \"$BASE64_IMAGE\",
    \"mimeType\": \"image/jpeg\",
    \"caption\": \"Olha essa foto!\"
  }"
```

**Exemplo com Node.js:**
```javascript
const fs = require('fs');
const axios = require('axios');

// Ler imagem
const imageBuffer = fs.readFileSync('./foto.jpg');
const imageBase64 = imageBuffer.toString('base64');

// Enviar via API
axios.post('http://localhost:3000/session/send-image', {
  to: '5511999999999',
  image: imageBase64,
  mimeType: 'image/jpeg',
  caption: 'Olha essa foto!'
})
.then(response => {
  console.log('Imagem enviada!');
  console.log('Tamanho:', response.data.image.size, 'MB');
})
.catch(error => {
  console.error('Erro:', error.response.data);
});
```

**Log esperado na API:**
```
📸 Preparando envio de imagem para 5511999999999...
   Tamanho: 2.50MB
📤 Enviando imagem para 5511999999999...
✅ Imagem enviada - ID: true_5511999999999@c.us_ABC123
```

### Enviar Arquivo/Documento

Envia qualquer tipo de arquivo (documento, ZIP, MP3, PDF, etc) como documento no WhatsApp.

```bash
POST /session/send-file
Content-Type: application/json

{
  "to": "5511999999999",
  "file": "BASE64_DO_ARQUIVO",
  "mimeType": "application/pdf",
  "filename": "documento.pdf",
  "caption": "Legenda opcional"
}
```

**Comportamento:**
1. 📎 Valida tamanho do arquivo (máximo 100MB)
2. 📄 Envia como documento (ícone de arquivo no WhatsApp)
3. 📝 Preserva nome e extensão do arquivo

**Limite de tamanho:** 100MB (WhatsApp)

**MIME types suportados:**
- `application/pdf` - PDF
- `application/zip` - ZIP
- `application/x-rar-compressed` - RAR
- `audio/mpeg` - MP3 (como documento, não como voz)
- `audio/mp4` - M4A
- `video/mp4` - MP4
- `application/msword` - DOC
- `application/vnd.openxmlformats-officedocument.wordprocessingml.document` - DOCX
- `application/vnd.ms-excel` - XLS
- `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` - XLSX
- `text/plain` - TXT
- `image/jpeg`, `image/png` - Imagens como documento

**Resposta:**
```json
{
  "success": true,
  "file": {
    "messageId": "true_5511999999999@c.us_ABC123",
    "id": "true_5511999999999@c.us_ABC123",
    "to": "5511999999999@c.us",
    "toNumber": "5511999999999",
    "type": "document",
    "filename": "documento.pdf",
    "mimeType": "application/pdf",
    "size": 5.2,
    "caption": "Legenda opcional",
    "timestamp": 1728645000,
    "ack": 1
  }
}
```

**Exemplo com curl:**
```bash
# 1. Converter arquivo para base64
BASE64_FILE=$(base64 -i documento.pdf)

# 2. Enviar via API
curl -X POST http://localhost:3000/session/send-file \
  -H 'Content-Type: application/json' \
  -d "{
    \"to\": \"5511999999999\",
    \"file\": \"$BASE64_FILE\",
    \"mimeType\": \"application/pdf\",
    \"filename\": \"documento.pdf\",
    \"caption\": \"Segue o documento\"
  }"
```

**Exemplo com Node.js:**
```javascript
const fs = require('fs');
const axios = require('axios');

// Ler arquivo
const fileBuffer = fs.readFileSync('./documento.pdf');
const fileBase64 = fileBuffer.toString('base64');

// Enviar via API
axios.post('http://localhost:3000/session/send-file', {
  to: '5511999999999',
  file: fileBase64,
  mimeType: 'application/pdf',
  filename: 'documento.pdf',
  caption: 'Segue o documento'
})
.then(response => {
  console.log('Arquivo enviado!');
  console.log('Tamanho:', response.data.file.size, 'MB');
})
.catch(error => {
  console.error('Erro:', error.response.data);
});
```

**Log esperado na API:**
```
📎 Preparando envio de arquivo para 5511999999999...
   Arquivo: documento.pdf
   Tipo: application/pdf
   Tamanho: 5.20MB
📤 Enviando arquivo para 5511999999999...
✅ Arquivo enviado - ID: true_5511999999999@c.us_ABC123
```

**Exemplo: Enviar MP3 como documento (não como voz):**
```bash
curl -X POST http://localhost:3000/session/send-file \
  -H 'Content-Type: application/json' \
  -d "{
    \"to\": \"5511999999999\",
    \"file\": \"$BASE64_MP3\",
    \"mimeType\": \"audio/mpeg\",
    \"filename\": \"musica.mp3\"
  }"
```

### Registrar Webhook

```bash
POST /webhooks/register
Content-Type: application/json

{
  "url": "https://seu-n8n.com/webhook/whatsapp",
  "events": ["message"]
}
```

**Resposta:**
```json
{
  "success": true,
  "webhook": {
    "id": "webhook_1728645000000",
    "url": "https://seu-n8n.com/webhook/whatsapp",
    "events": ["message"],
    "enabled": true,
    "createdAt": "2025-10-11T12:00:00.000Z"
  }
}
```

**Eventos disponíveis:**

A API suporta 3 tipos de eventos de webhook:

1. **`message`** - Mensagens recebidas de outros contatos
2. **`message_own`** - Mensagens enviadas pelo próprio usuário (ex: mensagens para si mesmo)
3. **`message_reply`** - Respostas/replies a mensagens anteriores

**Payload enviado ao webhook (evento: message):**
```json
{
  "event": "message",
  "timestamp": 1728645000000,
  "data": {
    "id": "true_5511999999999@c.us_ABC123",
    "from": "5511999999999@c.us",
    "fromNumber": "5511999999999",
    "body": "Texto da mensagem",
    "timestamp": 1728645000,
    "hasMedia": false,
    "fromMe": false,
    "files": []
  }
}
```

**Payload com arquivo de mídia (áudio, imagem, vídeo, documento):**
```json
{
  "event": "message",
  "timestamp": 1728645000000,
  "data": {
    "id": "true_5511999999999@c.us_ABC123",
    "from": "5511999999999@c.us",
    "fromNumber": "5511999999999",
    "body": "",
    "timestamp": 1728645000,
    "hasMedia": true,
    "fromMe": false,
    "files": [
      {
        "data": "BASE64_STRING_HERE...",
        "type": "audio/ogg; codecs=opus",
        "filename": "PTT-20231013-WA0001.opus"
      }
    ]
  }
}
```

**Tipos de mídia suportados:**
- Áudio: `audio/ogg`, `audio/mpeg`, `audio/mp4`
- Imagem: `image/jpeg`, `image/png`, `image/webp`
- Vídeo: `video/mp4`, `video/3gpp`
- Documento: `application/pdf`, `application/vnd.openxmlformats-officedocument.*`
- Sticker: `image/webp`

**Payload enviado ao webhook (evento: message_own):**

Este evento é disparado quando você envia uma mensagem pelo WhatsApp (ex: mensagem para você mesmo).

```json
{
  "event": "message_own",
  "timestamp": 1728645000000,
  "data": {
    "id": "true_5511999999999@c.us_ABC123",
    "to": "5511999999999@c.us",
    "toNumber": "5511999999999",
    "body": "Texto da mensagem",
    "timestamp": 1728645000,
    "hasMedia": false,
    "fromMe": true,
    "files": []
  }
}
```

**Payload enviado ao webhook (evento: message_reply):**

Este evento é disparado quando alguém responde (reply) uma mensagem.

```json
{
  "event": "message_reply",
  "timestamp": 1728645000000,
  "data": {
    "messageId": "true_5511999999999@c.us_NEW123",
    "quotedMessageId": "true_5511999999999@c.us_ORIGINAL123",
    "from": "5511999999999@c.us",
    "fromNumber": "5511999999999",
    "to": "5511888888888@c.us",
    "toNumber": "5511888888888",
    "body": "Texto da resposta",
    "timestamp": 1728645000,
    "fromMe": false,
    "hasMedia": false,
    "files": [],
    "quotedMessage": {
      "id": "true_5511999999999@c.us_ORIGINAL123",
      "body": "Texto da mensagem original",
      "from": "5511888888888@c.us",
      "fromNumber": "5511888888888",
      "timestamp": 1728644000,
      "fromMe": false,
      "hasMedia": false,
      "files": []
    }
  }
}
```

**Nota:** O campo `files` estará presente tanto no reply quanto na `quotedMessage`, permitindo processar mídias de ambas as mensagens (a resposta e a original).

**Registrando múltiplos eventos:**

```bash
curl -X POST http://localhost:3000/webhooks/register \
  -H 'Content-Type: application/json' \
  -d '{
    "url": "https://seu-n8n.com/webhook/whatsapp",
    "events": ["message", "message_own", "message_reply"]
  }'
```

### Listar Webhooks

```bash
GET /webhooks
```

**Resposta:**
```json
{
  "webhooks": [
    {
      "id": "webhook_1728645000000",
      "url": "https://seu-n8n.com/webhook/whatsapp",
      "events": ["message"],
      "enabled": true,
      "createdAt": "2025-10-11T12:00:00.000Z"
    }
  ]
}
```

### Deletar Webhook

```bash
DELETE /webhooks/:webhookId
```

**Exemplo:**
```bash
curl -X DELETE http://localhost:3000/webhooks/webhook_1728645000000
```

## 🧪 Testando

### Teste Automático (Recursos Básicos)

```bash
# Terminal 1: Iniciar API
npm start

# Terminal 2: Executar testes básicos
npm test
```

### Teste dos Novos Recursos (messageId, message_own, message_reply)

```bash
# Terminal 1: Iniciar API
npm start

# Terminal 2: Executar testes dos novos recursos
npm run test:new
```

Este teste vai:
- ✅ Enviar mensagem e verificar retorno do `messageId`
- ✅ Registrar webhooks para mensagens próprias (`message_own`)
- ✅ Registrar webhooks para replies (`message_reply`)
- ✅ Registrar webhook para todos os eventos
- ✅ Listar todos os webhooks

**Importante:**

1. Edite `test-new-features.js` linha 12 e coloque seu número de teste
2. (Opcional) Edite linha 11 com sua URL do webhook.site para ver os payloads
3. Execute testes manuais seguindo as instruções no terminal

### Teste Manual com n8n

1. **No n8n, crie um workflow com HTTP Request node:**

```javascript
// Node: HTTP Request - Enviar Mensagem
{
  "method": "POST",
  "url": "http://localhost:3000/session/send",
  "body": {
    "to": "5511999999999",
    "text": "Mensagem do n8n!"
  }
}
```

2. **Crie um Webhook node para receber mensagens:**

```javascript
// Node: Webhook - Receber Mensagens WhatsApp
// HTTP Method: POST
// Path: whatsapp

// Use a URL do webhook para registrar:
curl -X POST http://localhost:3000/webhooks/register \
  -H 'Content-Type: application/json' \
  -d '{
    "url": "https://seu-n8n.com/webhook/whatsapp",
    "events": ["message"]
  }'
```

### Teste com webhook.site

```bash
# 1. Abra https://webhook.site e copie sua URL única

# 2. Registre o webhook
curl -X POST http://localhost:3000/webhooks/register \
  -H 'Content-Type: application/json' \
  -d '{
    "url": "https://webhook.site/seu-uuid-aqui",
    "events": ["message"]
  }'

# 3. Envie uma mensagem para o WhatsApp conectado
# 4. Veja o payload chegando no webhook.site
```

## 📦 Estrutura

```
poc-api/
├── package.json       # Dependências e scripts
├── index.js          # Servidor Express + rotas
├── session.js        # Gerenciador WhatsApp (auto-connect)
├── webhook.js        # Gerenciador de webhooks
├── test-api.js       # Script de teste automático
└── README.md         # Esta documentação
```

## 🔧 Como Usar com n8n

### Exemplo 1: Enviar mensagem via n8n

```
[Trigger] → [HTTP Request] → [Response]
              ↓
         POST /session/send
         {
           "to": "5511999999999",
           "text": "Olá do n8n!"
         }
```

### Exemplo 2: Receber mensagens no n8n

```
1. No n8n: Criar Webhook node
2. Copiar URL do webhook
3. Registrar webhook na API:

   POST /webhooks/register
   {
     "url": "https://seu-n8n.com/webhook/whatsapp",
     "events": ["message"]
   }

4. Quando receber mensagens, n8n será notificado!
```

### Exemplo 3: Workflow completo (chatbot)

```
[Webhook] → [Function] → [HTTP Request] → [Send Response]
  ↓           ↓            ↓
recebe     processa    envia resposta
mensagem   conteúdo    via API
```

### Exemplo 4: Capturar mensagens próprias (para você mesmo)

Útil para criar notas ou lembretes enviando mensagens para você mesmo no WhatsApp.

```bash
# 1. Registrar webhook para mensagens próprias
curl -X POST http://localhost:3000/webhooks/register \
  -H 'Content-Type: application/json' \
  -d '{
    "url": "https://seu-n8n.com/webhook/own-messages",
    "events": ["message_own"]
  }'

# 2. No n8n, criar workflow que processa mensagens próprias:
# [Webhook] → [Switch] → [Google Sheets] (se for nota)
#                     → [Google Calendar] (se for lembrete)
```

### Exemplo 5: Detectar e processar replies

Útil para criar sistemas de suporte onde você acompanha conversas.

```bash
# 1. Registrar webhook para replies
curl -X POST http://localhost:3000/webhooks/register \
  -H 'Content-Type: application/json' \
  -d '{
    "url": "https://seu-n8n.com/webhook/replies",
    "events": ["message_reply"]
  }'

# 2. No n8n, criar workflow que processa replies:
# [Webhook] → [Function: Extrair IDs] → [Database: Atualizar Thread]
#                                     → [Notification: Notificar Suporte]
```

### Exemplo 6: Sistema completo de atendimento

```bash
# Registrar todos os eventos
curl -X POST http://localhost:3000/webhooks/register \
  -H 'Content-Type: application/json' \
  -d '{
    "url": "https://seu-n8n.com/webhook/all-events",
    "events": ["message", "message_own", "message_reply"]
  }'

# No n8n:
[Webhook] → [Switch por event type]
              ├─ message → [Processar mensagem cliente]
              ├─ message_own → [Registrar resposta agente]
              └─ message_reply → [Atualizar thread conversa]
```

### Exemplo 7: Enviar áudio via n8n

```
[Trigger] → [HTTP Request: Obter áudio] → [Function: Converter para base64] → [HTTP Request: Enviar via API]
              ↓                             ↓                                    ↓
         GET audio.mp3                  Buffer.toString('base64')          POST /session/send-audio
```

**Function Node (converter para base64):**
```javascript
// Assumindo que o áudio veio como binary data do node anterior
const audioBase64 = $binary.data.data.toString('base64');

return [{
  json: {
    to: '5511999999999',
    audio: audioBase64
  }
}];
```

**HTTP Request Node (enviar áudio):**
```javascript
{
  "method": "POST",
  "url": "http://localhost:3000/session/send-audio",
  "body": {
    "to": "{{$json.to}}",
    "audio": "{{$json.audio}}"
  }
}
```

### Exemplo 8: Processar áudio recebido no n8n

```
[Webhook] → [IF: tem áudio?] → [Function: Extrair base64] → [HTTP Request: Transcrever com Whisper]
              ↓                   ↓                            ↓
         hasMedia=true      files[0].data                API de transcrição
```

**Function Node (extrair base64):**
```javascript
const files = $json.files || [];

if (files.length > 0 && files[0].type.startsWith('audio/')) {
  return [{
    json: {
      audioBase64: files[0].data,
      audioType: files[0].type,
      from: $json.fromNumber
    }
  }];
}

return [];
```

## 🔧 Troubleshooting

### API não inicia

```bash
# Verificar Node.js (precisa ser v18+)
node --version

# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

### QR Code não aparece

```bash
# Limpar cache WhatsApp
rm -rf .wwebjs_auth .wwebjs_cache

# Reiniciar
npm start
```

### WhatsApp desconecta

```bash
# Verificar logs no terminal
# Motivos comuns:
# - QR Code expirado (escaneie novamente)
# - WhatsApp deslogado no celular
# - Problemas de rede

# Solução: Reiniciar
npm start
```

### Erro ao enviar mensagem

```bash
# Verificar se está conectado
curl http://localhost:3000/session/status

# Se status não for "connected", aguarde o QR Code
# Se status for "auth_failure", limpe o cache:
rm -rf .wwebjs_auth .wwebjs_cache
npm start
```

### Webhook não dispara

1. **Verificar se está registrado:**
```bash
curl http://localhost:3000/webhooks
```

2. **Verificar logs do servidor** - deve aparecer:
```
📨 Mensagem de 5511999999999: Texto
[WEBHOOK] Enviando para: https://...
```

3. **Testar URL manualmente:**
```bash
curl -X POST https://webhook.site/seu-uuid \
  -H 'Content-Type: application/json' \
  -d '{"test": true}'
```

## 📚 Próximos Passos

Após validar a POC, consulte:
- `../light-plan.md` - Tutorial completo com workflows n8n
- `../whatsapp-api-webhook-architecture.md` - Versão production-ready

## ⚠️ Limitações da POC

Esta é uma **proof of concept** simplificada. Limitações:

- ❌ **Sessão única**: Apenas 1 WhatsApp por servidor
- ❌ **Webhooks em memória**: Perdidos ao reiniciar
- ❌ **Sem autenticação**: Qualquer um pode acessar endpoints
- ❌ **Sem HMAC**: Webhooks não são assinados
- ❌ **Sem retry logic**: Se webhook falhar, não tenta novamente
- ❌ **Sem persistência**: Status e dados perdidos ao reiniciar
- ⚠️ **Envio de vídeo não implementado**: Apenas áudio, imagem e documentos
- ⚠️ **Download de mídia síncrono**: Pode causar timeout em arquivos muito grandes

### Para Produção

Para uso em produção, você precisa:

- ✅ Autenticação (API Keys)
- ✅ Múltiplas sessões (multi-tenant)
- ✅ Persistência (banco de dados)
- ✅ Retry logic para webhooks
- ✅ Assinatura HMAC
- ✅ Rate limiting
- ✅ Logs estruturados
- ✅ Suporte completo a mídia (todos os tipos de arquivo)
- ✅ Download assíncrono de mídia (evitar timeouts)
- ✅ Armazenamento de mídia (S3, etc)
- ✅ Monitoramento e alertas

Veja a arquitetura completa em `../whatsapp-api-webhook-architecture.md`

> Novos endpoints e limitações já estão descritos ao longo deste README (seções **Endpoints Principais**, **Limitações** e **Exemplos**). Sempre atualize essas áreas em vez de criar listas de histórico.
- 3 tipos de eventos (message, message_own, message_reply)
- Webhook management (registro, listagem, deleção)
- Envio de mensagens de texto

**v0.x:**
- Era necessário fazer POST /session/create para gerar QR Code
- Apenas mensagens de texto

**Por quê conexão automática?**

Esta API é projetada para servir **múltiplos nodes n8n**. Faz mais sentido ter uma única sessão WhatsApp sempre conectada e pronta, ao invés de criar/destruir sessões dinamicamente.

Se você precisa gerenciar múltiplas contas WhatsApp, veja a arquitetura completa que suporta multi-tenant.

## 🤝 Contribuindo

Esta é uma POC educacional. Para melhorias:

1. Fork o repositório
2. Crie uma branch (`git checkout -b feature/melhoria`)
3. Commit suas mudanças (`git commit -am 'Add: melhoria'`)
4. Push para a branch (`git push origin feature/melhoria`)
5. Abra um Pull Request

## 📄 Licença

MIT
