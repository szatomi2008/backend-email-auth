import { useState } from 'react'
import { Link, useNavigate, useOutletContext } from 'react-router-dom'
import { api } from '../api'

export default function LoginPage() {
    const [error, setError] = useState('')
    const { setUser } = useOutletContext()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        try {
            const data = Object.fromEntries(new FormData(e.currentTarget))
            setUser(await api('/api/login', data))
            navigate('/profile')
        } catch (requestError) {
            setError(requestError.message)
        }
    }

    return (
        <div className="card narrow">
            <h1>Log in</h1>
            <form className="form" onSubmit={handleSubmit}>
                <label>
                    Email
                    <input type="email" name="email" autoComplete="email" required />
                </label>
                <label>
                    Password
                    <input type="password" name="password" autoComplete="current-password" required />
                </label>
                <button type="submit" className="primary">Log in</button>
            </form>
            {error && <p role="alert">{error}</p>}
            <p className="muted"><Link to="/forgot-password">Forgot your password?</Link></p>
        </div>
    )
}
