"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { DashboardNav } from "@/components/dashboard-nav"
import { Sparkles, FileText, Download, Eye, Code, FileType } from "lucide-react"
import { useAuth } from "@/hooks/use-auth"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import dynamic from "next/dynamic"

// Dynamically import Monaco Editor to avoid SSR issues
const MonacoEditor = dynamic(() => import("@monaco-editor/react"), { ssr: false })

export default function GeneratePage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [hasProfile, setHasProfile] = useState(false)
  const [profileLoading, setProfileLoading] = useState(true)
  const [jobRole, setJobRole] = useState("")
  const [jobDescription, setJobDescription] = useState("")
  const [resumeTitle, setResumeTitle] = useState("")
  const [generating, setGenerating] = useState(false)
  const [generatedResume, setGeneratedResume] = useState("")
  const [error, setError] = useState("")
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview")

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth/login")
    }
  }, [user, loading, router])

  useEffect(() => {
    if (user) {
      checkProfile()
    }
  }, [user])

  const checkProfile = async () => {
    try {
      const response = await fetch("/api/profile")
      const data = await response.json()
      setHasProfile(!!data.profile && !!data.profile.personalInfo?.name)
    } catch (error) {
      console.error("Failed to check profile:", error)
    } finally {
      setProfileLoading(false)
    }
  }

  const generateResume = async () => {
    if (!jobRole.trim() || !jobDescription.trim()) {
      setError("Please provide both job role and job description")
      return
    }

    setGenerating(true)
    setError("")

    try {
      const response = await fetch("/api/generate-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jobRole: jobRole.trim(),
          jobDescription: jobDescription.trim(),
          title: resumeTitle.trim() || `Resume for ${jobRole}`,
        }),
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate resume")
      }

      setGeneratedResume(data.resume.content)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to generate resume")
    } finally {
      setGenerating(false)
    }
  }

  const downloadHTML = () => {
    const blob = new Blob([generatedResume], { type: "text/html" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${resumeTitle || jobRole || "resume"}.html`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const exportToPDF = async () => {
    if (!generatedResume) return

    try {
      // Dynamically import html2pdf only on client side
      const html2pdf = (await import("html2pdf.js")).default

      // Clean the HTML to remove problematic CSS functions
      let cleanedHTML = generatedResume
        .replace(/oklch\([^)]*\)/gi, 'rgb(0, 0, 0)')
        .replace(/lab\([^)]*\)/gi, 'rgb(0, 0, 0)')
        .replace(/lch\([^)]*\)/gi, 'rgb(0, 0, 0)')
        .replace(/color-mix\([^)]*\)/gi, 'rgb(0, 0, 0)')

      const wrapper = document.createElement("div")
      wrapper.innerHTML = cleanedHTML

      console.log(wrapper.innerHTML)
      
      const opt = {
        margin: [10, 10, 10, 10],
        filename: `${resumeTitle || jobRole || "resume"}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: { 
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff"
        },
        jsPDF: { 
          unit: "mm", 
          format: "a4", 
          orientation: "portrait" 
        },
      }

      await html2pdf().set(opt).from(wrapper).save()
    } catch (err) {
      console.error("Failed to export PDF:", err)
      setError("Failed to export PDF. Please try again.")
    }
  }

  if (loading || profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  if (!hasProfile) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardNav />
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <Card className="border-primary">
            <CardHeader className="text-center">
              <CardTitle className="flex items-center justify-center gap-2">
                <FileText className="h-6 w-6 text-primary" />
                Complete Your Profile First
              </CardTitle>
              <CardDescription>
                You need to complete your profile before generating resumes. This ensures we have all the information
                needed to create a tailored resume.
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center">
              <Button onClick={() => router.push("/profile")} size="lg">
                Complete Profile
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardNav />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-2">
            <Sparkles className="h-8 w-8 text-primary" />
            Generate AI Resume
          </h1>
          <p className="text-muted-foreground">
            Provide job details and let our AI create a tailored resume that matches the specific requirements.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <Card>
            <CardHeader>
              <CardTitle>Job Details</CardTitle>
              <CardDescription>Provide the job role and description to generate a tailored resume</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="resumeTitle">Resume Title (Optional)</Label>
                <Input
                  id="resumeTitle"
                  value={resumeTitle}
                  onChange={(e) => setResumeTitle(e.target.value)}
                  placeholder="e.g., Senior Software Engineer Resume"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="jobRole">Job Role/Title</Label>
                <Input
                  id="jobRole"
                  value={jobRole}
                  onChange={(e) => setJobRole(e.target.value)}
                  placeholder="e.g., Senior Software Engineer, Marketing Manager, Data Scientist"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="jobDescription">Job Description</Label>
                <Textarea
                  id="jobDescription"
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the complete job description here. Include requirements, responsibilities, and qualifications..."
                  rows={12}
                  required
                />
              </div>

              <Button onClick={generateResume} disabled={generating} className="w-full" size="lg">
                <Sparkles className="h-4 w-4 mr-2" />
                {generating ? "Generating Resume..." : "Generate AI Resume"}
              </Button>
            </CardContent>
          </Card>

          {/* Generated Resume Preview/Editor */}
          <Card className="flex flex-col">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Generated Resume</CardTitle>
                  <CardDescription>Preview or edit your AI-tailored resume</CardDescription>
                </div>
                {generatedResume && (
                  <div className="flex gap-2">
                    <Button onClick={downloadHTML} variant="outline" size="sm">
                      <FileType className="h-4 w-4 mr-2" />
                      HTML
                    </Button>
                    <Button onClick={exportToPDF} variant="outline" size="sm">
                      <Download className="h-4 w-4 mr-2" />
                      PDF
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              {generating ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <Sparkles className="h-8 w-8 text-primary mx-auto mb-4 animate-pulse" />
                    <p className="text-muted-foreground">AI is crafting your perfect resume...</p>
                  </div>
                </div>
              ) : generatedResume ? (
                <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "preview" | "code")} className="flex-1 flex flex-col">
                  <TabsList className="grid w-full grid-cols-2 mb-4">
                    <TabsTrigger value="preview">
                      <Eye className="h-4 w-4 mr-2" />
                      Preview
                    </TabsTrigger>
                    <TabsTrigger value="code">
                      <Code className="h-4 w-4 mr-2" />
                      Edit HTML
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="preview" className="flex-1 mt-0">
                    <div className="bg-white p-6 rounded-lg border max-h-[600px] overflow-y-auto">
                      <div dangerouslySetInnerHTML={{ __html: generatedResume }} />
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="code" className="flex-1 mt-0">
                    <div className="border rounded-lg overflow-hidden h-[600px]">
                      <MonacoEditor
                        height="100%"
                        defaultLanguage="html"
                        value={generatedResume}
                        onChange={(value) => setGeneratedResume(value || "")}
                        theme="vs-light"
                        options={{
                          minimap: { enabled: false },
                          fontSize: 13,
                          lineNumbers: "on",
                          scrollBeyondLastLine: false,
                          wordWrap: "on",
                          wrappingIndent: "indent",
                        }}
                      />
                    </div>
                  </TabsContent>
                </Tabs>
              ) : (
                <div className="flex items-center justify-center py-12 text-center">
                  <div>
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">
                      Fill in the job details and click "Generate AI Resume" to see your tailored resume here.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Tips Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              Tips for Better Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium mb-2">Job Role</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Be specific with the job title</li>
                  <li>• Include seniority level if mentioned</li>
                  <li>• Use the exact title from the job posting</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium mb-2">Job Description</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Include the complete job description</li>
                  <li>• Don't edit or summarize the content</li>
                  <li>• Include requirements and qualifications</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}