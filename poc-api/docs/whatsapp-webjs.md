# DOCUMENTAÇÃO COMPLETA WHATSAPP-WEB.JS v1.34.1

## VISÃO GERAL

whatsapp-web.js é uma biblioteca Node.js não-oficial que permite criar clientes WhatsApp programáticos via Puppeteer/WhatsApp Web. Versão 1.34.1 (2024).

## 1. O QUE É E PARA QUE SERVE

Biblioteca open-source que conecta ao WhatsApp Web via Puppeteer, permitindo automação completa de mensagens, grupos, mídia e contatos. Acessa funções internas do WhatsApp Web, concedendo quase todos recursos disponíveis.

## 2. INSTALAÇÃO

```bash
npm install whatsapp-web.js
npm install qrcode-terminal
```

Requer Node.js v18+

## 3. REQUISITOS

- Node.js v18+
- Chrome/Chromium (auto-baixado pelo Puppeteer)
- Linux: `sudo apt install -y libgbm-dev libnss3 libatk-bridge2.0-0`
- RAM: 512MB min, 1GB+ recomendado
- Disco: 500MB+

## 4. AUTENTICAÇÃO

### LocalAuth (Recomendado)
```javascript
const { Client, LocalAuth } = require('whatsapp-web.js');
const client = new Client({
    authStrategy: new LocalAuth({ clientId: 'meu-bot' })
});
```

### RemoteAuth (MongoDB)
```javascript
const { RemoteAuth } = require('whatsapp-web.js');
const { MongoStore } = require('wwebjs-mongo');
const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost/whatsapp');
const store = new MongoStore({ mongoose });

const client = new Client({
    authStrategy: new RemoteAuth({ store, backupSyncIntervalMs: 300000 })
});
```

## 5. API COMPLETA

### Client Methods
```javascript
client.initialize()
client.destroy()
client.getState()
client.getContacts()
client.getChats()
client.getChatById(chatId)
client.getContactById(contactId)
client.sendMessage(chatId, content, options)
client.getNumberId(number)
client.isRegisteredUser(id)
client.getProfilePicUrl(contactId)
client.getBlockedContacts()
client.createGroup(name, participants, options)
client.acceptInvite(inviteCode)
client.getLabels()
client.getLabelById(labelId)
client.getChatsByLabelId(labelId)
```

## 6. ENVIAR MENSAGENS

```javascript
// Texto
await client.sendMessage('[email protected]', 'Olá!');

// Com formatação
await client.sendMessage(chatId, '*negrito* _itálico_ ~tachado~');

// Com menções
await client.sendMessage(chatId, 'Olá @1234567890', {
    mentions: ['[email protected]']
});

// Responder
await msg.reply('Resposta');

// Citar
await msg.reply('Citando', null, { quotedMessageId: msg.id._serialized });
```

## 7. TRABALHAR COM MÍDIA

```javascript
const { MessageMedia } = require('whatsapp-web.js');

// Enviar imagem
const media = MessageMedia.fromFilePath('./foto.jpg');
await client.sendMessage(chatId, media, { caption: 'Legenda' });

// De URL
const media = await MessageMedia.fromUrl('https://exemplo.com/imagem.png');

// HD
await client.sendMessage(chatId, media, { sendMediaAsHd: true });

// Como sticker
await client.sendMessage(chatId, media, { 
    sendMediaAsSticker: true,
    stickerAuthor: 'Autor',
    stickerName: 'Pack'
});

// Vídeo como GIF
await client.sendMessage(chatId, video, { sendVideoAsGif: true });

// Áudio como voz
await client.sendMessage(chatId, audio, { sendAudioAsVoice: true });

// Baixar mídia recebida
const media = await msg.downloadMedia();
if (media) {
    const buffer = Buffer.from(media.data, 'base64');
    fs.writeFileSync('arquivo.' + media.mimetype.split('/')[1], buffer);
}
```

## 8. TRABALHAR COM GRUPOS

