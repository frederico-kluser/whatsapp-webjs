# 📦 Instalação dos Nodes WhatsApp POC no n8n Local

Instruções completas para instalar e usar os nodes customizados do WhatsApp no seu n8n local.

## 📍 Localização dos Arquivos

Os nodes estão em:
```
/Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc/
```

## 🚀 Instalação Rápida (Método Recomendado)

### Passo 1: Executar script de instalação

```bash
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
./install.sh
```

**O script vai automaticamente:**
1. ✅ Instalar dependências npm
2. ✅ Compilar TypeScript → JavaScript
3. ✅ Criar link global do pacote
4. ✅ Instalar no diretório custom do n8n
5. ✅ Verificar instalação

### Passo 2: Reiniciar n8n

```bash
# Parar n8n se estiver rodando
pkill -f n8n

# Iniciar n8n
n8n start
```

### Passo 3: Verificar instalação

1. Abra: **http://localhost:5678**
2. Crie um novo workflow
3. Clique no **+** para adicionar node
4. Busque por: **"whatsapp"**

**Você deve ver:**
- ⚡ **WhatsApp POC Trigger** (ícone WhatsApp verde)
- 📱 **WhatsApp POC** (ícone WhatsApp verde)

---

## 🔧 Configuração

### Criar Credencial da API

1. No n8n, vá em **Settings** (canto superior direito)
2. Clique em **Credentials**
3. Clique em **New Credential**
4. Busque por: **"WhatsApp POC API"**
5. Preencha:
   - **API URL**: `http://localhost:3000`
6. Clique em **Save**

> **Importante**: A API POC deve estar rodando! Veja em `poc-api/`

---

## 📱 Usando os Nodes

### Node 1: WhatsApp POC (Action - Enviar Mensagem)

**Use quando precisar ENVIAR mensagens.**

**Exemplo básico:**
```
Manual Trigger
    ↓
WhatsApp POC
  Credential: (selecionar a criada)
  Phone Number: 5511999999999
  Message: Olá! Teste via n8n!
```

**Com variáveis:**
```
Manual Trigger
    ↓
Set (preparar dados)
  to: 5511999999999
  text: Mensagem dinâmica
    ↓
WhatsApp POC
  Phone Number: {{$json.to}}
  Message: {{$json.text}}
```

### Node 2: WhatsApp POC Trigger (Receber Mensagem)

**Use quando precisar RECEBER mensagens.**

**Exemplo - Echo Bot:**
```
WhatsApp POC Trigger
  Credential: (selecionar a criada)
  Events: Message Received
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

**O que acontece:**
1. Trigger registra webhook automaticamente quando workflow é ativado
2. API envia mensagens recebidas para o webhook
3. Workflow é executado para cada mensagem
4. Pode processar com qualquer node n8n (Code, IF, AI, HTTP, etc)
5. Pode responder usando WhatsApp POC action node

---

## 🔄 Fluxo de Dados

### Mensagem Recebida (do Trigger)

O trigger retorna este formato:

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

**Campos úteis:**
- `$json.data.fromNumber` - Número de quem enviou (sem @c.us)
- `$json.data.body` - Texto da mensagem
- `$json.data.timestamp` - Timestamp Unix

### Mensagem Enviada (do Action)

Retorna confirmação:

```json
{
  "success": true,
  "message": {
    "id": "true_5511999999999@c.us_DEF456",
    "to": "5511999999999@c.us",
    "body": "Resposta",
    "timestamp": 1728645010
  }
}
```

---

## 💡 Exemplos Práticos

### Exemplo 1: Notificação Agendada

```
Schedule Trigger (todo dia às 9h)
    ↓
WhatsApp POC
  Phone: 5511999999999
  Message: Bom dia! Lembrete diário
```

### Exemplo 2: Integração com API Externa

```
WhatsApp POC Trigger
    ↓
IF Node
  Condition: {{$json.data.body}} contains "clima"
    │
    ├─[TRUE]─→ HTTP Request (consultar API clima)
    │              ↓
    │          Code (formatar resposta)
    │              ↓
    │          WhatsApp POC (enviar clima)
    │
    └─[FALSE]─→ WhatsApp POC (comando inválido)
```

### Exemplo 3: Chatbot com IA

```
WhatsApp POC Trigger
    ↓
OpenAI Chat Model
  Messages:
    - System: Você é um assistente amigável
    - User: {{$json.data.body}}
    ↓
WhatsApp POC
  Phone: {{$json.data.fromNumber}}
  Message: {{$json.output}}
