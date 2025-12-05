import type { UserProfile } from "./database"

export function createResumePrompt(profile: UserProfile, jobRole: string, jobDescription: string): string {
  return `You are a professional resume writer with expertise in creating ATS-friendly, tailored resumes. Based on the following information:

USER PROFILE:
Personal Information:
- Name: ${profile.personalInfo.name}
- Email: ${profile.personalInfo.email}
- Phone: ${profile.personalInfo.phone}
- Location: ${profile.personalInfo.location}
- Professional Summary: ${profile.personalInfo.summary}

Education:
${profile.education
  .map(
    (edu) =>
      `- ${edu.degree} in ${edu.field} from ${edu.institution} (${edu.startDate} - ${edu.endDate})${
        edu.gpa ? ` - GPA: ${edu.gpa}` : ""
      }`,
  )
  .join("\n")}

Work Experience:
${profile.experience
  .map(
    (exp) =>
      `- ${exp.position} at ${exp.company}, ${exp.location} (${exp.startDate} - ${exp.endDate || "Present"})
  ${exp.description}`,
  )
  .join("\n\n")}

Skills:
${profile.skills.map((skill) => `${skill.category}: ${skill.items.join(", ")}`).join("\n")}

TARGET JOB:
Role: ${jobRole}
Job Description: ${jobDescription}

**Requirements:**
  1. Generate a complete HTML resume with classic HTML properties, inline CSS styling when required
  2. Use tables without visible border with cellpadding, cellspacing, and other properties when required.
  3. Tailor the resume content to match the job requirements and description
  4. Highlight relevant skills, experiences, and achievements that align with the job
  5. Use a clean design that is ATS-friendly
  6. Include proper sections: Header, Summary/Objective, Education, Skills, Experience, Projects, etc.
  7. For each project, education, or experience, do mention the time in right alignment
  8. Ensure the resume's word length fits in one page with nominal 10 pt font.
  9. Focus on quantifiable achievements and relevant keywords from the job description
  
  Please return only the HTML code, no additional text or explanations.
`
}

export function validateAIResponse(response: string): boolean {
  return true;
}

export function formatResumeContent(content: string): string {
  // Clean up and format the AI-generated content
  return content
    .trim()
    .replace(/\n{3,}/g, "\n\n") // Replace multiple newlines with double newlines
    .replace(/^\s+/gm, "") // Remove leading whitespace from lines
}
