import { Navigate } from 'react-router-dom'
import { useAuth } from '../../store/AuthContext'

/** Protects admin routes: no direct URL access without authentication. All /dashboard, /leads, etc. require login first. */
export function AdminGuard({ children, requiredRole }: { children: React.ReactNode, requiredRole?: 'SUPER_ADMIN' | 'COUNSELLOR' }) {
    const { user } = useAuth()

    if (!user) {
        return <Navigate to="/login" replace />
    }

    if (requiredRole && user.role !== requiredRole && user.role !== 'SUPER_ADMIN') {
        return <div className="p-8 text-center">
            <h2 className="text-2xl font-bold text-destructive">Unauthorized Access</h2>
            <p className="mt-2 text-muted-foreground">You do not have permission to view this page.</p>
        </div>
    }

    return <>{children}</>
}
