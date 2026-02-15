#!/bin/bash

# Cores
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}  WhatsApp POC Nodes - Auto Install    ${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Verificar se está na pasta correta
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Erro: Execute este script da pasta n8n-nodes-whatsapp-poc${NC}"
    exit 1
fi

# Passo 1: Instalar dependências
echo -e "${YELLOW}[1/5] Instalando dependências...${NC}"
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Erro ao instalar dependências${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Dependências instaladas${NC}\n"

# Passo 2: Build
echo -e "${YELLOW}[2/5] Building projeto...${NC}"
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

# Passo 3: Link global
echo -e "${YELLOW}[3/5] Criando link global...${NC}"
npm link
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Erro ao criar link global${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Link global criado${NC}\n"

# Passo 4: Link no n8n
echo -e "${YELLOW}[4/5] Instalando no n8n...${NC}"

# Criar pasta custom se não existir
mkdir -p ~/.n8n/custom

# Ir para pasta custom
cd ~/.n8n/custom

# Criar package.json se não existir
if [ ! -f "package.json" ]; then
    echo '{"name":"n8n-custom-nodes","version":"1.0.0","description":"Custom nodes for n8n"}' > package.json
fi

# Link do pacote
npm link n8n-nodes-whatsapp-poc
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Erro ao instalar no n8n${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Instalado no n8n${NC}\n"

# Passo 5: Verificação
echo -e "${YELLOW}[5/5] Verificando instalação...${NC}"

# Verificar link
if [ -L ~/.n8n/custom/node_modules/n8n-nodes-whatsapp-poc ]; then
    echo -e "${GREEN}✅ Link simbólico criado corretamente${NC}"
else
    echo -e "${RED}❌ Link simbólico não encontrado${NC}"
fi

# Verificar dist
if [ -d ~/.n8n/custom/node_modules/n8n-nodes-whatsapp-poc/dist ]; then
    echo -e "${GREEN}✅ Arquivos compilados encontrados${NC}"
else
    echo -e "${RED}❌ Arquivos compilados não encontrados${NC}"
fi

echo -e "\n${BLUE}========================================${NC}"
echo -e "${GREEN}✨ Instalação concluída!${NC}"
echo -e "${BLUE}========================================${NC}\n"

echo -e "${YELLOW}Próximos passos:${NC}"
echo -e "1. ${GREEN}Reiniciar n8n:${NC}"
echo -e "   pkill -f n8n && n8n start\n"
echo -e "2. ${GREEN}Abrir n8n:${NC}"
echo -e "   http://localhost:5678\n"
echo -e "3. ${GREEN}Buscar nodes:${NC}"
echo -e "   Digite 'whatsapp' na busca de nodes\n"
echo -e "4. ${GREEN}Criar credencial:${NC}"
echo -e "   Settings → Credentials → WhatsApp POC API\n"

echo -e "${BLUE}📚 Documentação:${NC}"
echo -e "   - README.md  : Documentação completa"
echo -e "   - install.md : Guia de instalação detalhado\n"
