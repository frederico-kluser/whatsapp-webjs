# n8n-nodes-whatsapp-poc

Nodes n8n customizados para integração WhatsApp POC via API.

## 📦 O que inclui

Este pacote fornece 2 nodes:

### 1. WhatsApp POC (Action Node)
Envia mensagens, áudio, imagens e arquivos para qualquer número WhatsApp.

**Recursos:**
- ✅ **Enviar mensagem de texto** para qualquer número
- ✅ **Enviar áudio** (MP3) como mensagem de voz com simulação realista de gravação
- ✅ **Enviar imagem** (JPEG, PNG, WebP, GIF) renderizada no WhatsApp
- ✅ **Enviar arquivo/documento** (PDF, ZIP, Office, MP4, etc)
- ✅ Suporte a variáveis dinâmicas
- ✅ Tratamento de erros
- ✅ **Retorna messageId** da mensagem enviada para rastreamento
- ✅ Retorna informações completas (timestamp, status ack, duration, size, etc)
- ✅ Suporte a legenda (caption) em imagens e arquivos
- ✅ Validação automática de tamanho (16MB para imagens, 100MB para documentos)
- ✅ Aceita base64 com ou sem data URI prefix

**4 Operações Disponíveis:**
1. **Send Message** - Enviar mensagem de texto
2. **Send Audio** - Enviar áudio MP3 como voz (com simulação de gravação)
3. **Send Image** - Enviar imagem renderizada
4. **Send File** - Enviar documento/arquivo

**Output exemplo (mensagem de texto):**
```json
{
  "success": true,
  "messageId": "true_5511999999999@c.us_ABC123",
  "toNumber": "5511999999999",
  "body": "Mensagem enviada",
  "timestamp": 1728645000,
  "ack": 1,
  "type": "text"
}
```

**Output exemplo (áudio):**
```json
{
  "success": true,
  "messageId": "true_5511999999999@c.us_ABC123",
  "toNumber": "5511999999999",
  "type": "audio",
  "duration": 20.5,
  "timestamp": 1728645000,
  "ack": 1
}
```

**Output exemplo (imagem):**
```json
{
  "success": true,
  "messageId": "true_5511999999999@c.us_ABC123",
  "toNumber": "5511999999999",
  "type": "image",
  "mimeType": "image/jpeg",
  "size": 2.5,
  "caption": "Olha essa foto!",
  "timestamp": 1728645000,
  "ack": 1
}
```

**Output exemplo (arquivo):**
```json
{
  "success": true,
  "messageId": "true_5511999999999@c.us_ABC123",
  "toNumber": "5511999999999",
  "type": "document",
  "filename": "documento.pdf",
  "mimeType": "application/pdf",
  "size": 5.2,
  "caption": "Segue o documento",
  "timestamp": 1728645000,
  "ack": 1
}
```

### 2. WhatsApp POC Trigger (Trigger Node)
Recebe mensagens WhatsApp em tempo real via webhook, incluindo arquivos de mídia.

**Recursos:**
- ✅ Auto-registro de webhook ao ativar workflow
- ✅ Auto-remoção de webhook ao desativar workflow
- ✅ **3 tipos de eventos:**
  - **Message Received** - Mensagens de outros contatos
  - **Own Message Sent** - Mensagens enviadas por você (ex: para si mesmo)
  - **Reply Received** - Respostas a mensagens anteriores
- ✅ **Detecção automática de replies** com ID da mensagem original
- ✅ **Suporte completo a mídia** - Recebe arquivos de áudio, imagem, vídeo, documento em base64
- ✅ **Array `files[]`** com todos os arquivos de mídia
- ✅ **Mídia em replies** - Arquivos tanto na resposta quanto na mensagem original quotada
- ✅ Dados estruturados e organizados por tipo de evento

**Nomes Técnicos dos Eventos (para JSON/workflows):**

| Display Name | Valor no JSON | Descrição |
|--------------|---------------|-----------|
| Message Received | `"message"` | Mensagens recebidas de outros contatos |
| Own Message Sent | `"message_own"` | Mensagens enviadas por você (ex: para si mesmo) |
| Reply Received | `"message_reply"` | Respostas a mensagens anteriores |

**Exemplo de uso em workflow JSON:**
```json
{
  "parameters": {
    "events": ["message_own"]
  }
}
```

