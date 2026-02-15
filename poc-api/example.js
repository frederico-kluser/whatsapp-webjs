/**
 * Exemplo de uso da API WhatsApp POC
 *
 * Execute: node example.js
 */

const API_URL = 'http://localhost:3000';

// Helper para fazer requests
async function api(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`;
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  return response.json();
}

// Aguardar um tempo
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
  console.log('🚀 Testando API WhatsApp POC\n');

  try {
    // 1. Health Check
    console.log('1️⃣ Health Check...');
    const health = await api('/health');
    console.log('✅', health);
    console.log('');

    // 2. Criar Sessão
    console.log('2️⃣ Criando sessão WhatsApp...');
    const session = await api('/session/create', { method: 'POST' });
    console.log('✅ Sessão criada:', session.session.status);
    console.log('');

    // 3. Aguardar e verificar status
    console.log('3️⃣ Aguardando QR Code...');
    await sleep(2000);

    const status = await api('/session/status');
    if (status.qrCode) {
      console.log('✅ QR Code gerado!');
      console.log('📱 Escaneie o QR Code para conectar');
      console.log('🔗 Cole este código em: https://base64.guru/converter/decode/image');
      console.log('');
      console.log('⏳ Aguardando conexão...');
      console.log('(Execute este script novamente após escanear)');
      console.log('');
    }

    // 4. Se conectado, tentar enviar mensagem
    if (status.status === 'connected') {
      console.log('✅ WhatsApp conectado!');
      console.log('📱 Número:', status.phoneNumber);
      console.log('');

      // Exemplo de envio (descomente e ajuste o número)
      /*
      console.log('4️⃣ Enviando mensagem de teste...');
      const result = await api('/session/send', {
        method: 'POST',
        body: JSON.stringify({
          to: '5511999999999', // AJUSTE AQUI!
          text: 'Olá! Mensagem de teste via API 🤖'
        })
      });
      console.log('✅ Mensagem enviada:', result);
      console.log('');
      */

      console.log('4️⃣ Descomente o código acima para enviar mensagem!');
      console.log('');
    }

    // 5. Registrar webhook de teste
    console.log('5️⃣ Registrando webhook...');
    const webhook = await api('/webhooks/register', {
      method: 'POST',
      body: JSON.stringify({
        url: 'https://webhook.site/test',
        events: ['message']
      })
    });
    console.log('✅ Webhook registrado:', webhook.webhook.id);
    console.log('');

    // 6. Listar webhooks
    console.log('6️⃣ Listando webhooks...');
    const webhooks = await api('/webhooks');
    console.log('✅ Total de webhooks:', webhooks.webhooks.length);
    webhooks.webhooks.forEach(w => {
      console.log(`   - ${w.id}: ${w.url}`);
    });
    console.log('');

    console.log('✨ Testes concluídos!\n');

  } catch (error) {
    console.error('❌ Erro:', error.message);
    console.log('');
    console.log('💡 Certifique-se que a API está rodando:');
    console.log('   npm start');
    console.log('');
  }
}

// Executar
main();
