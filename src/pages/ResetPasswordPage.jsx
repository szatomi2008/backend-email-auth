import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { api } from '../api'

export default function ResetPasswordPage() {
    const [message, setMessage] = useState('')
    const [searchParams] = useSearchParams()

    const handleSubmit = async (e) => {
        e.preventDefault()

        try {
            const { password } = Object.fromEntries(new FormData(e.currentTarget))
            const response = await api('/api/reset-password', { token: searchParams.get('token'), password })
            setMessage(response.message)
        } catch (requestError) {
            setMessage(requestError.message)
        }
    }

    return (
        <div className="card narrow">
            <h1>Reset password</h1>
            <form className="form" onSubmit={handleSubmit}>
                <label>
                    New password
                    <input type="password" name="password" autoComplete="new-password" minLength={8} required />
                </label>
                <button type="submit" className="primary">Save password</button>
            </form>
            {message && <p role="status">{message}</p>}
            <p className="muted"><Link to="/login">Back to login</Link></p>
        </div>
    )
}
