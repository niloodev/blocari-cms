#!/bin/bash

# Verifica se o Docker está rodando
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker não está rodando. Por favor, inicie o Docker primeiro."
    exit 1
fi

# Carrega as variáveis de ambiente do arquivo .env
if [ -f .env ]; then
    set -a
    . ./.env
    set +a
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

# A senha vai por um arquivo temporário no contêiner: como argumento, ela
# apareceria na lista de processos.
if ! docker compose exec -T db sh -c 'umask 077; config="$(mktemp)"; trap "rm -f $config" EXIT
    printf "password: \"%s\"\n" "$(printf "%s" "$MONGO_INITDB_ROOT_PASSWORD" |
        sed "s/[\\\\\"]/\\\\&/g")" > "$config"
    mongorestore --archive --gzip \
    --username "$MONGO_INITDB_ROOT_USERNAME" --config "$config" \
    --authenticationDatabase admin' < "${DUMP_FILE}"; then
    echo "❌ Falha ao restaurar o backup."
    exit 1
fi

echo "✅ Backup restaurado com sucesso!"
