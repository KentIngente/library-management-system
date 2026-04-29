import { BookLock, LibraryBig } from "lucide-react"
import { useState, type FormEvent } from "react"
import { Link, Navigate, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useAuth } from "@/hooks/useAuth"
import { useBooks } from "@/hooks/useBooks"

export function Login() {
  const { login, isLoading } = useAuth()
  const { currentUser } = useBooks()
  const navigate = useNavigate()
  const [formValues, setFormValues] = useState({
    email: "",
    password: "",
  })
  const [errorMessage, setErrorMessage] = useState("")

  if (!isLoading && currentUser) {
    return <Navigate to={currentUser.role === "admin" ? "/admin" : "/dashboard"} replace />
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!formValues.email.trim() || !formValues.password.trim()) {
      setErrorMessage("Please enter both email and password.")
      return
    }

    const result = login(formValues)

    if (!result.ok) {
      setErrorMessage(result.message)
      toast.error(result.message)
      return
    }

    setErrorMessage("")
    toast.success(result.message)

    const nextRole = formValues.email.trim().toLowerCase() === "admin" ? "admin" : "student"
    navigate(nextRole === "admin" ? "/admin" : "/dashboard", { replace: true })
  }

  return (
    <div className="min-h-svh bg-[radial-gradient(circle_at_top_left,rgba(206,184,138,0.30),transparent_24%),linear-gradient(180deg,#f7f2e8_0%,#ece2d2_100%)] px-4 py-10">
      <div className="mx-auto grid max-w-6xl items-center gap-8 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-8">
          <Badge className="rounded-full bg-white/80 px-3 py-1 text-[#6c5438] shadow-sm">
            LocalStorage Library Management System
          </Badge>

          <div className="space-y-6">
            <div className="inline-flex size-16 items-center justify-center rounded-[1.6rem] bg-[#1f2534] text-[#f7eddc] shadow-[0_20px_55px_rgba(18,24,37,0.24)]">
              <LibraryBig className="size-8" />
            </div>

            <div className="space-y-4">
              <h1 className="max-w-2xl text-5xl leading-[0.95] md:text-7xl">Library Hub</h1>
              <p className="max-w-2xl text-base text-[#6f5b46] md:text-xl">
                Sign in to access your library workspace, track loans, manage penalties, and
                explore the collection through a polished school library experience.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Student access",
                description: "Create your own local account and start browsing the library instantly.",
              },
              {
                title: "Persistent session",
                description: "Your login and activity stay available after refresh with localStorage.",
              },
              {
                title: "Private admin mode",
                description: "Administrative access remains available without exposing credentials on the UI.",
              },
            ].map((item) => (
              <Card
                key={item.title}
                className="border-white/70 bg-white/78 shadow-[0_20px_55px_rgba(36,24,16,0.08)] backdrop-blur-xl"
              >
                <CardContent className="space-y-3 p-5">
                  <p className="text-lg font-semibold text-[#35281d]">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <Card className="border-white/70 bg-white/82 p-2 shadow-[0_28px_80px_rgba(36,24,16,0.12)] backdrop-blur-xl">
          <CardHeader className="space-y-4 p-6 pb-0">
            <Badge
              variant="outline"
              className="w-fit rounded-full border-[#d4be99] bg-[#faf3e8] px-3 py-1"
            >
              Library Account Access
            </Badge>
            <div className="space-y-3">
              <CardTitle className="text-4xl">Sign in to continue</CardTitle>
              <p className="text-sm text-muted-foreground md:text-base">
                Enter your library account credentials. Student registrations are stored locally on
                this device for the demo.
              </p>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="text"
                  value={formValues.email}
                  onChange={(event) =>
                    setFormValues((currentValues) => ({
                      ...currentValues,
                      email: event.target.value,
                    }))
                  }
                  placeholder="Enter email"
                  className="h-12 rounded-xl bg-white/85"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={formValues.password}
                  onChange={(event) =>
                    setFormValues((currentValues) => ({
                      ...currentValues,
                      password: event.target.value,
                    }))
                  }
                  placeholder="Enter password"
                  className="h-12 rounded-xl bg-white/85"
                />
              </div>

              {errorMessage ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
                  {errorMessage}
                </div>
              ) : null}

              <Button type="submit" size="lg" className="h-12 w-full rounded-full text-base">
                <BookLock className="size-4" />
                Login
              </Button>
            </form>

            <div className="rounded-[1.4rem] border border-[#eadbc7] bg-[#faf3e8] px-5 py-4 text-sm text-[#5f4a35]">
              <span>Don&apos;t have an account? </span>
              <Link
                to="/register"
                className="font-semibold text-[#6b5135] underline underline-offset-4"
              >
                Register
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
