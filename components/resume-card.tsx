"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"
import { FileText, MoreVertical, Download, Copy, Trash2, Eye } from "lucide-react"
import type { Resume } from "@/lib/database"

interface ResumeCardProps {
  resume: Resume & { _id: string }
  onDelete: (id: string) => void
  onDuplicate: (id: string) => void
  onView: (resume: Resume & { _id: string }) => void
}

export function ResumeCard({ resume, onDelete, onDuplicate, onView }: ResumeCardProps) {
  const [loading, setLoading] = useState(false)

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

  const handleDuplicate = async () => {
    setLoading(true)
    try {
      await onDuplicate(resume._id)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <CardTitle className="text-lg line-clamp-1">{resume.title}</CardTitle>
              <CardDescription className="line-clamp-1">{resume.jobRole}</CardDescription>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onView(resume)}>
                <Eye className="h-4 w-4 mr-2" />
                View
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDownload}>
                <Download className="h-4 w-4 mr-2" />
                Download
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleDuplicate} disabled={loading}>
                <Copy className="h-4 w-4 mr-2" />
                {loading ? "Duplicating..." : "Duplicate"}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onDelete(resume._id)} className="text-destructive">
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              {formatDate(resume.createdAt)}
            </Badge>
            {resume.updatedAt && resume.updatedAt !== resume.createdAt && (
              <Badge variant="outline" className="text-xs">
                Updated {formatDate(resume.updatedAt)}
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground line-clamp-2">{resume.jobDescription}</p>
          <div className="flex gap-2 pt-2">
            <Button onClick={() => onView(resume)} variant="outline" size="sm" className="flex-1">
              <Eye className="h-4 w-4 mr-2" />
              View
            </Button>
            <Button onClick={handleDownload} size="sm" className="flex-1">
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