---

## 🚀 Desenvolvimento Rápido

### Comando Rebuild (Build + Reinstall)

Durante o desenvolvimento, use este comando para testar suas mudanças rapidamente:

```bash
npm run rebuild
```

Isso faz automaticamente:
1. Build do TypeScript
2. Atualiza o link no n8n

Depois, basta reiniciar o n8n manualmente:
```bash
pkill -f n8n && n8n start
```

**Tempo de build:** ~5-10 segundos

---

## 🚀 Instalação Rápida (Recomendado)

### Opção 1: Script Automático (1 comando)

```bash
cd [caminho-do-projeto]/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
./install.sh
```

**O que o script faz:**
1. ✅ Instala dependências npm
2. ✅ Compila TypeScript → JavaScript
3. ✅ Cria link global do pacote
4. ✅ Instala no diretório custom do n8n
5. ✅ Verifica instalação

**Tempo:** ~1-2 minutos

### Opção 2: Manual (Passo a Passo)

```bash
# 1. Instalar dependências
npm install

# 2. Build
npm run build

# 3. Link global
npm link

# 4. Link no n8n custom
mkdir -p ~/.n8n/custom
cd ~/.n8n/custom

# Criar package.json se não existir
if [ ! -f "package.json" ]; then
    echo '{"name":"n8n-custom-nodes","version":"1.0.0","description":"Custom nodes for n8n"}' > package.json
fi

npm link n8n-nodes-whatsapp-poc
```

### Passo Final: Reiniciar n8n

```bash
# Parar n8n
pkill -f n8n

# Iniciar novamente
n8n start
```

---

## ✅ Verificar Instalação

1. **Abrir n8n:** `http://localhost:5678`
2. **Criar workflow novo**
3. **Buscar:** "whatsapp"
4. **Devem aparecer:**
   - ⚡ **WhatsApp POC Trigger**
   - 📱 **WhatsApp POC**

---

## 🔧 Configuração

### 1. Criar Credencial

1. No n8n, vá em **Settings** → **Credentials**
2. Clique em **New Credential**
3. Busque por **"WhatsApp POC API"**
4. Preencha:
   - **API URL**: `http://localhost:3000`
5. Clique em **Save**

> ⚠️ **Importante:** A API POC deve estar rodando! Veja `../poc-api/`

### 2. Iniciar API POC

```bash
cd ../poc-api
npm install
npm start
```

### 3. Criar Sessão WhatsApp

```bash
# Em outro terminal
curl -X POST http://localhost:3000/session/create

# Ver QR Code
curl http://localhost:3000/session/status
```

Copie o QR Code base64 e visualize em: https://base64.guru/converter/decode/image

---

## 📱 Como Usar

### Enviar Mensagem

1. Adicione node **"WhatsApp POC"**
2. Selecione a credencial
3. Preencha:
   - **Phone Number**: `5511999999999` (com DDI, sem +)
   - **Message**: `Olá, teste!`
4. Execute o workflow

### Receber Mensagens

1. Adicione node **"WhatsApp POC Trigger"**
2. Selecione a credencial
3. **Ative o workflow**
4. O webhook será registrado automaticamente na API!
5. Envie uma mensagem para o WhatsApp conectado
6. O workflow será disparado

---

## 📝 Exemplos de Workflows

### Exemplo 1: Enviar Mensagem Simples

```
Manual Trigger
    ↓
WhatsApp POC
  Phone Number: 5511999999999
  Message: Olá!
```

### Exemplo 2: Echo Bot (Repete mensagem)

```
WhatsApp POC Trigger
    ↓
Code Node
  const from = $json.data.fromNumber;
  const message = $json.data.body;

  return [{
    json: {
      to: from,
      text: `Você disse: ${message}`
    }
  }];
    ↓
WhatsApp POC
  Phone Number: {{$json.to}}
  Message: {{$json.text}}
```

### Exemplo 3: Condicional (IF)

```
WhatsApp POC Trigger
    ↓
IF Node
  Condition: {{$json.data.body}} contains "clima"
    │
    ├─[TRUE]─→ WhatsApp POC
    │            Message: "O clima está ensolarado!"
    │
    └─[FALSE]─→ WhatsApp POC
                 Message: "Comando não reconhecido"
```

