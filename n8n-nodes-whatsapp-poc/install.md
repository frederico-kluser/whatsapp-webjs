# 📦 Guia de Instalação - Nodes WhatsApp POC no n8n Local

Guia completo passo a passo para instalar os nodes customizados no seu n8n local.

## 🎯 Método Recomendado: npm link

Este é o método mais prático para desenvolvimento, permitindo atualizações rápidas.

---

## ✅ Passo 1: Preparar o Pacote

### 1.1 Navegar até a pasta do node

```bash
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
```

### 1.2 Instalar dependências

```bash
npm install
```

Você verá algo como:
```
added 15 packages, and audited 16 packages in 2s
```

### 1.3 Build do projeto

```bash
npm run build
```

**Saída esperada:**
```
> tsc && gulp build:icons

[timestamp] Using gulpfile ~/path/gulpfile.js
[timestamp] Starting 'build:icons'...
[timestamp] Finished 'build:icons' after 50 ms
```

### 1.4 Verificar build

```bash
ls dist/
```

**Deve mostrar:**
```
credentials/
nodes/
```

---

## ✅ Passo 2: Link Global do Pacote

### 2.1 Criar link global

Ainda na pasta do node:

```bash
npm link
```

**Saída esperada:**
```
added 1 package, and audited 16 packages in 500ms

/usr/local/lib/node_modules/n8n-nodes-whatsapp-poc -> /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
```

Isso cria um link simbólico global que aponta para esta pasta.

---

## ✅ Passo 3: Configurar n8n

### 3.1 Verificar pasta custom do n8n

```bash
ls ~/.n8n/custom
```

Se não existir, criar:

```bash
mkdir -p ~/.n8n/custom
cd ~/.n8n/custom
```

### 3.2 Link o pacote no n8n

```bash
npm link n8n-nodes-whatsapp-poc
```

**Saída esperada:**
```
/Users/seu-usuario/.n8n/custom/node_modules/n8n-nodes-whatsapp-poc -> /usr/local/lib/node_modules/n8n-nodes-whatsapp-poc -> /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
```

### 3.3 Verificar instalação

```bash
ls -la ~/.n8n/custom/node_modules/
```

Deve mostrar `n8n-nodes-whatsapp-poc` como link simbólico.

---

## ✅ Passo 4: Iniciar n8n

### 4.1 Se n8n estiver rodando, parar

```bash
pkill -f n8n
```

### 4.2 Iniciar n8n

```bash
n8n start
```

Ou com logs detalhados:

```bash
n8n start --verbose
```

### 4.3 Aguardar inicialização

Você verá:
```
n8n ready on 0.0.0.0, port 5678
Version: 1.114.4
```

---

## ✅ Passo 5: Verificar Nodes no n8n

### 5.1 Abrir n8n

Navegue para: http://localhost:5678

### 5.2 Criar novo workflow

1. Clique em **"New Workflow"**
2. Clique no **+** para adicionar node

### 5.3 Buscar nodes WhatsApp

Digite na busca: **"whatsapp"**

**Você deve ver:**
- ⚡ **WhatsApp POC Trigger** (com ícone do WhatsApp)
- 📱 **WhatsApp POC** (com ícone do WhatsApp)

### 5.4 Verificar credencial

1. Vá em **Settings** (canto superior direito)
2. **Credentials**
3. **New Credential**
4. Busque: **"WhatsApp POC API"**

Se aparecer, **instalação bem-sucedida!** ✅

---

## 🎨 Passo 6: Configurar e Testar

### 6.1 Criar credencial

1. **Settings** → **Credentials** → **New Credential**
2. Buscar **"WhatsApp POC API"**
3. Preencher:
   - **API URL**: `http://localhost:3000`
4. **Save**

### 6.2 Testar Action Node

**Criar workflow de teste:**

1. Adicionar **Manual Trigger**
2. Adicionar **WhatsApp POC**
3. Configurar:
   - Credential: Selecionar a criada
   - Phone Number: `5511999999999`
   - Message: `Teste do n8n!`
