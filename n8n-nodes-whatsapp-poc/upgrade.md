# Guia de Atualização - v0.1.0 → v0.2.0

## 📋 Resumo das Mudanças

A versão 0.2.0 adiciona novos recursos poderosos mantendo **100% de compatibilidade** com a versão anterior.

### ✨ Novos Recursos

1. **messageId no retorno** do Action Node (Send Message)
2. **Evento Own Message Sent** - Captura mensagens enviadas por você
3. **Evento Reply Received** - Detecta e processa replies automaticamente
4. **Dados estruturados** - Output padronizado por tipo de evento

---

## 🚀 Como Atualizar

### Passo 1: Atualizar API POC (Obrigatório)

A API POC precisa estar na versão 0.2.0+ para suportar os novos eventos.

```bash
cd monorepo/api/whatsapp-webjs/poc-api

# Verificar se já tem as últimas mudanças
git pull

# Reiniciar API
pkill -f "node index.js"
npm start
```

**Como verificar se a API está atualizada:**
```bash
# Deve exibir logs como:
# 📤 Mensagem própria para...
# 🔁 Reply detectado...
```

### Passo 2: Atualizar Nodes n8n

```bash
cd monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc

# Rebuild dos nodes
npm run build

# Reiniciar n8n
pkill -f n8n
n8n start
```

### Passo 3: Verificar no n8n

1. Abra n8n: http://localhost:5678
2. Edite um workflow existente com **WhatsApp POC Trigger**
3. Clique no node e vá em **Settings**
4. No campo **Events**, você deve ver 3 opções:
   - ✅ Message Received
   - ✅ **Own Message Sent** (NOVO)
   - ✅ **Reply Received** (NOVO)

---

## 📊 Impacto em Workflows Existentes

### ✅ Workflows continuam funcionando

Seus workflows atuais **NÃO serão afetados**:

- ✅ Action Node continua enviando mensagens normalmente
- ✅ Trigger Node continua recebendo mensagens
- ✅ Estrutura de dados básica mantida
- ✅ Apenas campos adicionais foram incluídos

### 📝 Exemplo de Compatibilidade

**Workflow antigo (v0.1.0):**
```javascript
// Trigger Node → Code Node
const from = $json.data.fromNumber;
const message = $json.data.body;
```

**Continua funcionando na v0.2.0!**

Mas agora você também pode usar:
```javascript
const from = $json.fromNumber;  // Direto na raiz
const message = $json.body;      // Direto na raiz
const event = $json.event;       // Novo campo
const messageId = $json.messageId; // Novo campo
```

---

## 🎯 Como Usar os Novos Recursos

### 1. Rastrear Mensagens Enviadas

**Antes (v0.1.0):**
```javascript
// Action Node retornava
{
  "success": true,
  "message": {
    "id": "...",  // ID não era facilmente acessível
    ...
  }
}
```

**Agora (v0.2.0):**
```javascript
// Action Node retorna
{
  "success": true,
  "messageId": "true_5511999999999@c.us_ABC123", // ✅ Fácil acesso
  "toNumber": "5511999999999",
  "timestamp": 1728645000,
  "ack": 1
}

// Usar no próximo node
const msgId = $json.messageId;
```

**Workflow de exemplo:**
```
WhatsApp POC (Send Message)
    ↓
Code Node
  return [{
    json: {
      orderId: "123",
      messageId: $json.messageId,
      sentAt: $json.timestamp
    }
  }];
    ↓
Database (salvar para rastreamento)
```

---

### 2. Capturar Mensagens Próprias (Own Messages)

**Novo recurso!** Agora você pode criar workflows que respondem às suas próprias mensagens.

**Como usar:**

1. No Trigger Node, selecione o evento **Own Message Sent**
2. Envie uma mensagem para você mesmo no WhatsApp
3. O workflow será disparado!

**Exemplo: Sistema de Notas**

```
WhatsApp POC Trigger
  Events: [Own Message Sent]
    ↓
IF Node
  Condition: {{$json.body}} starts with "#nota"
    ↓
Code Node
  const note = $json.body.replace('#nota', '').trim();
  return [{ json: { note, date: new Date() } }];
    ↓
Google Sheets (Add Row)
```

**Como testar:**
1. Ative o workflow
2. No WhatsApp, envie para VOCÊ MESMO: `#nota comprar leite`
3. A nota será salva no Google Sheets!

---

### 3. Detectar e Processar Replies

**Novo recurso!** Agora você pode criar workflows que reagem a replies (respostas).

**Como usar:**

1. No Trigger Node, selecione o evento **Reply Received**
2. Quando alguém responder uma mensagem, o workflow dispara
3. Você recebe:
   - `messageId` - ID da resposta
   - `quotedMessageId` - ID da mensagem original
   - `quotedMessage` - Dados completos da mensagem original

**Exemplo: Sistema de Atendimento**

