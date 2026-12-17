import { randomBytes } from 'node:crypto'
import { spawnSync } from 'node:child_process'

const env = { ...process.env, NODE_ENV: 'test' }
for (const key of ['JWT_SECRET','JWT_REFRESH_SECRET','ENCRYPTION_KEY']) {
  env[key] = randomBytes(32).toString('hex')
}
const run = spawnSync(process.execPath, ['--import', 'tsx', 'test/test.runner.ts'], { env, stdio: 'inherit' })
process.exitCode = run.status ?? 1