```

### Exemplo 4: Múltiplos Destinatários

```
Schedule Trigger (segunda-feira 8h)
    ↓
Code (lista de números)
  return [
    { json: { to: '5511111111111', text: 'Oi pessoa 1' } },
    { json: { to: '5511222222222', text: 'Oi pessoa 2' } },
    { json: { to: '5511333333333', text: 'Oi pessoa 3' } }
  ];
    ↓
WhatsApp POC
  Phone: {{$json.to}}
  Message: {{$json.text}}
```

---

## 🔄 Atualizar Nodes

Quando fizer alterações no código dos nodes:

```bash
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc

# Rebuild
npm run build

# Reiniciar n8n
pkill -f n8n
n8n start
```

**Não precisa** executar `npm link` novamente!

---

## 🗑️ Desinstalar Nodes

```bash
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
./uninstall.sh

# Reiniciar n8n
pkill -f n8n
n8n start
```

---

## 🐛 Troubleshooting

### Problema 1: Nodes não aparecem no n8n

**Verificar build:**
```bash
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
ls dist/
# Deve ter: credentials/ e nodes/
```

**Se não tiver, rebuild:**
```bash
npm run build
```

**Reinstalar:**
```bash
./install.sh
pkill -f n8n && n8n start
```

### Problema 2: Erro "Credential type not found"

**Solução:**
```bash
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
npm run build
pkill -f n8n && n8n start
```

### Problema 3: Webhook não registra na API

**Verificar se API está rodando:**
```bash
curl http://localhost:3000/health
```

**Iniciar API se necessário:**
```bash
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/poc-api
npm start
```

**No n8n:**
1. Desativar workflow
2. Aguardar 2 segundos
3. Ativar workflow novamente

**Verificar logs da API** - deve aparecer:
```
[WEBHOOK] Registrado: http://localhost:5678/webhook/whatsapp-poc
```

### Problema 4: Ícones não aparecem

**Rebuild com gulp:**
```bash
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
npx gulp build:icons
npm run build
pkill -f n8n && n8n start
```

---

## 📊 Checklist Completo

### Instalação
- [ ] Script `./install.sh` executado
- [ ] Build completo (pasta `dist/` existe)
- [ ] Link simbólico criado em `~/.n8n/custom/node_modules/`
- [ ] n8n reiniciado

### Configuração
- [ ] Nodes aparecem na busca do n8n
- [ ] Credencial "WhatsApp POC API" disponível
- [ ] Credencial criada e salva
- [ ] API POC rodando em `http://localhost:3000`

### Teste Action Node
- [ ] Workflow criado com WhatsApp POC
- [ ] Credencial selecionada
- [ ] Número e mensagem preenchidos
- [ ] Execute Workflow funciona
- [ ] Mensagem enviada com sucesso

### Teste Trigger Node
- [ ] Workflow criado com WhatsApp POC Trigger
- [ ] Credencial selecionada
- [ ] Workflow ativado
- [ ] Webhook registrado na API (verificar logs)
- [ ] Mensagem recebida dispara workflow

---

## 📚 Documentação Adicional

Dentro da pasta `n8n-nodes-whatsapp-poc/`:

- **quickstart.md** - Guia rápido 2 minutos
- **README.md** - Documentação completa dos nodes
- **install.md** - Guia de instalação detalhado passo a passo

---

## 🎯 Estrutura Completa do Projeto

```
n8n-nodes-whatsapp-poc/
├── credentials/
│   └── WhatsAppPocApi.credentials.ts    # Credencial da API
├── nodes/
│   ├── WhatsAppPoc/                     # Action Node
│   │   ├── WhatsAppPoc.node.ts
│   │   └── whatsapp.svg
│   └── WhatsAppPocTrigger/              # Trigger Node
│       ├── WhatsAppPocTrigger.node.ts
│       └── whatsapp.svg
├── dist/                                # Compilado (gerado)
├── package.json
├── tsconfig.json
├── gulpfile.js
├── .gitignore
├── install.sh                           # ⚡ Instalação automática
├── uninstall.sh                         # 🗑️ Desinstalação
├── quickstart.md                        # 🚀 Guia rápido
├── README.md                            # 📚 Documentação
└── install.md                           # 📖 Guia detalhado
```

---

## ✅ Resumo de Comandos

```bash
# Instalar
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
./install.sh
pkill -f n8n && n8n start

# Atualizar
npm run build
pkill -f n8n && n8n start

# Desinstalar
./uninstall.sh
pkill -f n8n && n8n start
```

---

**Tempo de instalação:** ~2-3 minutos ⏱️

**Pronto para uso!** 🎉
