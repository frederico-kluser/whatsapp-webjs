/**
 * Script de teste para WhatsApp API POC
 *
 * Testa o fluxo completo:
 * 1. Verificar API rodando
 * 2. Aguardar WhatsApp conectar
 * 3. Enviar mensagem de teste
 * 4. Testar webhook
 */

const axios = require('axios');

const API_URL = 'http://localhost:3000';

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function testAPI() {
  console.log('🧪 Iniciando teste da WhatsApp API POC\n');

  try {
    // 1. Health Check
    console.log('1️⃣  Verificando saúde da API...');
    const health = await axios.get(`${API_URL}/health`);
    console.log('✅ API está rodando:', health.data);
    console.log();

    // 2. Aguardar Conexão WhatsApp
    console.log('2️⃣  Verificando conexão WhatsApp...');
    console.log('📱 O QR Code deve ter aparecido no terminal onde você executou "npm start"');
    console.log('⏳ Aguardando conexão (escaneie o QR Code se ainda não fez)...\n');

    let connected = false;
    let attempts = 0;
    const maxAttempts = 60; // 60 segundos

    while (!connected && attempts < maxAttempts) {
      await sleep(1000);
      attempts++;

      const status = await axios.get(`${API_URL}/session/status`);

      if (status.data.status === 'connected') {
        connected = true;
        console.log('✅ WhatsApp conectado!');
        console.log('📞 Número:', status.data.phoneNumber);
        console.log();
      } else {
        process.stdout.write(`⏳ Status: ${status.data.status} | Aguardando... (${attempts}/${maxAttempts})\r`);
      }
    }

    if (!connected) {
      console.log('\n⚠️  Timeout aguardando conexão.');
      console.log('💡 Certifique-se de que escaneou o QR Code mostrado no terminal do "npm start"\n');
      return;
    }

    // 3. Enviar mensagem de teste
    console.log('3️⃣  Testando envio de mensagem...');
    console.log('⚠️  ATENÇÃO: Edite o número de teste na linha 67 deste arquivo!\n');

    // SUBSTITUIR PELO SEU NÚMERO
    const testNumber = '5511999999999'; // <-- EDITE AQUI

    try {
      const sendMessage = await axios.post(`${API_URL}/session/send`, {
        to: testNumber,
        text: '🤖 Teste via WhatsApp API POC - Funcionando!'
      });

      console.log('✅ Mensagem enviada:', {
        to: sendMessage.data.message.to,
        body: sendMessage.data.message.body
      });
      console.log();
    } catch (error) {
      console.log('❌ Erro ao enviar mensagem:', error.response?.data?.error || error.message);
      console.log('💡 Dica: Verifique se o número está correto e no formato: 5511999999999\n');
    }

    // 4. Testar webhook
    console.log('4️⃣  Testando registro de webhook...');
    try {
      const webhook = await axios.post(`${API_URL}/webhooks/register`, {
        url: 'https://webhook.site/unique-id-here',
        events: ['message']
      });

      console.log('✅ Webhook registrado:', {
        id: webhook.data.webhook.id,
        url: webhook.data.webhook.url
      });
      console.log();
    } catch (error) {
      console.log('❌ Erro ao registrar webhook:', error.response?.data?.error || error.message);
      console.log();
    }

    // 5. Verificar status final
    console.log('5️⃣  Status final da sessão:');
    const finalStatus = await axios.get(`${API_URL}/session/status`);
    console.log(finalStatus.data);
    console.log();

    console.log('✅ Teste concluído com sucesso!\n');
    console.log('💡 Dicas:');
    console.log('   - Envie mensagens para o WhatsApp conectado para testar recebimento');
    console.log('   - Use https://webhook.site para testar webhooks reais');
    console.log('   - O WhatsApp permanece conectado até você parar o servidor (Ctrl+C)\n');

  } catch (error) {
    console.error('\n❌ Erro durante o teste:');

    if (error.code === 'ECONNREFUSED') {
      console.error('🚫 Não foi possível conectar à API.');
      console.error('💡 Certifique-se que a API está rodando: npm start\n');
    } else if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Erro:', error.response.data);
    } else {
      console.error(error.message);
    }

    console.log();
  }
}

// Executar teste
console.log('='.repeat(60));
console.log('       WHATSAPP API POC - TESTE AUTOMÁTICO');
console.log('='.repeat(60));
console.log();

testAPI();
