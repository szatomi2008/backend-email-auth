import { useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import Navbar from './Navbar'
import './App.css'
import { api } from './api'

export default function App() {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true)
    const navigate = useNavigate()

    useEffect(() => {
        api('/api/me')
            .then(setUser)
            .catch(() => setUser(null))
            .finally(() => setLoading(false))
    }, [])

    const logout = async () => {
        await api('/api/logout', {})
        setUser(null)
        navigate('/login')
    }

    return (
        <div className="app">
            <Navbar
                loggedIn={user !== null}
                onLogin={() => navigate('/login')}
                onLogout={logout}
            />
            <main className="content">
                {!loading && <Outlet context={{ user, setUser }} />}
            </main>
        </div>
    )
}
