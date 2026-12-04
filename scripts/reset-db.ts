import { ensureSchema } from '../lib/db'
import { resetDemoData } from '../lib/seed'

async function main() {
  await ensureSchema()
  await resetDemoData()
  console.log('Demo data reset. Sign in with the accounts in the README.')
}

main().catch((error: unknown) => {
  console.error(error)
  process.exit(1)
})
