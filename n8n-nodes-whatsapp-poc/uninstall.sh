#!/bin/bash

# Cores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  WhatsApp POC Nodes - Uninstall       ${NC}"
echo -e "${BLUE}========================================${NC}\n"

echo -e "${YELLOW}Desinstalando nodes do n8n...${NC}\n"

# Passo 1: Remover do n8n
echo -e "${YELLOW}[1/3] Removendo do n8n...${NC}"
cd ~/.n8n/custom
npm unlink n8n-nodes-whatsapp-poc 2>/dev/null
echo -e "${GREEN}✅ Removido do n8n${NC}\n"

# Passo 2: Remover link global
echo -e "${YELLOW}[2/3] Removendo link global...${NC}"
npm unlink -g n8n-nodes-whatsapp-poc 2>/dev/null
echo -e "${GREEN}✅ Link global removido${NC}\n"

# Passo 3: Verificação
echo -e "${YELLOW}[3/3] Verificando remoção...${NC}"

if [ ! -L ~/.n8n/custom/node_modules/n8n-nodes-whatsapp-poc ]; then
    echo -e "${GREEN}✅ Link do n8n removido${NC}"
else
    echo -e "${RED}⚠️  Link do n8n ainda existe${NC}"
fi

echo -e "\n${BLUE}========================================${NC}"
echo -e "${GREEN}✨ Desinstalação concluída!${NC}"
echo -e "${BLUE}========================================${NC}\n"

echo -e "${YELLOW}Próximo passo:${NC}"
echo -e "Reiniciar n8n: ${GREEN}pkill -f n8n && n8n start${NC}\n"
