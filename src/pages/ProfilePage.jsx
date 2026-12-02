import { Navigate, useOutletContext } from 'react-router-dom'

export default function ProfilePage() {
    const { user } = useOutletContext()

    if (!user) return <Navigate to="/login" replace />

    return (
        <div className="card">
            <h1>Profile</h1>
            <p>You are logged in as {user.email}.</p>
        </div>
    )
}
