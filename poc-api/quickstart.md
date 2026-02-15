# 🚀 Quick Start - 3 Minutos

## Passo 1: Instalar (30 segundos)

```bash
cd monorepo/api/whatsapp-webjs/poc-api
npm install
```

## Passo 2: Iniciar API (10 segundos)

```bash
npm start
```

Você verá:
```
🚀 API WhatsApp POC rodando em http://localhost:3000

Endpoints disponíveis:
  POST   /session/create       - Criar sessão WhatsApp
  GET    /session/status       - Ver status da sessão
  POST   /session/send         - Enviar mensagem
  POST   /webhooks/register    - Registrar webhook
  GET    /webhooks             - Listar webhooks
  DELETE /webhooks/:id         - Deletar webhook
```

## Passo 3: Criar Sessão WhatsApp (20 segundos)

**Em outro terminal:**

```bash
curl -X POST http://localhost:3000/session/create
```

## Passo 4: Ver QR Code (30 segundos)

```bash
curl http://localhost:3000/session/status
```

**Copie o valor do campo `qrCode` e cole em:**
👉 https://base64.guru/converter/decode/image

**Escaneie com WhatsApp!**

## Passo 5: Verificar Conexão (10 segundos)

```bash
curl http://localhost:3000/session/status
```

Aguarde até ver: `"status": "connected"`

## Passo 6: Enviar Mensagem Teste (20 segundos)

```bash
curl -X POST http://localhost:3000/session/send \
  -H 'Content-Type: application/json' \
  -d '{
    "to": "5511999999999",
    "text": "Olá! Teste via API!"
  }'
```

**Substitua `5511999999999` pelo número de destino!**

---

## ✅ Pronto!

Sua API WhatsApp está rodando! 🎉

### Próximos passos:

1. **Testar Webhook**: Veja [README.md](./README.md) seção "Testar webhook"
2. **Integrar com n8n**: Veja [light-plan.md](../light-plan.md) seção "n8n Nodes"
3. **Criar workflows**: Veja exemplos de workflows no light-plan.md

---

## 🧪 Script de Teste Automático

Execute todos os testes de uma vez:

```bash
./test.sh
```

Requer: `jq` (para formatar JSON)
```bash
# macOS
brew install jq

# Ubuntu/Debian
sudo apt install jq
```

---

## 📚 Documentação

- **README.md** - Documentação completa da API
- **light-plan.md** - Tutorial completo com n8n
- **whatsapp-api-webhook-architecture.md** - Arquitetura completa

---

## 🐛 Problemas?

### API não inicia
```bash
node --version  # Precisa ser v18+
```

### QR Code não aparece
```bash
rm -rf .wwebjs_auth .wwebjs_cache
npm start
```

### Mensagem não envia
Verifique se o status é "connected":
```bash
curl http://localhost:3000/session/status
```

---

**Tempo total: ~3 minutos** ⏱️
