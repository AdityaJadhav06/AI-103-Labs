import { randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'

const keys = ['MYSQL_ROOT_PASSWORD','DB_PASSWORD','JWT_SECRET','JWT_REFRESH_SECRET','ENCRYPTION_KEY']
const lines = keys.map(key => key + '=' + randomBytes(32).toString('hex'))
writeFileSync(new URL('.env', import.meta.url), lines.join('\n') + '\n', { flag: 'wx', mode: 0o600 })
console.log('Created .env for local Compose. Keep it private.')
