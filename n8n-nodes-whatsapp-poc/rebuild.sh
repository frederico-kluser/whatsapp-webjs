#!/bin/bash

# Cores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  WhatsApp POC Nodes - Rebuild         ${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Verificar se está na pasta correta
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Erro: Execute este script da pasta n8n-nodes-whatsapp-poc${NC}"
    exit 1
fi

# Passo 1: Build
echo -e "${YELLOW}[1/2] Building projeto...${NC}"
npm run build
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Erro no build${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Build concluído${NC}\n"

# Verificar se dist foi criado
if [ ! -d "dist" ]; then
    echo -e "${RED}❌ Pasta dist não foi criada${NC}"
    exit 1
fi

# Passo 2: Atualizar link global
echo -e "${YELLOW}[2/3] Atualizando link global...${NC}"
npm link
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Erro ao atualizar link global${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Link global atualizado${NC}\n"

# Passo 3: Garantir que os links existem (WhatsApp + NutJS + Whisper + Anthropic)
echo -e "${YELLOW}[3/3] Verificando links de todos os módulos...${NC}"
WHATSAPP_DIR=$(cd "$(dirname "$0")"; pwd)
NUTJS_DIR="/Volumes/Extension/Projects/n8n/monorepo/api/nutsjs-desktop-automation/n8n-nodes-nutsjs"
WHISPER_DIR="/Volumes/Extension/Projects/n8n/monorepo/api/openai-whisper/n8n-nodes-openai-whisper"
ANTHROPIC_DIR="/Volumes/Extension/Projects/n8n/monorepo/api/anthropic-computer-use/n8n-nodes-anthropic-computer-use"
N8N_CUSTOM_DIR="$HOME/.n8n/custom"

# Criar pasta custom se não existir
mkdir -p "$N8N_CUSTOM_DIR/node_modules"

# Ir para pasta custom
cd "$N8N_CUSTOM_DIR"

# Criar package.json se não existir
if [ ! -f "package.json" ]; then
    echo '{"name":"n8n-custom-nodes","version":"1.0.0","description":"Custom nodes for n8n"}' > package.json
fi

# Link do WhatsApp
if [ ! -L "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-whatsapp-poc" ]; then
    echo -e "${YELLOW}Criando link do WhatsApp...${NC}"
    ln -s "$WHATSAPP_DIR" "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-whatsapp-poc"
    echo -e "${GREEN}✅ Link do WhatsApp criado${NC}"
else
    echo -e "${GREEN}✅ Link do WhatsApp já existe${NC}"
fi

# Link do NutJS (para não perder quando rebuild)
if [ -d "$NUTJS_DIR" ] && [ ! -L "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-nutsjs" ]; then
    echo -e "${YELLOW}Criando link do NutJS...${NC}"
    ln -s "$NUTJS_DIR" "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-nutsjs"
    echo -e "${GREEN}✅ Link do NutJS criado${NC}"
elif [ -L "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-nutsjs" ]; then
    echo -e "${GREEN}✅ Link do NutJS já existe${NC}"
fi

# Link do Whisper (para não perder quando rebuild)
if [ -d "$WHISPER_DIR" ] && [ ! -L "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-openai-whisper" ]; then
    echo -e "${YELLOW}Criando link do Whisper...${NC}"
    ln -s "$WHISPER_DIR" "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-openai-whisper"
    echo -e "${GREEN}✅ Link do Whisper criado${NC}"
elif [ -L "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-openai-whisper" ]; then
    echo -e "${GREEN}✅ Link do Whisper já existe${NC}"
fi

# Link do Anthropic (para não perder quando rebuild)
if [ -d "$ANTHROPIC_DIR" ] && [ ! -L "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-anthropic-computer-use" ]; then
    echo -e "${YELLOW}Criando link do Anthropic Computer Use...${NC}"
    ln -s "$ANTHROPIC_DIR" "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-anthropic-computer-use"
    echo -e "${GREEN}✅ Link do Anthropic Computer Use criado${NC}"
elif [ -L "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-anthropic-computer-use" ]; then
    echo -e "${GREEN}✅ Link do Anthropic Computer Use já existe${NC}"
fi

# Registrar todos os módulos
MODULES=""
[ -L "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-whatsapp-poc" ] && MODULES="$MODULES n8n-nodes-whatsapp-poc@file:node_modules/n8n-nodes-whatsapp-poc"
[ -L "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-nutsjs" ] && MODULES="$MODULES n8n-nodes-nutsjs@file:node_modules/n8n-nodes-nutsjs"
[ -L "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-openai-whisper" ] && MODULES="$MODULES n8n-nodes-openai-whisper@file:node_modules/n8n-nodes-openai-whisper"
[ -L "$N8N_CUSTOM_DIR/node_modules/n8n-nodes-anthropic-computer-use" ] && MODULES="$MODULES n8n-nodes-anthropic-computer-use@file:node_modules/n8n-nodes-anthropic-computer-use"

if [ -n "$MODULES" ]; then
    npm install --save $MODULES 2>/dev/null
fi

echo -e "${GREEN}✅ Links verificados${NC}\n"

echo -e "${BLUE}========================================${NC}"
echo -e "${GREEN}✨ Rebuild concluído!${NC}"
echo -e "${BLUE}========================================${NC}\n"

echo -e "${GREEN}O que foi feito:${NC}"
echo -e "1. ✅ Build do projeto"
echo -e "2. ✅ Link global atualizado"
echo -e "3. ✅ Link no n8n atualizado\n"

echo -e "${YELLOW}Próximo passo:${NC}"
echo -e "${GREEN}Reiniciar n8n manualmente:${NC}"
echo -e "   pkill -f n8n && n8n start\n"
