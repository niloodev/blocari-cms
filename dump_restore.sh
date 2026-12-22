#!/bin/bash

# Verifica se o Docker está rodando
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker não está rodando. Por favor, inicie o Docker primeiro."
    exit 1
fi

# Carrega as variáveis de ambiente do arquivo .env
if [ -f .env ]; then
    export $(cat .env | grep -v '#' | awk '/=/ {print $1}')
else
    echo "❌ Arquivo .env não encontrado!"
    exit 1
fi

# Uso: ./dump_restore.sh [arquivo]  (padrão: ./db/dump.gz; conteúdo inicial: ./db/seed.gz)
DUMP_FILE="${1:-./db/dump.gz}"

if [ ! -f "${DUMP_FILE}" ]; then
    echo "❌ Arquivo de backup não encontrado em ${DUMP_FILE}"
    exit 1
fi

echo "📦 Restaurando backup do MongoDB..."

docker compose exec -T db mongorestore \
    --archive --gzip \
    --username ${MONGO_INITDB_ROOT_USERNAME} \
    --password ${MONGO_INITDB_ROOT_PASSWORD} \
    --authenticationDatabase admin < "${DUMP_FILE}"

echo "✅ Backup restaurado com sucesso!"