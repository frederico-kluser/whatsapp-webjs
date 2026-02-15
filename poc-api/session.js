const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const mp3Duration = require('mp3-duration');
const fs = require('fs');
const path = require('path');
const os = require('os');

class SessionManager {
  constructor(webhookManager) {
    this.client = null;
    this.webhookManager = webhookManager;
    this.sessionData = {
      status: 'initializing',
      phoneNumber: null
    };
  }

  // Inicializa a sessão WhatsApp automaticamente
  initialize() {
    console.log('🔄 Inicializando WhatsApp...\n');

    this.client = new Client({
      authStrategy: new LocalAuth({ clientId: 'poc-session' }),
      puppeteer: {
        headless: true,
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu',
          '--disable-background-timer-throttling',
          '--disable-backgrounding-occluded-windows',
          '--disable-renderer-backgrounding',
          '--disable-features=TranslateUI',
          '--disable-ipc-flooding-protection',
          '--disable-hang-monitor',
          '--disable-extensions',
          '--disable-software-rasterizer'
        ],
        executablePath: undefined,
        handleSIGINT: false,
        handleSIGTERM: false,
        handleSIGHUP: false
      }
    });

    this.setupEvents();

    // Adicionar tratamento de erro na inicialização
    this.client.initialize().catch(err => {
      console.error('❌ Erro ao inicializar WhatsApp:', err.message);
      this.sessionData.status = 'initialization_failed';
    });
  }

  // Função auxiliar para processar mídia e retornar array de files
  async processMediaFiles(msg) {
    const files = [];

    if (msg.hasMedia) {
      try {
        console.log('📎 Baixando mídia...');
        const media = await msg.downloadMedia();

        if (media) {
          files.push({
            data: media.data,        // base64
            type: media.mimetype,     // ex: "audio/ogg", "image/jpeg"
            filename: media.filename || null
          });
          console.log(`✅ Mídia baixada: ${media.mimetype}`);
        }
      } catch (error) {
        console.error('❌ Erro ao baixar mídia:', error.message);
      }
    }

    return files;
  }

  setupEvents() {
    // QR Code - Exibe no terminal
    this.client.on('qr', (qr) => {
      console.log('📱 QR CODE RECEBIDO - Escaneie com seu WhatsApp:\n');
      qrcode.generate(qr, { small: true });
      console.log('\n');
      this.sessionData.status = 'qr_code';
    });

    // Autenticado
    this.client.on('authenticated', () => {
      console.log('✅ Autenticação confirmada!\n');
    });

    // Pronto
    this.client.on('ready', () => {
      const info = this.client.info;
      this.sessionData.status = 'connected';
      this.sessionData.phoneNumber = info?.wid?.user;

      console.log('🚀 WhatsApp CONECTADO!');
      console.log(`📞 Número: ${this.sessionData.phoneNumber}\n`);
    });

    // Mensagem recebida (apenas de outros)
    this.client.on('message', async (msg) => {
      // Ignorar mensagens próprias
      if (msg.fromMe) return;

      console.log(`📨 Mensagem de ${msg.from.replace('@c.us', '')}: ${msg.body}`);

      // Processar arquivos de mídia (se houver)
      const files = await this.processMediaFiles(msg);

      const messageData = {
        id: msg.id._serialized,
        from: msg.from,
        fromNumber: msg.from.replace('@c.us', ''),
        body: msg.body,
        timestamp: msg.timestamp,
        hasMedia: msg.hasMedia,
        fromMe: false,
        files: files  // Array de objetos com {data, type, filename}
      };

      // Disparar webhook
      await this.webhookManager.dispatchEvent('message', messageData);
    });

    // Mensagem criada (todas as mensagens, incluindo próprias)
    this.client.on('message_create', async (msg) => {
      // Detectar e processar replies PRIMEIRO (de qualquer origem)
      if (msg.hasQuotedMsg) {
        try {
          const quotedMsg = await msg.getQuotedMessage();

          console.log(`🔁 Reply detectado - Original: ${quotedMsg.id._serialized.substring(0, 20)}...`);
          console.log(`   Reply fromMe: ${msg.fromMe}, Quoted fromMe: ${quotedMsg.fromMe}`);

          // Processar arquivos da mensagem de reply
          const files = await this.processMediaFiles(msg);

          // Processar arquivos da mensagem quotada (se houver)
          const quotedFiles = await this.processMediaFiles(quotedMsg);

          // Determinar campos corretos baseado em fromMe
          // Mensagens próprias (fromMe=true): usar 'to' como origem
          // Mensagens recebidas (fromMe=false): usar 'from' como origem
          const replyFrom = msg.fromMe ? msg.to : msg.from;
          const replyFromNumber = replyFrom?.replace('@c.us', '') || 'unknown';
          const replyTo = msg.fromMe ? msg.from : msg.to;
          const replyToNumber = replyTo?.replace('@c.us', '') || 'unknown';

          // Para mensagem quotada: se for própria, usar 'to', senão 'from'
          const quotedFrom = quotedMsg.fromMe ? quotedMsg.to : quotedMsg.from;
          const quotedFromNumber = quotedFrom?.replace('@c.us', '') || 'unknown';

          const replyData = {
            messageId: msg.id._serialized,
            quotedMessageId: quotedMsg.id._serialized,
            from: replyFrom,
            fromNumber: replyFromNumber,
            to: replyTo,
            toNumber: replyToNumber,
            body: msg.body,
            timestamp: msg.timestamp,
            fromMe: msg.fromMe,
            hasMedia: msg.hasMedia,
            files: files,  // Arquivos do reply
            quotedMessage: {
              id: quotedMsg.id._serialized,
              body: quotedMsg.body,
              from: quotedFrom,
              fromNumber: quotedFromNumber,
              timestamp: quotedMsg.timestamp,
              fromMe: quotedMsg.fromMe,
              hasMedia: quotedMsg.hasMedia,
              files: quotedFiles  // Arquivos da mensagem original quotada
            }
          };

          console.log(`   Reply de: ${replyFromNumber} → Quotando mensagem de: ${quotedFromNumber}`);

          // Disparar webhook para replies (incluindo replies próprios)
          await this.webhookManager.dispatchEvent('message_reply', replyData);

          // IMPORTANTE: Retornar aqui para não disparar message_own também
          return;
        } catch (error) {
          console.error('❌ Erro ao processar reply:', error.message);
        }
      }

      // Capturar apenas mensagens próprias para o evento message_own
      // (que não sejam replies, pois já foram tratados acima)
      if (msg.fromMe) {
        console.log(`📤 Mensagem própria para ${msg.to.replace('@c.us', '')}: ${msg.body}`);

        // Processar arquivos de mídia (se houver)
        const files = await this.processMediaFiles(msg);

        const messageData = {
          id: msg.id._serialized,
          to: msg.to,
          toNumber: msg.to.replace('@c.us', ''),
          body: msg.body,
          timestamp: msg.timestamp,
          hasMedia: msg.hasMedia,
          fromMe: true,
          files: files  // Array de objetos com {data, type, filename}
        };

        // Disparar webhook para mensagens próprias (não-replies)
        await this.webhookManager.dispatchEvent('message_own', messageData);
      }
    });

    // Falha de autenticação
    this.client.on('auth_failure', (msg) => {
      console.error('❌ Falha na autenticação:', msg);
      this.sessionData.status = 'auth_failure';
    });

    // Desconectado
    this.client.on('disconnected', (reason) => {
      console.log('⚠️  WhatsApp desconectado:', reason);
      this.sessionData.status = 'disconnected';
    });

    // Mudança de estado
    this.client.on('change_state', (state) => {
      console.log('🔄 Mudança de estado:', state);
    });

    // Loading screen
    this.client.on('loading_screen', (percent, message) => {
      console.log(`⏳ Carregando: ${percent}% - ${message}`);
    });
  }

  async sendMessage(to, text) {
    if (!this.client) {
      throw new Error('WhatsApp não inicializado');
    }

    if (this.sessionData.status !== 'connected') {
      throw new Error(`WhatsApp não conectado. Status atual: ${this.sessionData.status}`);
    }

    // Adicionar @c.us se não tiver
    const chatId = to.includes('@c.us') ? to : `${to}@c.us`;

    console.log(`📤 Enviando mensagem para ${to}...`);
    const message = await this.client.sendMessage(chatId, text);

    const messageId = message.id._serialized;

    console.log(`✅ Mensagem enviada - ID: ${messageId}`);

    return {
      messageId: messageId, // ID da mensagem enviada (principal)
      id: messageId, // Mantido por compatibilidade
      to: chatId,
      toNumber: to,
      body: text,
      timestamp: message.timestamp,
      ack: message.ack // Status de confirmação (1=enviado, 2=recebido, 3=lido)
    };
  }

  // Validar tamanho de arquivo base64
  validateFileSize(base64Data, maxSizeMB) {
    const buffer = Buffer.from(base64Data, 'base64');
    const sizeInBytes = buffer.length;
    const sizeInMB = sizeInBytes / (1024 * 1024);

    if (sizeInMB > maxSizeMB) {
      throw new Error(`Arquivo muito grande: ${sizeInMB.toFixed(2)}MB. Limite: ${maxSizeMB}MB`);
    }

    return {
      sizeInBytes,
      sizeInMB: parseFloat(sizeInMB.toFixed(2))
    };
  }

  // Calcular duração de áudio a partir de base64
  async getAudioDuration(base64Data) {
    return new Promise((resolve, reject) => {
      try {
        // Criar arquivo temporário
        const tempFilePath = path.join(os.tmpdir(), `audio-${Date.now()}.mp3`);
        const buffer = Buffer.from(base64Data, 'base64');

        fs.writeFileSync(tempFilePath, buffer);

        // Calcular duração
        mp3Duration(tempFilePath, (err, duration) => {
          // Limpar arquivo temporário
          fs.unlinkSync(tempFilePath);

          if (err) {
            reject(err);
          } else {
            resolve(duration);
          }
        });
      } catch (error) {
        reject(error);
      }
    });
  }

  // Enviar áudio como mensagem de voz com simulação de gravação
  async sendAudio(to, audioBase64, options = {}) {
    if (!this.client) {
      throw new Error('WhatsApp não inicializado');
    }

    if (this.sessionData.status !== 'connected') {
      throw new Error(`WhatsApp não conectado. Status atual: ${this.sessionData.status}`);
    }

    // Adicionar @c.us se não tiver
    const chatId = to.includes('@c.us') ? to : `${to}@c.us`;

    console.log(`🎤 Preparando envio de áudio para ${to}...`);

    // Calcular duração do áudio
    let duration = 0;
    try {
      duration = await this.getAudioDuration(audioBase64);
      console.log(`⏱️  Duração do áudio: ${duration.toFixed(2)}s`);
    } catch (error) {
      console.warn('⚠️  Não foi possível calcular duração do áudio:', error.message);
    }

    // Criar MessageMedia
    const media = new MessageMedia('audio/mpeg', audioBase64, 'audio.mp3');

    // Simular "gravando..." proporcional à duração do áudio
    if (duration > 0) {
      console.log(`🔴 Simulando gravação por ${duration.toFixed(2)}s...`);

      // Converter duração para milissegundos
      const delayMs = duration * 1000;

      // Esperar o tempo proporcional ao áudio
      await new Promise(resolve => setTimeout(resolve, delayMs));
    }

    console.log(`📤 Enviando áudio para ${to}...`);

    // Enviar como áudio de voz
    const message = await this.client.sendMessage(chatId, media, {
      sendAudioAsVoice: true,
      ...options
    });

    const messageId = message.id._serialized;

    console.log(`✅ Áudio enviado - ID: ${messageId}`);

    return {
      messageId: messageId,
      id: messageId,
      to: chatId,
      toNumber: to,
      type: 'audio',
      duration: duration,
      timestamp: message.timestamp,
      ack: message.ack
    };
  }

  // Enviar imagem (renderizada)
  async sendImage(to, imageBase64, mimeType = 'image/jpeg', options = {}) {
    if (!this.client) {
      throw new Error('WhatsApp não inicializado');
    }

    if (this.sessionData.status !== 'connected') {
      throw new Error(`WhatsApp não conectado. Status atual: ${this.sessionData.status}`);
    }

    // Validar tamanho (limite: 16MB para imagens)
    const fileInfo = this.validateFileSize(imageBase64, 16);

    console.log(`📸 Preparando envio de imagem para ${to}...`);
    console.log(`   Tamanho: ${fileInfo.sizeInMB}MB`);

    // Adicionar @c.us se não tiver
    const chatId = to.includes('@c.us') ? to : `${to}@c.us`;

    // Criar MessageMedia
    const media = new MessageMedia(mimeType, imageBase64);

    console.log(`📤 Enviando imagem para ${to}...`);

    // Enviar como imagem (renderizada no chat)
    const message = await this.client.sendMessage(chatId, media, {
      caption: options.caption || '',
      ...options
    });

    const messageId = message.id._serialized;

    console.log(`✅ Imagem enviada - ID: ${messageId}`);

    return {
      messageId: messageId,
      id: messageId,
      to: chatId,
      toNumber: to,
      type: 'image',
      mimeType: mimeType,
      size: fileInfo.sizeInMB,
      caption: options.caption || '',
      timestamp: message.timestamp,
      ack: message.ack
    };
  }

  // Enviar arquivo/documento
  async sendFile(to, fileBase64, mimeType, filename, options = {}) {
    if (!this.client) {
      throw new Error('WhatsApp não inicializado');
    }

    if (this.sessionData.status !== 'connected') {
      throw new Error(`WhatsApp não conectado. Status atual: ${this.sessionData.status}`);
    }

    // Validar tamanho (limite: 100MB para documentos)
    const fileInfo = this.validateFileSize(fileBase64, 100);

    console.log(`📎 Preparando envio de arquivo para ${to}...`);
    console.log(`   Arquivo: ${filename}`);
    console.log(`   Tipo: ${mimeType}`);
    console.log(`   Tamanho: ${fileInfo.sizeInMB}MB`);

    // Adicionar @c.us se não tiver
    const chatId = to.includes('@c.us') ? to : `${to}@c.us`;

    // Criar MessageMedia
    const media = new MessageMedia(mimeType, fileBase64, filename);

    console.log(`📤 Enviando arquivo para ${to}...`);

    // Enviar como documento
    const message = await this.client.sendMessage(chatId, media, {
      sendMediaAsDocument: true,
      caption: options.caption || '',
      ...options
    });

    const messageId = message.id._serialized;

    console.log(`✅ Arquivo enviado - ID: ${messageId}`);

    return {
      messageId: messageId,
      id: messageId,
      to: chatId,
      toNumber: to,
      type: 'document',
      filename: filename,
      mimeType: mimeType,
      size: fileInfo.sizeInMB,
      caption: options.caption || '',
      timestamp: message.timestamp,
      ack: message.ack
    };
  }

  getStatus() {
    return this.sessionData;
  }

  isReady() {
    return this.client !== null && this.sessionData.status === 'connected';
  }
}

module.exports = SessionManager;
