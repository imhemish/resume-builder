"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Trash2, Save } from "lucide-react"
import type { UserProfile } from "@/lib/database"

interface ProfileFormProps {
  onSave?: () => void
}

export function ProfileForm({ onSave }: ProfileFormProps) {
  const [profile, setProfile] = useState<Partial<UserProfile>>({
    personalInfo: {
      name: "",
      email: "",
      phone: "",
      location: "",
      summary: "",
    },
    education: [],
    experience: [],
    skills: [],
  })
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState("")

  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/profile")
      const data = await response.json()
      if (data.profile) {
        setProfile(data.profile)
      }
    } catch (error) {
      console.error("Failed to load profile:", error)
    } finally {
      setLoading(false)
    }
  }

  const saveProfile = async () => {
    setSaving(true)
    setMessage("")
    try {
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      })

      if (response.ok) {
        setMessage("Profile saved successfully!")
        onSave?.()
      } else {
        throw new Error("Failed to save profile")
      }
    } catch (error) {
      setMessage("Failed to save profile. Please try again.")
    } finally {
      setSaving(false)
    }
  }

  const addEducation = () => {
    setProfile((prev) => ({
      ...prev,
      education: [
        ...(prev.education || []),
        {
          institution: "",
          degree: "",
          field: "",
          startDate: "",
          endDate: "",
          gpa: "",
        },
      ],
    }))
  }

  const removeEducation = (index: number) => {
    setProfile((prev) => ({
      ...prev,
      education: prev.education?.filter((_, i) => i !== index) || [],
    }))
  }

  const updateEducation = (index: number, field: string, value: string) => {
    setProfile((prev) => ({
      ...prev,
      education: prev.education?.map((edu, i) => (i === index ? { ...edu, [field]: value } : edu)) || [],
    }))
  }

  const addExperience = () => {
    setProfile((prev) => ({
      ...prev,
      experience: [
        ...(prev.experience || []),
        {
          company: "",
          position: "",
          startDate: "",
          endDate: "",
          description: "",
          location: "",
        },
      ],
    }))
  }

  const removeExperience = (index: number) => {
    setProfile((prev) => ({
      ...prev,
      experience: prev.experience?.filter((_, i) => i !== index) || [],
    }))
  }

  const updateExperience = (index: number, field: string, value: string) => {
    setProfile((prev) => ({
      ...prev,
      experience: prev.experience?.map((exp, i) => (i === index ? { ...exp, [field]: value } : exp)) || [],
    }))
  }

  const addSkillCategory = () => {
    setProfile((prev) => ({
      ...prev,
      skills: [
        ...(prev.skills || []),
        {
          category: "",
          items: [],
        },
      ],
    }))
  }

  const removeSkillCategory = (index: number) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills?.filter((_, i) => i !== index) || [],
    }))
  }

  const updateSkillCategory = (index: number, field: string, value: string | string[]) => {
    setProfile((prev) => ({
      ...prev,
      skills: prev.skills?.map((skill, i) => (i === index ? { ...skill, [field]: value } : skill)) || [],
    }))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-muted-foreground">Loading profile...</div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {message && (
        <Alert className={message.includes("successfully") ? "border-green-200 bg-green-50" : ""}>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Basic information that will appear on your resume</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Full Name</Label>
              <Input
                id="name"
                value={profile.personalInfo?.name || ""}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    personalInfo: { ...prev.personalInfo!, name: e.target.value },
                  }))
                }
                placeholder="John Doe"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={profile.personalInfo?.email || ""}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    personalInfo: { ...prev.personalInfo!, email: e.target.value },
                  }))
                }
                placeholder="john@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={profile.personalInfo?.phone || ""}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    personalInfo: { ...prev.personalInfo!, phone: e.target.value },
                  }))
                }
                placeholder="(555) 123-4567"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                value={profile.personalInfo?.location || ""}
                onChange={(e) =>
                  setProfile((prev) => ({
                    ...prev,
                    personalInfo: { ...prev.personalInfo!, location: e.target.value },
                  }))
                }
                placeholder="New York, NY"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="summary">Professional Summary</Label>
            <Textarea
              id="summary"
              value={profile.personalInfo?.summary || ""}
              onChange={(e) =>
                setProfile((prev) => ({
                  ...prev,
                  personalInfo: { ...prev.personalInfo!, summary: e.target.value },
                }))
              }
              placeholder="Brief summary of your professional background and career objectives..."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      {/* Education */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Education</CardTitle>
              <CardDescription>Your educational background</CardDescription>
            </div>
            <Button onClick={addEducation} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Education
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {profile.education?.map((edu, index) => (
            <div key={index} className="border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Education {index + 1}</h4>
                <Button onClick={() => removeEducation(index)} variant="outline" size="sm">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Institution</Label>
                  <Input
                    value={edu.institution}
                    onChange={(e) => updateEducation(index, "institution", e.target.value)}
                    placeholder="University Name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Degree</Label>
                  <Input
                    value={edu.degree}
                    onChange={(e) => updateEducation(index, "degree", e.target.value)}
                    placeholder="Bachelor's, Master's, etc."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Field of Study</Label>
                  <Input
                    value={edu.field}
                    onChange={(e) => updateEducation(index, "field", e.target.value)}
                    placeholder="Computer Science, Business, etc."
                  />
                </div>
                <div className="space-y-2">
                  <Label>GPA (Optional)</Label>
                  <Input
                    value={edu.gpa || ""}
                    onChange={(e) => updateEducation(index, "gpa", e.target.value)}
                    placeholder="3.8"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input
                    type="month"
                    value={edu.startDate}
                    onChange={(e) => updateEducation(index, "startDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input
                    type="month"
                    value={edu.endDate}
                    onChange={(e) => updateEducation(index, "endDate", e.target.value)}
                  />
                </div>
              </div>
            </div>
          )) || (
            <div className="text-center py-8 text-muted-foreground">
              No education entries yet. Click "Add Education" to get started.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Experience */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Work Experience</CardTitle>
              <CardDescription>Your professional work history</CardDescription>
            </div>
            <Button onClick={addExperience} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Experience
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {profile.experience?.map((exp, index) => (
            <div key={index} className="border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Experience {index + 1}</h4>
                <Button onClick={() => removeExperience(index)} variant="outline" size="sm">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Company</Label>
                  <Input
                    value={exp.company}
                    onChange={(e) => updateExperience(index, "company", e.target.value)}
                    placeholder="Company Name"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Position</Label>
                  <Input
                    value={exp.position}
                    onChange={(e) => updateExperience(index, "position", e.target.value)}
                    placeholder="Job Title"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Location</Label>
                  <Input
                    value={exp.location}
                    onChange={(e) => updateExperience(index, "location", e.target.value)}
                    placeholder="City, State"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input
                    type="month"
                    value={exp.startDate}
                    onChange={(e) => updateExperience(index, "startDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <Input
                    type="month"
                    value={exp.endDate}
                    onChange={(e) => updateExperience(index, "endDate", e.target.value)}
                    placeholder="Leave empty if current"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Job Description</Label>
                <Textarea
                  value={exp.description}
                  onChange={(e) => updateExperience(index, "description", e.target.value)}
                  placeholder="Describe your responsibilities, achievements, and key contributions..."
                  rows={4}
                />
              </div>
            </div>
          )) || (
            <div className="text-center py-8 text-muted-foreground">
              No work experience entries yet. Click "Add Experience" to get started.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Skills */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Skills</CardTitle>
              <CardDescription>Organize your skills by category</CardDescription>
            </div>
            <Button onClick={addSkillCategory} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {profile.skills?.map((skillGroup, index) => (
            <div key={index} className="border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Skill Category {index + 1}</h4>
                <Button onClick={() => removeSkillCategory(index)} variant="outline" size="sm">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Category Name</Label>
                  <Input
                    value={skillGroup.category}
                    onChange={(e) => updateSkillCategory(index, "category", e.target.value)}
                    placeholder="e.g., Programming Languages, Design Tools, etc."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Skills (comma-separated)</Label>
                  <Textarea
                    value={skillGroup.items.join(", ")}
                    onChange={(e) =>
                      updateSkillCategory(
                        index,
                        "items",
                        e.target.value
                          .split(",")
                          .map((item) => item.trim())
                          .filter(Boolean),
                      )
                    }
                    placeholder="JavaScript, Python, React, Node.js"
                    rows={3}
                  />
                </div>
              </div>
            </div>
          )) || (
            <div className="text-center py-8 text-muted-foreground">
              No skill categories yet. Click "Add Category" to get started.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={saveProfile} disabled={saving} size="lg">
          <Save className="h-4 w-4 mr-2" />
          {saving ? "Saving..." : "Save Profile"}
        </Button>
      </div>
    </div>
  )
}
