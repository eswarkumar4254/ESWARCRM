import React, { createContext, useContext, useState } from 'react'
import { apiUrl, setAdminToken, clearAdminToken } from '../lib/api'

export type UserRole = 'SUPER_ADMIN' | 'COUNSELLOR'

export interface User {
    id: string
    name: string
    role: UserRole
    email: string
    organization_id?: number
    organization_name?: string
}

interface AuthContextType {
    user: User | null
    /** Real login: call backend with email+password or access_key (token from CRM provider). */
    login: (credentials: { email?: string; password?: string; access_key?: string }) => Promise<void>
    logout: () => void
    isSuperAdmin: boolean
}

const defaultAuth: AuthContextType = {
    user: null,
    login: async () => {},
    logout: () => {},
    isSuperAdmin: false,
}
const AuthContext = createContext<AuthContextType>(defaultAuth)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(() => {
        const token = localStorage.getItem('leadsense_admin_token')
        const saved = localStorage.getItem('leadsense_admin_user')
        if (!token && saved) return null
        return saved ? JSON.parse(saved) : null
    })

    const login = async (credentials: { email?: string; password?: string; access_key?: string }) => {
        const body = credentials.access_key
            ? { access_key: credentials.access_key.trim() }
            : { email: (credentials.email ?? '').trim(), password: credentials.password ?? '' }
        const loginRes = await fetch(apiUrl('/api/admin/login'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        })
        const data = await loginRes.json().catch(() => ({}))
        if (!loginRes.ok) {
            const msg = data.detail || 'Invalid credentials or access key'
            throw new Error(Array.isArray(msg) ? msg[0]?.msg || msg : msg)
        }
        setAdminToken(data.access_token)
        const u = data.user || {}
        const newUser: User = {
            id: String(u.id ?? ''),
            name: u.name ?? u.email ?? 'Admin',
            role: ((u.role === 'COUNSELLOR' || u.role === 'LEAD') ? 'COUNSELLOR' : 'SUPER_ADMIN') as UserRole,
            email: u.email ?? credentials.email ?? '',
            organization_id: u.organization_id,
            organization_name: u.organization_name,
        }
        setUser(newUser)
        localStorage.setItem('leadsense_admin_user', JSON.stringify(newUser))
    }

    const logout = () => {
        setUser(null)
        clearAdminToken()
        localStorage.removeItem('leadsense_admin_user')
    }

    return (
        <AuthContext.Provider value={{
            user,
            login,
            logout,
            isSuperAdmin: user?.role === 'SUPER_ADMIN'
        }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = (): AuthContextType => {
    return useContext(AuthContext)
}
