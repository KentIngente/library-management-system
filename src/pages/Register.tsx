import { LibraryBig, UserRoundPlus } from "lucide-react"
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

const registrationDelayMs = 350

export function Register() {
  const { currentUser } = useBooks()
  const { isLoading, register } = useAuth()
  const navigate = useNavigate()
  const [formValues, setFormValues] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    studentId: "",
    department: "",
  })
  const [errorMessage, setErrorMessage] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  if (!isLoading && currentUser) {
    return <Navigate to={currentUser.role === "admin" ? "/admin" : "/dashboard"} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!formValues.fullName.trim() || !formValues.email.trim() || !formValues.password.trim()) {
      setErrorMessage("Please complete all required fields.")
      return
    }

    if (formValues.password.trim().length < 6) {
      setErrorMessage("Password must be at least 6 characters long.")
      return
    }

    if (formValues.password !== formValues.confirmPassword) {
      setErrorMessage("Password and confirm password must match.")
      return
    }

    setErrorMessage("")
    setIsSubmitting(true)

    await new Promise((resolve) => window.setTimeout(resolve, registrationDelayMs))

    const result = register({
      fullName: formValues.fullName,
      email: formValues.email,
      password: formValues.password,
      studentId: formValues.studentId,
      department: formValues.department,
    })

    setIsSubmitting(false)

    if (!result.ok) {
      setErrorMessage(result.message)
      toast.error(result.message)
      return
    }

    toast.success(result.message)
    navigate("/login", { replace: true })
  }

  return (
    <div className="min-h-svh bg-[radial-gradient(circle_at_top_left,rgba(206,184,138,0.30),transparent_24%),linear-gradient(180deg,#f7f2e8_0%,#ece2d2_100%)] px-4 py-10">
      <div className="mx-auto grid max-w-6xl items-center gap-8 lg:min-h-[calc(100svh-5rem)] lg:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-8">
          <Badge className="rounded-full bg-white/80 px-3 py-1 text-[#6c5438] shadow-sm">
            New Student Registration
          </Badge>

          <div className="space-y-6">
            <div className="inline-flex size-16 items-center justify-center rounded-[1.6rem] bg-[#1f2534] text-[#f7eddc] shadow-[0_20px_55px_rgba(18,24,37,0.24)]">
              <LibraryBig className="size-8" />
            </div>

            <div className="space-y-4">
              <h1 className="max-w-2xl text-5xl leading-[0.95] md:text-7xl">
                Create your Library Hub account
              </h1>
              <p className="max-w-2xl text-base text-[#6f5b46] md:text-xl">
                Register a student account with localStorage only, then sign in to browse books,
                track borrowing, and manage your library dashboard.
              </p>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {[
              {
                title: "Student role",
                description: "Every new account is created as a student with protected student access.",
              },
              {
                title: "Free Plan default",
                description: "New registrations start on the Free Plan with a borrow limit of 2 books.",
              },
              {
                title: "Local only",
                description: "Everything stays on this device without any backend, Firebase, or database.",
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
              Student Registration
            </Badge>
            <div className="space-y-3">
              <CardTitle className="text-4xl">Create account</CardTitle>
              <p className="text-sm text-muted-foreground md:text-base">
                Complete the required fields below. Your account will be saved locally and ready
                to use right away.
              </p>
            </div>
          </CardHeader>

          <CardContent className="space-y-6 p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="full-name">Full Name</Label>
                <Input
                  id="full-name"
                  value={formValues.fullName}
                  onChange={(event) =>
                    setFormValues((currentValues) => ({
                      ...currentValues,
                      fullName: event.target.value,
                    }))
                  }
                  placeholder="Enter your full name"
                  className="h-12 rounded-xl bg-white/85"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-email">Email</Label>
                <Input
                  id="register-email"
                  type="email"
                  value={formValues.email}
                  onChange={(event) =>
                    setFormValues((currentValues) => ({
                      ...currentValues,
                      email: event.target.value,
                    }))
                  }
                  placeholder="Enter your email"
                  className="h-12 rounded-xl bg-white/85"
                  disabled={isSubmitting}
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="register-password">Password</Label>
                  <Input
                    id="register-password"
                    type="password"
                    value={formValues.password}
                    onChange={(event) =>
                      setFormValues((currentValues) => ({
                        ...currentValues,
                        password: event.target.value,
                      }))
                    }
                    placeholder="At least 6 characters"
                    className="h-12 rounded-xl bg-white/85"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={formValues.confirmPassword}
                    onChange={(event) =>
                      setFormValues((currentValues) => ({
                        ...currentValues,
                        confirmPassword: event.target.value,
                      }))
                    }
                    placeholder="Repeat your password"
                    className="h-12 rounded-xl bg-white/85"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="student-id">Student ID (optional)</Label>
                  <Input
                    id="student-id"
                    value={formValues.studentId}
                    onChange={(event) =>
                      setFormValues((currentValues) => ({
                        ...currentValues,
                        studentId: event.target.value,
                      }))
                    }
                    placeholder="Enter your student ID"
                    className="h-12 rounded-xl bg-white/85"
                    disabled={isSubmitting}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="department">Course / Department (optional)</Label>
                  <Input
                    id="department"
                    value={formValues.department}
                    onChange={(event) =>
                      setFormValues((currentValues) => ({
                        ...currentValues,
                        department: event.target.value,
                      }))
                    }
                    placeholder="e.g. BS Information Systems"
                    className="h-12 rounded-xl bg-white/85"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              {errorMessage ? (
                <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
                  {errorMessage}
                </div>
              ) : null}

              <Button
                type="submit"
                size="lg"
                className="h-12 w-full rounded-full text-base"
                disabled={isSubmitting}
              >
                <UserRoundPlus className="size-4" />
                {isSubmitting ? "Creating Account..." : "Register"}
              </Button>
            </form>

            <div className="rounded-[1.4rem] border border-[#eadbc7] bg-[#faf3e8] px-5 py-4 text-sm text-[#5f4a35]">
              <span>Already have an account? </span>
              <Link
                to="/login"
                className="font-semibold text-[#6b5135] underline underline-offset-4"
              >
                Sign in
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