### Exemplo 4: Integração com IA

```
WhatsApp POC Trigger
    ↓
OpenAI Chat Model
  Messages:
    - System: "Você é um assistente amigável"
    - User: {{$json.data.body}}
    ↓
WhatsApp POC
  Phone Number: {{$json.data.fromNumber}}
  Message: {{$json.output}}
```

### Exemplo 5: Rastrear Mensagens Enviadas

```
Manual Trigger
    ↓
WhatsApp POC
  Phone Number: 5511999999999
  Message: "Olá, pedido #123 confirmado!"
    ↓
Code Node
  // Salvar messageId para rastreamento
  const messageId = $json.messageId;
  const timestamp = $json.timestamp;

  return [{
    json: {
      orderId: "123",
      messageId: messageId,
      sentAt: timestamp,
      status: "sent"
    }
  }];
    ↓
Database Node (salvar no banco)
```

### Exemplo 6: Sistema de Notas Pessoais (Own Messages)

```
WhatsApp POC Trigger
  Events: [Own Message Sent]
    ↓
IF Node
  Condition: {{$json.body}} starts with "#nota"
    │
    ├─[TRUE]─→ Code Node
    │            // Extrair conteúdo da nota
    │            const note = $json.body.replace('#nota', '').trim();
    │            return [{ json: { note, date: new Date() } }];
    │            ↓
    │          Google Sheets
    │            Add Row: Note, Date
    │
    └─[FALSE]─→ (ignora)

// Uso: Envie "#nota comprar leite" para você mesmo
```

### Exemplo 7: Sistema de Atendimento com Threads (Replies)

```
WhatsApp POC Trigger
  Events: [Message Received, Reply Received]
    ↓
Switch Node
  Mode: {{$json.event}}
    │
    ├─[message]────────→ Code Node
    │                      // Nova conversa
    │                      return [{
    │                        json: {
    │                          threadId: $json.messageId,
    │                          customer: $json.fromNumber,
    │                          message: $json.body,
    │                          type: 'new'
    │                        }
    │                      }];
    │                      ↓
    │                    Database: CREATE ticket
    │
    └─[message_reply]──→ Code Node
                           // Reply a conversa existente
                           return [{
                             json: {
                               threadId: $json.quotedMessageId,
                               replyId: $json.messageId,
                               customer: $json.fromNumber,
                               message: $json.body,
                               quotedText: $json.quotedMessage.body,
                               type: 'reply'
                             }
                           }];
                           ↓
                         Database: UPDATE ticket
```

### Exemplo 8: Auto-resposta em Replies

```
WhatsApp POC Trigger
  Events: [Reply Received]
    ↓
Code Node
  // Verificar se reply é para uma mensagem específica
  const quotedId = $json.quotedMessageId;
  const reply = $json.body;

  return [{
    json: {
      to: $json.fromNumber,
      text: `Recebemos sua resposta: "${reply}"\n\nReferente à mensagem ID: ${quotedId}`
    }
  }];
    ↓
WhatsApp POC
  Phone Number: {{$json.to}}
  Message: {{$json.text}}
```

---

## 🎵 Exemplos com Mídia (NOVO v0.3.0)

### Exemplo 9: Enviar Áudio MP3

```
Manual Trigger
    ↓
HTTP Request Node
  Method: GET
  URL: https://example.com/audio.mp3
  Response Format: File
    ↓
Code Node
  // Converter binary data para base64
  const audioBase64 = $binary.data.data.toString('base64');

  return [{
    json: {
      phoneNumber: '5511999999999',
      audioBase64: audioBase64
    }
  }];
    ↓
WhatsApp POC
  Operation: Send Audio
  Phone Number: {{$json.phoneNumber}}
  Audio (Base64): {{$json.audioBase64}}
```

**Comportamento:**
- Calcula duração do áudio automaticamente
- Simula "gravando..." proporcional à duração (ex: áudio de 20s = espera 20s)
- Envia como mensagem de voz (não como arquivo)
- O destinatário vê o indicador "gravando..." antes de receber

**Output:**
```json
{
  "messageId": "true_5511999999999@c.us_ABC123",
  "type": "audio",
  "duration": 20.5,
  "timestamp": 1728645000
}
```

### Exemplo 10: Enviar Imagem com Legenda