4. **Execute Workflow**

### 6.3 Testar Trigger Node

**Criar workflow de auto-resposta:**

1. Adicionar **WhatsApp POC Trigger**
2. Configurar:
   - Credential: Selecionar a criada
3. **Activate Workflow**

Você verá nos logs da API:
```
[WEBHOOK] Registrado: http://localhost:5678/webhook/whatsapp-poc
```

---

## 🔄 Atualizar Nodes Após Mudanças

Sempre que modificar o código:

```bash
# 1. Na pasta do node
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc

# 2. Rebuild
npm run build

# 3. Reiniciar n8n
pkill -f n8n
n8n start
```

**Não precisa** fazer `npm link` novamente!

---

## 🐛 Troubleshooting Detalhado

### Problema 1: Nodes não aparecem

**Verificação 1 - Build completo:**
```bash
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
ls dist/credentials/
ls dist/nodes/WhatsAppPoc/
ls dist/nodes/WhatsAppPocTrigger/
```

Cada pasta deve ter:
- `*.js` (código compilado)
- `*.d.ts` (tipos TypeScript)
- `whatsapp.svg` (ícone)

**Verificação 2 - Link correto:**
```bash
ls -la ~/.n8n/custom/node_modules/ | grep whatsapp
```

Deve mostrar link simbólico.

**Verificação 3 - Package.json:**
```bash
cat package.json | grep "n8n-community-node-package"
```

Deve estar nos keywords.

**Solução:**
```bash
# Rebuild completo
npm run build

# Relink
npm link
cd ~/.n8n/custom
npm link n8n-nodes-whatsapp-poc

# Reiniciar
pkill -f n8n
n8n start --verbose
```

### Problema 2: Erro de credencial

**Erro:** "Credential type 'whatsAppPocApi' not found"

**Solução:**
```bash
# Verificar arquivo de credencial
ls dist/credentials/WhatsAppPocApi.credentials.js

# Se não existir, rebuild
npm run build

# Reiniciar n8n
pkill -f n8n
n8n start
```

### Problema 3: Webhook não registra

**Verificação 1 - API rodando:**
```bash
curl http://localhost:3000/health
```

**Verificação 2 - URL do webhook:**
No n8n, o trigger deve gerar URL como:
`http://localhost:5678/webhook/whatsapp-poc`

**Verificação 3 - Logs da API:**
Ao ativar workflow, deve aparecer:
```
[WEBHOOK] Registrado: http://...
```

**Solução:**
1. Verificar se API está rodando
2. Verificar se credencial está correta
3. Desativar e reativar workflow

### Problema 4: Ícones não aparecem

**Verificação:**
```bash
ls dist/nodes/WhatsAppPoc/whatsapp.svg
ls dist/nodes/WhatsAppPocTrigger/whatsapp.svg
```

**Solução:**
```bash
# Executar gulp manualmente
npx gulp build:icons

# Verificar
ls dist/nodes/*/whatsapp.svg

# Rebuild completo
npm run build
```

---

## 🧹 Desinstalar Nodes

### Remover link

```bash
# 1. Remover do n8n
cd ~/.n8n/custom
npm unlink n8n-nodes-whatsapp-poc

# 2. Remover link global
npm unlink -g n8n-nodes-whatsapp-poc

# 3. Reiniciar n8n
pkill -f n8n
n8n start
```

---

## 📊 Checklist de Instalação

- [ ] Build completo (`npm run build`)
- [ ] Link global criado (`npm link`)
- [ ] Link no n8n criado (`npm link n8n-nodes-whatsapp-poc`)
- [ ] n8n reiniciado
- [ ] Nodes aparecem na busca
- [ ] Credencial aparece na lista
- [ ] Credencial criada e salva
- [ ] Action node testado
- [ ] Trigger node testado
- [ ] Webhook registrado na API

---