```javascript
// Criar grupo
const grupo = await client.createGroup('Nome', ['[email protected]']);

// Adicionar participantes
await grupo.addParticipants(['[email protected]'], {
    autoSendInviteV4: true
});

// Remover
await grupo.removeParticipants(['[email protected]']);

// Promover admin
await grupo.promoteParticipants(['[email protected]']);

// Rebaixar admin
await grupo.demoteParticipants(['[email protected]']);

// Configurações
await grupo.setSubject('Novo nome');
await grupo.setDescription('Descrição');
await grupo.setPicture(media);
await grupo.setMessagesAdminsOnly(true);
await grupo.setInfoAdminsOnly(true);

// Link de convite
const code = await grupo.getInviteCode();
console.log(`https://chat.whatsapp.com/${code}`);
await grupo.revokeInvite();

// Sair
await grupo.leave();
```

## 9. CONTATOS E LABELS

```javascript
// Contatos
const contatos = await client.getContacts();
const contato = await client.getContactById('[email protected]');
const foto = await contato.getProfilePicUrl();
const about = await contato.getAbout();
await contato.block();
await contato.unblock();

// Labels (Business apenas)
const labels = await client.getLabels();
await chat.changeLabels(['1', '2']);
const chats = await client.getChatsByLabelId('1');
```

## 10. EVENTOS COMPLETOS

```javascript
// Conexão
client.on('qr', qr => console.log(qr));
client.on('authenticated', () => console.log('Auth OK'));
client.on('ready', () => console.log('Ready'));
client.on('auth_failure', msg => console.error(msg));
client.on('disconnected', reason => console.log(reason));

// Mensagens
client.on('message', async msg => {});
client.on('message_create', async msg => {});
client.on('message_ack', (msg, ack) => {});
client.on('message_revoke_everyone', (after, before) => {});
client.on('message_edit', (msg, newBody, prevBody) => {});
client.on('message_reaction', reaction => {});

// Grupos
client.on('group_join', notification => {});
client.on('group_leave', notification => {});
client.on('group_update', notification => {});
client.on('group_admin_changed', notification => {});

// Outros
client.on('incoming_call', call => {});
client.on('chat_archived', (chat, curr, prev) => {});
client.on('contact_changed', (msg, oldId, newId) => {});
```

## 11. STATUS/STORIES

Não suportado atualmente pela biblioteca.

## 12. BUSINESS FEATURES

```javascript
// Labels (ver seção 9)
// Perfil business automático se conta for Business
if (contato.isBusiness) {
    console.log('É conta business');
}
```

## 13. BUTTONS E LISTAS

**DEPRECIADO** - WhatsApp removeu suporte a botões e listas interativas.

## 14. WEBHOOKS

Não há suporte nativo. Implemente via API REST:

```javascript
const express = require('express');
const app = express();

const client = new Client({ authStrategy: new LocalAuth() });

app.post('/webhook', (req, res) => {
    const { to, message } = req.body;
    client.sendMessage(`${to}@c.us`, message);
    res.json({ success: true });
});

client.initialize();
app.listen(3000);
```

## 15. TRATAMENTO DE ERROS

```javascript
client.on('message', async msg => {
    try {
        await processMessage(msg);
    } catch (error) {
        console.error('Erro:', error);
        await msg.reply('Erro ao processar');
    }
});

client.on('auth_failure', () => {
    fs.rmSync('./.wwebjs_auth', { recursive: true });
    client.initialize();
});

client.on('disconnected', () => {
    setTimeout(() => client.initialize(), 10000);
});

process.on('SIGINT', async () => {
    await client.destroy();
    process.exit(0);
});
```

## 16. BOAS PRÁTICAS

- Use LocalAuth para single-server
- Use RemoteAuth para cloud/multi-server
- Implemente rate limiting (2-5s entre mensagens)
- Restart periódico (24h) para evitar memory leaks
- Validação de inputs
- Try-catch em todos handlers
- Environment variables para credenciais
- Cada cliente usa ~100-200MB RAM

## 17. LIMITAÇÕES

- ❌ Não oficial, risco de ban
- ❌ Buttons/Lists DEPRECIADOS
- ❌ Chamadas não suportadas
- ❌ Status/Stories limitado
- ⚠️ Vídeos requerem Chrome completo (não Chromium)
- ⚠️ Memory leaks após dias/semanas
- ⚠️ WhatsApp pode bloquear contas

## 18. EXEMPLOS COMPLETOS

### Bot Echo
```javascript
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const client = new Client({
    authStrategy: new LocalAuth()
});