```
Manual Trigger
    ↓
HTTP Request Node
  Method: GET
  URL: https://example.com/foto.jpg
  Response Format: File
    ↓
Code Node
  // Converter binary data para base64
  const imageBase64 = $binary.data.data.toString('base64');

  return [{
    json: {
      phoneNumber: '5511999999999',
      imageBase64: imageBase64,
      caption: 'Confira nossa promoção!'
    }
  }];
    ↓
WhatsApp POC
  Operation: Send Image
  Phone Number: {{$json.phoneNumber}}
  Image (Base64): {{$json.imageBase64}}
  MIME Type: image/jpeg
  Caption: {{$json.caption}}
```

**Limites:**
- Tamanho máximo: 16MB
- Formatos suportados: JPEG, PNG, WebP, GIF

**Output:**
```json
{
  "messageId": "true_5511999999999@c.us_ABC123",
  "type": "image",
  "mimeType": "image/jpeg",
  "size": 2.5,
  "caption": "Confira nossa promoção!"
}
```

### Exemplo 11: Enviar Documento PDF

```
Manual Trigger
    ↓
HTTP Request Node
  Method: GET
  URL: https://example.com/relatorio.pdf
  Response Format: File
    ↓
Code Node
  // Converter binary data para base64
  const fileBase64 = $binary.data.data.toString('base64');

  return [{
    json: {
      phoneNumber: '5511999999999',
      fileBase64: fileBase64,
      filename: 'relatorio.pdf',
      caption: 'Relatório mensal'
    }
  }];
    ↓
WhatsApp POC
  Operation: Send File
  Phone Number: {{$json.phoneNumber}}
  File (Base64): {{$json.fileBase64}}
  MIME Type: PDF
  Filename: {{$json.filename}}
  Caption: {{$json.caption}}
```

**Limites:**
- Tamanho máximo: 100MB
- Formatos suportados: PDF, ZIP, RAR, Office (DOC, DOCX, XLS, XLSX), TXT, MP3, MP4, etc

**Output:**
```json
{
  "messageId": "true_5511999999999@c.us_ABC123",
  "type": "document",
  "filename": "relatorio.pdf",
  "mimeType": "application/pdf",
  "size": 5.2,
  "caption": "Relatório mensal"
}
```

### Exemplo 12: Receber e Processar Áudio

```
WhatsApp POC Trigger
  Events: [Message Received]
    ↓
IF Node
  Condition: {{$json.hasMedia}} equals true
  AND {{$json.files[0].type}} contains "audio"
    │
    └─[TRUE]─→ Code Node
                // Extrair base64 do áudio
                const audioBase64 = $json.files[0].data;
                const audioType = $json.files[0].type;

                return [{
                  json: {
                    from: $json.fromNumber,
                    audioBase64: audioBase64,
                    audioType: audioType
                  }
                }];
                  ↓
              HTTP Request (Whisper API)
                // Transcrever áudio com OpenAI Whisper
                Method: POST
                URL: https://api.openai.com/v1/audio/transcriptions
                Body:
                  file: {{$json.audioBase64}}
                  model: whisper-1
                  ↓
              WhatsApp POC
                Operation: Send Message
                Phone Number: {{$json.from}}
                Message: "Transcrição: {{$json.text}}"
```

**Formato do array `files[]`:**
```json
{
  "files": [
    {
      "data": "BASE64_STRING_HERE...",
      "type": "audio/ogg; codecs=opus",
      "filename": "PTT-20231013-WA0001.opus"
    }
  ]
}
```

**Tipos de mídia recebidos:**
- Áudio: `audio/ogg`, `audio/mpeg`, `audio/mp4`
- Imagem: `image/jpeg`, `image/png`, `image/webp`
- Vídeo: `video/mp4`, `video/3gpp`
- Documento: `application/pdf`, `application/vnd.openxmlformats-officedocument.*`
- Sticker: `image/webp`

### Exemplo 13: Receber Imagem e Salvar