## 🎯 Resumo Rápido

```bash
# 1. Build
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
npm install
npm run build

# 2. Link
npm link
cd ~/.n8n/custom
npm link n8n-nodes-whatsapp-poc

# 3. Iniciar n8n
pkill -f n8n
n8n start
```

**Pronto!** Nodes instalados e prontos para uso! 🚀

---

## 🔗 Gerenciamento de Múltiplos Módulos Customizados

### Problema: Perda de Módulos Durante Rebuild

Se você tem **múltiplos módulos customizados** instalados no n8n (como `n8n-nodes-whatsapp-poc` e `n8n-nodes-nutsjs`), pode acontecer de um módulo "desaparecer" após fazer rebuild de outro.

### Causa

Os scripts `rebuild.sh` individuais de cada módulo agora foram **atualizados** para manter todos os links simbólicos. Antes, o rebuild de um módulo não verificava/mantinha os links dos outros módulos.

### Solução 1: Scripts Individuais Atualizados ✅

Os scripts `rebuild.sh` agora **automaticamente verificam e mantêm** os links de todos os módulos:

```bash
# Fazer rebuild do WhatsApp (mantém NutJS automaticamente)
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
./rebuild.sh
```

O script agora:
1. ✅ Faz build do módulo atual
2. ✅ Verifica e cria links de TODOS os módulos
3. ✅ Atualiza package.json com todos os módulos
4. ✅ Sugere reiniciar n8n manualmente

### Solução 2: Script Centralizado (Recomendado) 🎯

Use o script `rebuild-all.sh` na raiz do projeto para rebuildar **todos os módulos** de uma vez:

```bash
cd /Volumes/Extension/Projects/n8n/api
./rebuild-all.sh
```

Este script:
1. ✅ Faz build de TODOS os módulos
2. ✅ Garante que TODOS os links existem
3. ✅ Atualiza package.json corretamente
4. ✅ Sugere reiniciar n8n uma única vez

### Verificar Módulos Instalados

Para ver quais módulos estão instalados:

```bash
ls -la ~/.n8n/custom/node_modules/
```

Deve mostrar links simbólicos para:
- `n8n-nodes-whatsapp-poc` → `/Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc`
- `n8n-nodes-nutsjs` → `/Volumes/Extension/Projects/n8n/monorepo/api/nutsjs-desktop-automation/n8n-nodes-nutsjs`

### Reinstalar Manualmente (Se Necessário)

Se um módulo sumiu, recrie o link manualmente:

```bash
# Link do WhatsApp
ln -s /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc \
      ~/.n8n/custom/node_modules/n8n-nodes-whatsapp-poc

# Link do NutJS
ln -s /Volumes/Extension/Projects/n8n/monorepo/api/nutsjs-desktop-automation/n8n-nodes-nutsjs \
      ~/.n8n/custom/node_modules/n8n-nodes-nutsjs

# Atualizar package.json
cd ~/.n8n/custom
npm install --save \
    n8n-nodes-whatsapp-poc@file:node_modules/n8n-nodes-whatsapp-poc \
    n8n-nodes-nutsjs@file:node_modules/n8n-nodes-nutsjs

# Reiniciar n8n
pkill -f n8n && n8n start
```

### Resumo: Como Evitar Conflitos

✅ **USE**: `./rebuild-all.sh` para rebuildar todos os módulos
✅ **USE**: Scripts individuais atualizados (mantêm outros módulos)
✅ **VERIFIQUE**: Links após cada rebuild
✅ **REINICIE**: n8n apenas uma vez após todos os rebuilds

---

## 📚 Próximos Passos

1. **Testar workflows**: Veja exemplos em `README.md`
2. **API rodando**: Certifique-se que `poc-api` está ativo
3. **Criar automações**: Combine com outros nodes n8n
4. **Múltiplos módulos**: Use `rebuild-all.sh` para gerenciar todos

---

**Tempo total de instalação:** ~5 minutos ⏱️
