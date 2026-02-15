#!/bin/bash

# Cores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

API_URL="http://localhost:3000"

echo -e "${BLUE}==================================${NC}"
echo -e "${BLUE}  WhatsApp API POC - Test Suite  ${NC}"
echo -e "${BLUE}==================================${NC}\n"

# 1. Health Check
echo -e "${YELLOW}[1] Health Check${NC}"
curl -s $API_URL/health | jq .
echo -e "\n"

# 2. Criar Sessão
echo -e "${YELLOW}[2] Criar Sessão WhatsApp${NC}"
echo -e "${GREEN}Criando sessão...${NC}"
curl -s -X POST $API_URL/session/create | jq .
echo -e "\n"

# 3. Ver Status
echo -e "${YELLOW}[3] Status da Sessão${NC}"
STATUS=$(curl -s $API_URL/session/status)
echo $STATUS | jq .
echo -e "\n"

# Verificar se tem QR Code
if echo $STATUS | jq -e '.qrCode' > /dev/null 2>&1; then
  echo -e "${GREEN}✅ QR Code gerado!${NC}"
  echo -e "${YELLOW}Para visualizar:${NC}"
  echo -e "1. Copie o valor do campo 'qrCode'"
  echo -e "2. Acesse: https://base64.guru/converter/decode/image"
  echo -e "3. Cole o código e visualize\n"
else
  echo -e "${RED}❌ QR Code não disponível${NC}\n"
fi

# 4. Listar Webhooks
echo -e "${YELLOW}[4] Listar Webhooks${NC}"
curl -s $API_URL/webhooks | jq .
echo -e "\n"

# 5. Registrar Webhook de Teste
echo -e "${YELLOW}[5] Registrar Webhook de Teste${NC}"
echo -e "${GREEN}Registrando webhook em webhook.site...${NC}"
curl -s -X POST $API_URL/webhooks/register \
  -H 'Content-Type: application/json' \
  -d '{
    "url": "https://webhook.site/test",
    "events": ["message"]
  }' | jq .
echo -e "\n"

# 6. Listar Webhooks novamente
echo -e "${YELLOW}[6] Listar Webhooks (após registro)${NC}"
curl -s $API_URL/webhooks | jq .
echo -e "\n"

echo -e "${BLUE}==================================${NC}"
echo -e "${GREEN}Testes básicos concluídos!${NC}"
echo -e "${BLUE}==================================${NC}\n"

echo -e "${YELLOW}Próximos passos:${NC}"
echo -e "1. Escaneie o QR Code com WhatsApp"
echo -e "2. Aguarde até status = 'connected'"
echo -e "3. Envie mensagem teste:"
echo -e "   ${GREEN}curl -X POST $API_URL/session/send \\${NC}"
echo -e "   ${GREEN}  -H 'Content-Type: application/json' \\${NC}"
echo -e "   ${GREEN}  -d '{\"to\": \"5511999999999\", \"text\": \"Teste!\"}'${NC}\n"
