#!/usr/bin/env node

/**
 * Script de Teste - Novos Recursos WhatsApp API
 *
 * Testa:
 * 1. Envio de mensagem com retorno de messageId
 * 2. Webhook para mensagens próprias (message_own)
 * 3. Webhook para replies (message_reply)
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000';
const WEBHOOK_SITE_URL = 'https://webhook.site'; // Substitua com sua URL do webhook.site

// CONFIGURAÇÃO - EDITE AQUI!
const TEST_NUMBER = '5511999999999'; // ← COLOQUE SEU NÚMERO DE TESTE AQUI

// Cores para output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  blue: '\x1b[34m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForConnection() {
  log('\n📡 Aguardando WhatsApp conectar...', 'yellow');

  let attempts = 0;
  const maxAttempts = 30; // 30 tentativas = 1 minuto

  while (attempts < maxAttempts) {
    try {
      const response = await axios.get(`${API_URL}/session/status`);

      if (response.data.status === 'connected') {
        log(`✅ WhatsApp conectado! Número: ${response.data.phoneNumber}`, 'green');
        return true;
      }

      log(`   Status: ${response.data.status} (tentativa ${attempts + 1}/${maxAttempts})`, 'cyan');
    } catch (error) {
      // Ignorar erros de conexão
    }

    await sleep(2000);
    attempts++;
  }

  throw new Error('Timeout: WhatsApp não conectou após 1 minuto');
}

async function testSendMessage() {
  log('\n📝 Teste 1: Enviar mensagem e verificar messageId', 'blue');

  try {
    const response = await axios.post(`${API_URL}/session/send`, {
      to: TEST_NUMBER,
      text: '🧪 Teste API - Verificando messageId'
    });

    if (response.data.success && response.data.message.messageId) {
      log('✅ Mensagem enviada com sucesso!', 'green');
      log(`   messageId: ${response.data.message.messageId}`, 'cyan');
      log(`   timestamp: ${response.data.message.timestamp}`, 'cyan');
      log(`   ack: ${response.data.message.ack}`, 'cyan');
      return response.data.message.messageId;
    } else {
      throw new Error('Resposta sem messageId');
    }
  } catch (error) {
    log(`❌ Erro: ${error.message}`, 'red');
    throw error;
  }
}

async function registerWebhookForOwnMessages(webhookUrl) {
  log('\n📝 Teste 2: Registrar webhook para mensagens próprias', 'blue');

  try {
    const response = await axios.post(`${API_URL}/webhooks/register`, {
      url: webhookUrl,
      events: ['message_own']
    });

    if (response.data.success) {
      log('✅ Webhook registrado para mensagens próprias!', 'green');
      log(`   ID: ${response.data.webhook.id}`, 'cyan');
      log(`   URL: ${response.data.webhook.url}`, 'cyan');
      log(`   Eventos: ${response.data.webhook.events.join(', ')}`, 'cyan');
      return response.data.webhook.id;
    } else {
      throw new Error('Falha ao registrar webhook');
    }
  } catch (error) {
    log(`❌ Erro: ${error.message}`, 'red');
    throw error;
  }
}

async function registerWebhookForReplies(webhookUrl) {
  log('\n📝 Teste 3: Registrar webhook para replies', 'blue');

  try {
    const response = await axios.post(`${API_URL}/webhooks/register`, {
      url: webhookUrl,
      events: ['message_reply']
    });

    if (response.data.success) {
      log('✅ Webhook registrado para replies!', 'green');
      log(`   ID: ${response.data.webhook.id}`, 'cyan');
      log(`   URL: ${response.data.webhook.url}`, 'cyan');
      log(`   Eventos: ${response.data.webhook.events.join(', ')}`, 'cyan');
      return response.data.webhook.id;
    } else {
      throw new Error('Falha ao registrar webhook');
    }
  } catch (error) {
    log(`❌ Erro: ${error.message}`, 'red');
    throw error;
  }
}

async function registerWebhookForAllEvents(webhookUrl) {
  log('\n📝 Teste 4: Registrar webhook para TODOS os eventos', 'blue');

  try {
    const response = await axios.post(`${API_URL}/webhooks/register`, {
      url: webhookUrl,
      events: ['message', 'message_own', 'message_reply']
    });

    if (response.data.success) {
      log('✅ Webhook registrado para TODOS os eventos!', 'green');
      log(`   ID: ${response.data.webhook.id}`, 'cyan');
      log(`   URL: ${response.data.webhook.url}`, 'cyan');
      log(`   Eventos: ${response.data.webhook.events.join(', ')}`, 'cyan');
      return response.data.webhook.id;
    } else {
      throw new Error('Falha ao registrar webhook');
    }
  } catch (error) {
    log(`❌ Erro: ${error.message}`, 'red');
    throw error;
  }
}

async function listWebhooks() {
  log('\n📋 Listando webhooks registrados', 'blue');

  try {
    const response = await axios.get(`${API_URL}/webhooks`);

    if (response.data.webhooks.length === 0) {
      log('   Nenhum webhook registrado', 'yellow');
    } else {
      log(`   Total de webhooks: ${response.data.webhooks.length}`, 'cyan');
      response.data.webhooks.forEach((webhook, index) => {
        log(`   ${index + 1}. ${webhook.id}`, 'cyan');
        log(`      URL: ${webhook.url}`, 'cyan');
        log(`      Eventos: ${webhook.events.join(', ')}`, 'cyan');
      });
    }
  } catch (error) {
    log(`❌ Erro: ${error.message}`, 'red');
  }
}

async function runTests() {
  log('╔═══════════════════════════════════════════════════════════╗', 'blue');
  log('║   🧪 TESTE DE NOVOS RECURSOS - WhatsApp API POC        ║', 'blue');
  log('╚═══════════════════════════════════════════════════════════╝', 'blue');

  try {
    // 1. Verificar se API está rodando
    log('\n🔍 Verificando se a API está rodando...', 'yellow');
    await axios.get(`${API_URL}/health`);
    log('✅ API está rodando!', 'green');

    // 2. Aguardar WhatsApp conectar
    await waitForConnection();

    // 3. Teste 1: Enviar mensagem com messageId
    const messageId = await testSendMessage();

    // 4. Teste 2: Webhook para mensagens próprias
    // IMPORTANTE: Substitua com sua URL do webhook.site ou n8n
    const webhookOwnMessages = await registerWebhookForOwnMessages(
      `${WEBHOOK_SITE_URL}/own-messages`
    );

    // 5. Teste 3: Webhook para replies
    const webhookReplies = await registerWebhookForReplies(
      `${WEBHOOK_SITE_URL}/replies`
    );

    // 6. Teste 4: Webhook para todos os eventos
    const webhookAllEvents = await registerWebhookForAllEvents(
      `${WEBHOOK_SITE_URL}/all-events`
    );

    // 7. Listar todos os webhooks
    await listWebhooks();

    // Instruções para testes manuais
    log('\n╔═══════════════════════════════════════════════════════════╗', 'green');
    log('║   ✅ TESTES AUTOMÁTICOS CONCLUÍDOS!                     ║', 'green');
    log('╚═══════════════════════════════════════════════════════════╝', 'green');

    log('\n📱 TESTES MANUAIS:', 'yellow');
    log('\n1️⃣  Para testar mensagens próprias:', 'cyan');
    log(`   • Envie uma mensagem para VOCÊ MESMO no WhatsApp`, 'cyan');
    log(`   • Verifique o webhook em: ${WEBHOOK_SITE_URL}/own-messages`, 'cyan');
    log(`   • Deve receber um evento "message_own"`, 'cyan');

    log('\n2️⃣  Para testar replies:', 'cyan');
    log(`   • Responda (reply) qualquer mensagem no WhatsApp`, 'cyan');
    log(`   • Verifique o webhook em: ${WEBHOOK_SITE_URL}/replies`, 'cyan');
    log(`   • Deve receber um evento "message_reply" com:`, 'cyan');
    log(`     - messageId (ID da resposta)`, 'cyan');
    log(`     - quotedMessageId (ID da mensagem original)`, 'cyan');
    log(`     - quotedMessage (dados da mensagem original)`, 'cyan');

    log('\n3️⃣  Para testar todos os eventos:', 'cyan');
    log(`   • Envie mensagens, replies e mensagens próprias`, 'cyan');
    log(`   • Verifique o webhook em: ${WEBHOOK_SITE_URL}/all-events`, 'cyan');
    log(`   • Deve receber todos os tipos de eventos`, 'cyan');

    log('\n💡 DICA: Use https://webhook.site para testar facilmente!', 'yellow');
    log('   1. Acesse https://webhook.site', 'yellow');
    log('   2. Copie sua URL única', 'yellow');
    log('   3. Edite este arquivo e substitua WEBHOOK_SITE_URL', 'yellow');
    log('   4. Execute os testes novamente', 'yellow');

    log('\n📊 MessageID retornado: ' + messageId, 'cyan');
    log('   Use este ID para rastrear a mensagem enviada', 'cyan');

  } catch (error) {
    log('\n❌ ERRO NOS TESTES:', 'red');
    log(`   ${error.message}`, 'red');

    if (error.code === 'ECONNREFUSED') {
      log('\n💡 Dica: Certifique-se de que a API está rodando:', 'yellow');
      log('   npm start', 'yellow');
    }

    process.exit(1);
  }
}

// Executar testes
runTests();