```
WhatsApp POC Trigger
  Events: [Message Received]
    ↓
IF Node
  Condition: {{$json.hasMedia}} equals true
  AND {{$json.files[0].type}} contains "image"
    │
    └─[TRUE]─→ Code Node
                // Extrair base64 da imagem
                const imageBase64 = $json.files[0].data;
                const imageType = $json.files[0].type;
                const from = $json.fromNumber;

                return [{
                  json: {
                    from: from,
                    imageBase64: imageBase64,
                    imageType: imageType,
                    filename: `image_${from}_${Date.now()}.jpg`
                  }
                }];
                  ↓
              Write Binary File (or S3 Upload)
                // Salvar imagem no disco ou cloud
                Filename: {{$json.filename}}
                Data: {{$json.imageBase64}}
                  ↓
              WhatsApp POC
                Operation: Send Message
                Phone Number: {{$json.from}}
                Message: "Imagem recebida e salva com sucesso!"
```

### Exemplo 14: Bot de Resposta Automática com Mídia

```
WhatsApp POC Trigger
  Events: [Message Received]
    ↓
Switch Node
  Mode: {{$json.body}}
    │
    ├─[/audio]─────────→ WhatsApp POC
    │                      Operation: Send Audio
    │                      Audio (Base64): [base64 do seu áudio]
    │
    ├─[/imagem]────────→ WhatsApp POC
    │                      Operation: Send Image
    │                      Image (Base64): [base64 da sua imagem]
    │                      Caption: "Aqui está a imagem!"
    │
    └─[/documento]─────→ WhatsApp POC
                           Operation: Send File
                           File (Base64): [base64 do seu PDF]
                           MIME Type: PDF
                           Filename: manual.pdf
                           Caption: "Manual de instruções"
```

### Exemplo 15: Processar Reply com Mídia

```
WhatsApp POC Trigger
  Events: [Reply Received]
    ↓
Code Node
  // Verificar se reply tem mídia
  const replyHasMedia = $json.hasMedia;
  const replyFiles = $json.files || [];

  // Verificar se mensagem original tinha mídia
  const quotedHasMedia = $json.quotedMessage?.hasMedia || false;
  const quotedFiles = $json.quotedMessage?.files || [];

  return [{
    json: {
      from: $json.fromNumber,
      replyText: $json.body,
      replyHasMedia: replyHasMedia,
      replyMediaCount: replyFiles.length,
      quotedHasMedia: quotedHasMedia,
      quotedMediaCount: quotedFiles.length
    }
  }];
    ↓
WhatsApp POC
  Operation: Send Message
  Phone Number: {{$json.from}}
  Message: "Reply recebido! Mídia na resposta: {{$json.replyMediaCount}}, Mídia na msg original: {{$json.quotedMediaCount}}"
```

---

## 🐛 Troubleshooting

### ❌ Nodes não aparecem no n8n

**Solução 1: Verificar build**
```bash
# Do diretório do projeto
cd api/whatsapp-webjs/n8n-nodes-whatsapp-poc
ls dist/
# Deve ter: credentials/ e nodes/
```

**Solução 2: Rebuild**
```bash
npm run build
pkill -f n8n && n8n start
```

**Solução 3: Reinstalar**
```bash
./install.sh
pkill -f n8n && n8n start
```

---

### ❌ Erro de Build TypeScript

**Problema:**
```
error TS1139: Type parameter declaration expected
```

**Causa:** TypeScript desatualizado (< 5.0)

**Solução:** Já corrigido! O `package.json` usa TypeScript 5.3.3

```bash
# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
npm run build
```

---

### ❌ Link simbólico não criado

**Problema:**
```
❌ Link simbólico não encontrado
```

**Solução:** Já corrigido! O `install.sh` cria `package.json` automaticamente

```bash
# Criar package.json manualmente se necessário
cd ~/.n8n/custom
echo '{"name":"n8n-custom-nodes","version":"1.0.0"}' > package.json
npm link n8n-nodes-whatsapp-poc
```

---

### ❌ Erro "Credential type not found"

**Solução:**
```bash
# Rebuild do pacote
npm run build

# Reinstalar
cd ~/.n8n/custom
npm unlink n8n-nodes-whatsapp-poc
npm link n8n-nodes-whatsapp-poc

# Reiniciar n8n
pkill -f n8n && n8n start
```

---

### ❌ Webhook não registra

**Verificar API:**
```bash
curl http://localhost:3000/health
# Deve retornar: {"status":"ok"}
```

**Verificar webhooks registrados:**
```bash
curl http://localhost:3000/webhooks
```

**Verificar logs da API:**
Deve aparecer:
```
[WEBHOOK] Registrado: http://localhost:5678/webhook/whatsapp-poc
```

