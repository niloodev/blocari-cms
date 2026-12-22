#!/usr/bin/env node
// Gera as linhas do .env para o acesso ao admin.
// Uso: npm run create-admin            (gera uma senha forte)
//      npm run create-admin -- maria   (define o usuário)
// Para escolher a senha: ADMIN_PASSWORD='...' npm run create-admin
import { randomBytes, scryptSync } from 'node:crypto'
import { pathToFileURL } from 'node:url'

export function hashPassword(password) {
    const salt = randomBytes(16)
    const hash = scryptSync(password, salt, 64)
    return `scrypt:${salt.toString('base64url')}:${hash.toString('base64url')}`
}

function main() {
    const user = process.argv[2] ?? 'admin'
    if (!/^[\w.@-]+$/.test(user)) {
        console.error('Use apenas letras, números, ponto, @, _ e - no usuário.')
        process.exit(1)
    }

    const chosen = process.env.ADMIN_PASSWORD
    if (chosen !== undefined && chosen.length < 12) {
        console.error('A senha precisa ter pelo menos 12 caracteres.')
        process.exit(1)
    }
    const password = chosen ?? randomBytes(18).toString('base64url')

    if (chosen === undefined)
        console.error(`Senha gerada (guarde agora, ela não é salva): ${password}\n`)
    console.error('Copie para o .env:\n')
    console.log(`ADMIN_USER=${user}`)
    console.log(`ADMIN_PASSWORD_HASH=${hashPassword(password)}`)
    console.log(`AUTH_SECRET=${randomBytes(32).toString('base64url')}`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main()
