import { pool } from './db.js'
import { hashPassword } from './password.js'

const [email, password] = process.argv.slice(2)

if (!email || !password) {
    console.log('Usage: pnpm add-user <email> <password>')
    process.exit(1)
}

await pool.query('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashPassword(password)])
console.log(`User added: ${email}`)
await pool.end()