**Solução:**
1. Desativar workflow
2. Aguardar 2 segundos
3. Ativar workflow novamente

---

## 🔄 Atualizar Nodes

Após fazer mudanças no código:

### Opção 1: Comando Rápido (Recomendado)

```bash
npm run rebuild
```

**O que faz:**
1. ✅ Build do projeto
2. ✅ Atualiza link global no n8n

Depois, reinicie o n8n:
```bash
pkill -f n8n && n8n start
```

**Tempo de build:** ~5-10 segundos

### Opção 2: Manual

```bash
# 1. Rebuild
npm run build

# 2. Reiniciar n8n (o link já está feito)
pkill -f n8n
n8n start
```

> **Nota:** Não precisa executar `npm link` novamente!

---

## 🗑️ Desinstalar

```bash
# Do diretório do projeto
cd api/whatsapp-webjs/n8n-nodes-whatsapp-poc
./uninstall.sh

# Reiniciar n8n
pkill -f n8n && n8n start
```

---

## 📚 Estrutura do Projeto

```
n8n-nodes-whatsapp-poc/
├── credentials/
│   └── WhatsAppPocApi.credentials.ts   # Credencial da API
├── nodes/
│   ├── WhatsAppPoc/
│   │   ├── WhatsAppPoc.node.ts         # Action Node (enviar)
│   │   └── whatsapp.svg                # Ícone
│   └── WhatsAppPocTrigger/
│       ├── WhatsAppPocTrigger.node.ts  # Trigger Node (receber)
│       └── whatsapp.svg                # Ícone
├── dist/                                # Compilado (gerado)
├── package.json
├── tsconfig.json
├── gulpfile.js
├── install.sh                           # ⚡ Instalação automática
├── uninstall.sh                         # 🗑️ Desinstalação
├── CHANGELOG.md                         # 📋 Histórico de correções
├── README.md                            # 📖 Este arquivo
├── install.md                           # 📚 Guia detalhado
└── quickstart.md                        # 🚀 Guia rápido
```

---

## ⚙️ Requisitos

- **Node.js:** v18+
- **TypeScript:** ~5.3.3 (instalado automaticamente)
- **n8n:** v1.0.0+
- **Sistema Operacional:** macOS, Linux, Windows (WSL)

---

## 🔗 Links Relacionados

- **API POC:** `../poc-api/` - API WhatsApp
- **Light Plan:** `../light-plan.md` - Plano completo POC
- **Arquitetura:** `../whatsapp-api-webhook-architecture.md` - Arquitetura production
- **Instalação Geral:** `../nodes-instalacao.md` - Guia completo de instalação

---

## 📖 Documentação Adicional

- **quickstart.md** - Instalação em 2 minutos
- **install.md** - Guia de instalação passo a passo completo
- **CHANGELOG.md** - Histórico de correções e atualizações

---

## ❓ FAQ

### Posso usar em produção?

Este é um **POC (Proof of Concept)**. Para produção, consulte:
- `../whatsapp-api-webhook-architecture.md`
- Adicione segurança (HMAC-SHA256)
- Use banco de dados (PostgreSQL)
- Adicione retry logic

### Como adicionar mais funcionalidades?

Adicione novos operations no Action Node ou novos event types no Trigger Node.
Consulte a documentação do n8n: https://docs.n8n.io/integrations/creating-nodes/

### Funciona com múltiplas contas WhatsApp?

Esta POC suporta apenas 1 conta. Para multi-sessão, veja arquitetura completa.

---

## 🤝 Contribuindo

Melhorias são bem-vindas! Este é um projeto POC para validação rápida.

---

## 📄 Licença

MIT

---

## 🎯 Roadmap

**Planejado para v0.4.0:**
- [ ] Envio de vídeo
- [ ] Envio de localização
- [ ] Envio de contato
- [ ] Grupos (enviar/receber)
- [ ] Status do contato (online/offline)
- [ ] Read receipts (confirmação de leitura)

**Contribua:** Sugestões são bem-vindas!

---

**Criado para:** Validar rapidamente integração WhatsApp + n8n

**Status:** ✅ 100% Funcional com suporte completo a mídia

**Versão:** v0.3.0

**Tempo de instalação:** ~2 minutos