```
WhatsApp POC Trigger
  Events: [Message Received, Reply Received]
    ↓
Switch Node
  Mode: {{$json.event}}
    │
    ├─ [message] → Database: CREATE novo ticket
    │                ticket_id = $json.messageId
    │
    └─ [message_reply] → Database: UPDATE ticket
                          WHERE ticket_id = $json.quotedMessageId
                          ADD reply = $json.body
```

**Output de um Reply:**
```json
{
  "event": "message_reply",
  "messageId": "true_5511999999999@c.us_NEW123",
  "quotedMessageId": "true_5511999999999@c.us_ORIGINAL123",
  "body": "Sim, pode confirmar!",
  "fromNumber": "5511999999999",
  "isReply": true,
  "quotedMessage": {
    "id": "true_5511999999999@c.us_ORIGINAL123",
    "body": "Confirmar pedido #123?",
    "from": "5511888888888@c.us",
    "timestamp": 1728644000
  }
}
```

---

## 🔍 Comparação: Antes vs Depois

### Action Node (Send Message)

| Campo | v0.1.0 | v0.2.0 |
|-------|--------|--------|
| messageId | ❌ `$json.message.id` | ✅ `$json.messageId` |
| Número | ❌ Não disponível | ✅ `$json.toNumber` |
| Status ACK | ❌ Não disponível | ✅ `$json.ack` |
| Compatibilidade | - | ✅ Campo `raw` preserva estrutura antiga |

### Trigger Node (On Message Received)

| Recurso | v0.1.0 | v0.2.0 |
|---------|--------|--------|
| Mensagens recebidas | ✅ | ✅ |
| Mensagens próprias | ❌ | ✅ |
| Detecção de replies | ❌ | ✅ |
| Dados estruturados | ⚠️ Básico | ✅ Completo |
| Campo `event` | ❌ | ✅ |

---

## 🐛 Troubleshooting

### ❌ Novos eventos não aparecem no Trigger

**Solução:**
```bash
cd monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
npm run build
pkill -f n8n
n8n start
```

---

### ❌ API não dispara eventos message_own ou message_reply

**Problema:** API POC não foi atualizada.

**Solução:**
```bash
cd monorepo/api/whatsapp-webjs/poc-api

# Verificar session.js tem o código atualizado
grep -n "message_create" session.js
# Deve retornar linhas de código

# Se não retornar, atualize:
git pull
npm start
```

---

### ❌ Webhook não recebe os novos campos

**Problema:** Webhook registrado com versão antiga da API.

**Solução:**
1. No n8n, desative o workflow
2. Aguarde 5 segundos
3. Ative o workflow novamente (isso re-registra o webhook)
4. Teste enviando mensagens

---

### ❌ Campo $json.data não existe mais

**Isso é esperado!** Os dados agora estão na raiz do objeto.

**Antes:**
```javascript
const from = $json.data.fromNumber;
const body = $json.data.body;
```

**Agora:**
```javascript
const from = $json.fromNumber;
const body = $json.body;
```

**Mas você ainda pode acessar os dados brutos:**
```javascript
const raw = $json.raw; // Estrutura original da API
```

---

## 📚 Recursos Adicionais

- **CHANGELOG.md** - Detalhes técnicos das mudanças
- **README.md** - Exemplos completos dos novos recursos
- **poc-api/CHANGELOG.md** - Mudanças na API POC

---

## ❓ FAQ

### Preciso atualizar meus workflows existentes?

**Não!** Seus workflows continuam funcionando. Mas você pode melhorá-los usando:
- `$json.messageId` em vez de `$json.message.id`
- `$json.fromNumber` em vez de `$json.data.fromNumber`
- Novos eventos `message_own` e `message_reply`

### Como sei qual versão estou usando?

**Nodes n8n:**
```bash
cd monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
cat package.json | grep version
# Deve mostrar: "version": "0.2.0"
```

**API POC:**
```bash
cd monorepo/api/whatsapp-webjs/poc-api
cat package.json | grep version
# Deve mostrar: "version": "0.2.0" (ou superior)
```

### Posso usar apenas alguns recursos novos?

**Sim!** Você pode:
- Continuar usando apenas `message` event
- Adicionar `message_own` ou `message_reply` quando precisar
- Usar `messageId` no Action Node sem mudar outros workflows

---

## 🎉 Próximos Passos

1. ✅ Atualizar API POC
2. ✅ Atualizar Nodes n8n
3. ✅ Testar workflows existentes (devem funcionar normalmente)
4. ✅ Experimentar novos recursos:
   - Rastreamento de mensagens com messageId
   - Sistema de notas com message_own
   - Sistema de atendimento com message_reply

---

**Dúvidas?** Consulte:
- README.md - Exemplos práticos
- CHANGELOG.md - Detalhes técnicos
- poc-api/README.md - Documentação da API
