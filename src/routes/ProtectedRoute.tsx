import { Navigate, Outlet } from "react-router-dom"

import { AppLoadingScreen } from "@/components/layout/app-loading-screen"
import { useAuth } from "@/hooks/useAuth"
import { useBooks } from "@/hooks/useBooks"
import type { UserRole } from "@/types"

interface ProtectedRouteProps {
  allowedRoles?: UserRole[]
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isLoading: authLoading } = useAuth()
  const { currentUser, isLoading: dataLoading } = useBooks()

  if (authLoading || dataLoading) {
    return <AppLoadingScreen />
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    return <Navigate to={currentUser.role === "admin" ? "/admin" : "/dashboard"} replace />
  }

  return <Outlet />
}
