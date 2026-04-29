import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"

import { AppLayout } from "@/components/layout/app-layout"
import { AppLoadingScreen } from "@/components/layout/app-loading-screen"
import { Toaster } from "@/components/ui/sonner"
import { useAuth, AuthProvider } from "@/hooks/useAuth"
import { LibraryDataProvider, useBooks } from "@/hooks/useBooks"
import { AdminBooks } from "@/pages/AdminBooks"
import { AdminBorrowRecords } from "@/pages/AdminBorrowRecords"
import { AdminDashboard } from "@/pages/AdminDashboard"
import { AdminSanctions } from "@/pages/AdminSanctions"
import { LibraryCatalog } from "@/pages/LibraryCatalog"
import { Login } from "@/pages/Login"
import { Membership } from "@/pages/Membership"
import { MyBorrowedBooks } from "@/pages/MyBorrowedBooks"
import { Register } from "@/pages/Register"
import { UserPenalties } from "@/pages/UserPenalties"
import { UserDashboard } from "@/pages/UserDashboard"
import { ProtectedRoute } from "@/routes/ProtectedRoute"

function AppRoutes() {
  const { isLoading: authLoading } = useAuth()
  const { currentUser, isLoading: dataLoading } = useBooks()

  if (authLoading || dataLoading) {
    return <AppLoadingScreen />
  }

  const homePath = currentUser?.role === "admin" ? "/admin" : "/dashboard"

  return (
    <Routes>
      <Route
        path="/login"
        element={currentUser ? <Navigate to={homePath} replace /> : <Login />}
      />
      <Route
        path="/register"
        element={currentUser ? <Navigate to={homePath} replace /> : <Register />}
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to={currentUser ? homePath : "/login"} replace />} />

          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/books" element={<AdminBooks />} />
            <Route path="/admin/records" element={<AdminBorrowRecords />} />
            <Route path="/admin/sanctions" element={<AdminSanctions />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["student"]} />}>
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/catalog" element={<LibraryCatalog />} />
            <Route path="/borrowed" element={<MyBorrowedBooks />} />
            <Route path="/penalties" element={<UserPenalties />} />
            <Route path="/membership" element={<Membership />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to={currentUser ? homePath : "/login"} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <LibraryDataProvider>
        <BrowserRouter>
          <AppRoutes />
          <Toaster position="top-right" richColors />
        </BrowserRouter>
      </LibraryDataProvider>
    </AuthProvider>
  )
}