client.on('qr', qr => qrcode.generate(qr, { small: true }));
client.on('ready', () => console.log('Ready!'));
client.on('message', async msg => {
    if (!msg.fromMe && msg.body) {
        await msg.reply(`Você disse: ${msg.body}`);
    }
});

client.initialize();
```

### Bot Media
```javascript
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const fs = require('fs');

const client = new Client({
    authStrategy: new LocalAuth()
});

client.on('ready', () => console.log('Ready!'));

client.on('message', async msg => {
    if (msg.body === '!foto') {
        const media = MessageMedia.fromFilePath('./imagem.jpg');
        await msg.reply(media, null, { caption: 'Aqui!' });
    }
    
    if (msg.hasMedia) {
        const media = await msg.downloadMedia();
        if (media) {
            fs.writeFileSync(`./downloads/${Date.now()}.jpg`, 
                Buffer.from(media.data, 'base64'));
            await msg.reply('Salvo!');
        }
    }
});

client.initialize();
```

## 19. CONFIGURAÇÕES AVANÇADAS

```javascript
const client = new Client({
    authStrategy: new LocalAuth({ clientId: 'bot1' }),
    puppeteer: {
        headless: true,
        executablePath: '/usr/bin/google-chrome-stable',
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu'
        ]
    },
    authTimeoutMs: 60000,
    qrMaxRetries: 5,
    userAgent: 'Mozilla/5.0...',
    ffmpegPath: '/usr/bin/ffmpeg'
});
```

## 20. INTEGRAÇÃO COM SERVIÇOS

### Express API
```javascript
const express = require('express');
const { Client, LocalAuth } = require('whatsapp-web.js');

const app = express();
app.use(express.json());

const client = new Client({
    authStrategy: new LocalAuth()
});

client.initialize();

app.post('/send', async (req, res) => {
    const { to, message } = req.body;
    await client.sendMessage(`${to}@c.us`, message);
    res.json({ success: true });
});

app.listen(3000);
```

### Docker
```dockerfile
FROM node:18-slim
RUN apt-get update && apt-get install -y chromium
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
CMD ["node", "index.js"]
```

### MongoDB
```javascript
const mongoose = require('mongoose');
const MessageSchema = new mongoose.Schema({
    from: String,
    body: String,
    timestamp: Date
});
const Message = mongoose.model('Message', MessageSchema);

client.on('message', async msg => {
    await Message.create({
        from: msg.from,
        body: msg.body,
        timestamp: new Date()
    });
});
```

## 21. TROUBLESHOOTING

**QR não aparece**: Limpe cache `.wwebjs_cache`
**Auth falha**: Delete `.wwebjs_auth` e reinicie
**Chrome erro**: Instale dependências `sudo apt install libnss3 libatk-bridge2.0-0`
**Memory leak**: Implemente restart periódico (24h)
**Desconexão**: Auto-reconnect com delay de 10s
**Video não funciona**: Use Chrome completo, não Chromium

## RECURSOS OFICIAIS

- Docs: https://docs.wwebjs.dev/
- GitHub: https://github.com/pedroslopez/whatsapp-web.js
- Guide: https://wwebjs.dev/guide/
- npm: https://www.npmjs.com/package/whatsapp-web.js

## CONCLUSÃO

whatsapp-web.js oferece acesso programático completo ao WhatsApp Web via Node.js. Ideal para automação, bots e integrações. Use LocalAuth para simplicidade ou RemoteAuth para escalabilidade. Não é oficial - considere API oficial WhatsApp Business para casos críticos.