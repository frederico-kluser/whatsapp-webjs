# 🚀 Quick Start - 2 Minutos

Instalação rápida dos nodes WhatsApp POC no n8n local.

## ⚡ Instalação Automática

```bash
cd /Volumes/Extension/Projects/n8n/monorepo/api/whatsapp-webjs/n8n-nodes-whatsapp-poc
./install.sh
```

**Isso vai:**
1. ✅ Instalar dependências
2. ✅ Build do projeto
3. ✅ Link global
4. ✅ Instalar no n8n
5. ✅ Verificar instalação

## 🔄 Reiniciar n8n

```bash
pkill -f n8n
n8n start
```

## ✅ Verificar

1. Abra: http://localhost:5678
2. Busque: **"whatsapp"**
3. Deve aparecer:
   - ⚡ **WhatsApp POC Trigger**
   - 📱 **WhatsApp POC**

## 🔧 Configurar

### Criar Credencial

1. **Settings** → **Credentials** → **New Credential**
2. Buscar: **"WhatsApp POC API"**
3. **API URL**: `http://localhost:3000`
4. **Save**

### Testar

**Workflow simples:**

```
Manual Trigger
    ↓
WhatsApp POC
  Phone: 5511999999999
  Message: Teste!
```

---

## 📚 Documentação Completa

- **README.md** - Documentação detalhada
- **install.md** - Guia passo a passo completo

---

## 🐛 Problemas?

### Nodes não aparecem

```bash
# Rebuild e reinstalar
./install.sh

# Reiniciar n8n
pkill -f n8n && n8n start
```

### Desinstalar

```bash
./uninstall.sh
pkill -f n8n && n8n start
```

---

**Tempo total: ~2 minutos** ⏱️
