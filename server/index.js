import { randomBytes } from 'node:crypto'
import express from 'express'
import { pool } from './db.js'
import { checkPassword, hashPassword } from './password.js'
import { sendResetMail } from './mail.js'

const PORT = process.env.API_PORT || 3000
const APP_URL = process.env.APP_URL || 'http://localhost:5173'
const SESSION_MS = 24 * 60 * 60 * 1000
const RESET_MS = 60 * 60 * 1000
const COOKIE_OPTIONS = { httpOnly: true, sameSite: 'lax', path: '/' }

const app = express()
app.use(express.json())

function readSessionId(req) {
    const cookie = (req.headers.cookie || '')
        .split('; ')
        .find((part) => part.startsWith('sessionId='))
    return cookie ? cookie.slice('sessionId='.length) : null
}

app.post('/api/login', async (req, res) => {
    const { email = '', password = '' } = req.body ?? {}
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email])

    if (users.length === 0 || !checkPassword(password, users[0].password)) {
        return res.status(401).json({ error: 'Bad email or password.' })
    }

    const sessionId = randomBytes(32).toString('hex')
    await pool.query(
        'INSERT INTO sessions (id, user_id, expires) VALUES (?, ?, ?)',
        [sessionId, users[0].id, new Date(Date.now() + SESSION_MS)]
    )

    res.cookie('sessionId', sessionId, { ...COOKIE_OPTIONS, maxAge: SESSION_MS })
    res.json({ email: users[0].email })
})

app.get('/api/me', async (req, res) => {
    const [rows] = await pool.query(
        `SELECT users.email FROM sessions
         INNER JOIN users ON users.id = sessions.user_id
         WHERE sessions.id = ? AND sessions.expires > ?`,
        [readSessionId(req), new Date()]
    )

    if (rows.length === 0) {
        return res.status(401).json({ error: 'Not logged in.' })
    }

    res.json(rows[0])
})

app.post('/api/logout', async (req, res) => {
    await pool.query('DELETE FROM sessions WHERE id = ?', [readSessionId(req)])
    res.clearCookie('sessionId', COOKIE_OPTIONS)
    res.json({ message: 'Logged out.' })
})

app.post('/api/forgot-password', async (req, res) => {
    const { email = '' } = req.body ?? {}
    const [users] = await pool.query('SELECT * FROM users WHERE email = ?', [email])

    if (users.length > 0) {
        const token = randomBytes(32).toString('hex')
        await pool.query(
            'INSERT INTO password_resets (token, user_id, expires) VALUES (?, ?, ?)',
            [token, users[0].id, new Date(Date.now() + RESET_MS)]
        )
        await sendResetMail(users[0].email, `${APP_URL}/reset-password?token=${token}`)
    }

    res.json({ message: 'If this address is registered, we sent a reset link.' })
})

app.post('/api/reset-password', async (req, res) => {
    const { token = '', password = '' } = req.body ?? {}

    if (password.length < 8) {
        return res.status(400).json({ error: 'The password must be at least 8 characters.' })
    }

    const [rows] = await pool.query(
        'SELECT user_id FROM password_resets WHERE token = ? AND expires > ?',
        [token, new Date()]
    )

    if (rows.length === 0) {
        return res.status(400).json({ error: 'The reset link is invalid or expired.' })
    }

    const userId = rows[0].user_id
    await pool.query('UPDATE users SET password = ? WHERE id = ?', [hashPassword(password), userId])
    await pool.query('DELETE FROM password_resets WHERE user_id = ?', [userId])
    await pool.query('DELETE FROM sessions WHERE user_id = ?', [userId])

    res.json({ message: 'Password changed, you can log in now.' })
})

app.use((error, req, res, next) => {
    console.error(error)
    res.status(500).json({ error: 'Internal Server Error' })
})

app.listen(PORT, () => {
    console.log(`Express backend server is running on port ${PORT}`)
})
