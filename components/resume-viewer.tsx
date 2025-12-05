"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Download, Copy, X } from "lucide-react"
import type { Resume } from "@/lib/database"

interface ResumeViewerProps {
  resume: (Resume & { _id: string }) | null
  open: boolean
  onClose: () => void
  onDuplicate: (id: string) => void
}

export function ResumeViewer({ resume, open, onClose, onDuplicate }: ResumeViewerProps) {
  if (!resume) return null

  const handleDownload = () => {
    const blob = new Blob([resume.content], { type: "text/plain" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${resume.title}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div>
              <DialogTitle className="text-xl">{resume.title}</DialogTitle>
              <DialogDescription className="mt-1">
                Created for: <span className="font-medium">{resume.jobRole}</span>
              </DialogDescription>
            </div>
            <Button onClick={onClose} variant="ghost" size="sm">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col gap-4">
          {/* Resume Metadata */}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary">Created {formatDate(resume.createdAt)}</Badge>
            {resume.updatedAt && resume.updatedAt !== resume.createdAt && (
              <Badge variant="outline">Updated {formatDate(resume.updatedAt)}</Badge>
            )}
          </div>

          {/* Resume Content */}
          <Card className="flex-1 overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">Resume Content</CardTitle>
                <div className="flex gap-2">
                  <Button onClick={() => onDuplicate(resume._id)} variant="outline" size="sm">
                    <Copy className="h-4 w-4 mr-2" />
                    Duplicate
                  </Button>
                  <Button onClick={handleDownload} size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Download
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="overflow-auto max-h-96">
              <div className="bg-muted p-4 rounded-lg">
                <pre className="whitespace-pre-wrap text-sm font-mono leading-relaxed">{resume.content}</pre>
              </div>
            </CardContent>
          </Card>

          {/* Job Description Reference */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">Original Job Description</CardTitle>
              <CardDescription>The job description this resume was tailored for</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="bg-muted p-4 rounded-lg max-h-32 overflow-auto">
                <p className="text-sm whitespace-pre-wrap">{resume.jobDescription}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
