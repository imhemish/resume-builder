"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { ProfileForm } from "@/components/profile-form"
import { useAuth } from "@/hooks/use-auth"

export default function ProfilePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Your Profile</h1>
          <p className="text-muted-foreground">
            Complete your profile to generate tailored resumes. This information will be used to create professional
            resumes customized for specific job roles.
          </p>
        </div>

        <ProfileForm />
      </div>
    </div>
  )
}
