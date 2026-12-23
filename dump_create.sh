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

echo "📦 Criando backup do MongoDB..."

# Grava em um temporário: um erro no meio não pode destruir o backup anterior.
TMP_FILE="$(mktemp ./db/dump.XXXXXX)"
trap 'rm -f "${TMP_FILE}"' EXIT

# A senha vai por um arquivo temporário no contêiner: como argumento, ela
# apareceria na lista de processos.
if ! docker compose exec -T db sh -c 'umask 077; config="$(mktemp)"; trap "rm -f $config" EXIT
    printf "password: \"%s\"\n" "$(printf "%s" "$MONGO_INITDB_ROOT_PASSWORD" |
        sed "s/[\\\\\"]/\\\\&/g")" > "$config"
    mongodump --archive --gzip --db "$1" \
    --username "$MONGO_INITDB_ROOT_USERNAME" --config "$config" \
    --authenticationDatabase admin' sh "${MONGO_DB}" > "${TMP_FILE}"; then
    echo "❌ Falha ao criar o backup. O arquivo anterior foi mantido."
    exit 1
fi

mv "${TMP_FILE}" ./db/dump.gz
echo "✅ Backup criado com sucesso em ./db/dump.gz"
