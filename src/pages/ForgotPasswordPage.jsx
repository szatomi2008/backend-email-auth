import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'

export default function ForgotPasswordPage() {
    const [message, setMessage] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const data = Object.fromEntries(new FormData(e.currentTarget))
            const response = await api('/api/forgot-password', data)
            setMessage(response.message)
        } catch (requestError) {
            setMessage(requestError.message)
        }
    }

    return (
        <div className="card narrow">
            <h1>Forgot password</h1>
            <p className="muted">Enter your email and we will send you a reset link.</p>
            <form className="form" onSubmit={handleSubmit}>
                <label>
                    Email
                    <input type="email" name="email" autoComplete="email" required />
                </label>
                <button type="submit" className="primary">Send reset link</button>
            </form>
            {message && <p role="status">{message}</p>}
            <p className="muted"><Link to="/login">Back to login</Link></p>
        </div>
    )
}
