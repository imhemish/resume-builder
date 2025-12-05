# AI Resume Builder

A professional AI-powered resume builder that creates tailored resumes based on job descriptions using Google's Gemini AI.

## Features

- **Secure Authentication**: JWT-based authentication with bcrypt password hashing
- **Profile Management**: Comprehensive profile system for personal info, education, experience, and skills
- **AI-Powered Resume Generation**: Uses Google Gemini AI to create tailored resumes
- **Resume Management**: View, download, duplicate, and delete resumes
- **Cloud Storage**: MongoDB-based storage for all user data
- **Professional Design**: Clean, modern UI with responsive design
- **ATS-Friendly**: Generated resumes are optimized for Applicant Tracking Systems

## Tech Stack

- **Frontend**: Next.js 14, React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: MongoDB
- **AI**: Google Gemini AI
- **Authentication**: JWT with HTTP-only cookies
- **UI Components**: shadcn/ui

## Getting Started

### Prerequisites

- Node.js 18+ 
- MongoDB database
- Google Gemini API key

### Installation

1. Clone the repository:
\`\`\`bash
git clone <repository-url>
cd ai-resume-builder
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Set up environment variables:
\`\`\`bash
cp .env.example .env.local
\`\`\`

Edit `.env.local` with your configuration:
\`\`\`env
MONGODB_URI=your-mongodb-connection-string
JWT_SECRET=your-super-secret-jwt-key
GEMINI_API_KEY=your-gemini-api-key
NODE_ENV=development
\`\`\`

4. Set up the database:
\`\`\`bash
npm run setup-db
\`\`\`

5. Start the development server:
\`\`\`bash
npm run dev
\`\`\`

Visit `http://localhost:3000` to see the application.

### Environment Variables

- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: Secret key for JWT token signing
- `GEMINI_API_KEY`: Google Gemini AI API key
- `NODE_ENV`: Environment (development/production)

## Usage

1. **Sign Up**: Create an account with email and password
2. **Complete Profile**: Add your personal information, education, work experience, and skills
3. **Generate Resume**: Provide a job role and description to create a tailored resume
4. **Manage Resumes**: View, download, duplicate, or delete your resumes from the dashboard

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Sign in
- `POST /api/auth/logout` - Sign out
- `GET /api/auth/me` - Get current user

### Profile
- `GET /api/profile` - Get user profile
- `POST /api/profile` - Create/update profile

### Resumes
- `GET /api/resumes` - Get user's resumes
- `POST /api/generate-resume` - Generate new resume
- `GET /api/resumes/[id]` - Get specific resume
- `DELETE /api/resumes/[id]` - Delete resume
- `POST /api/resumes/[id]/duplicate` - Duplicate resume

## Database Schema

### Users Collection
\`\`\`javascript
{
  _id: ObjectId,
  email: String,
  password: String (hashed),
  name: String,
  createdAt: Date
}
\`\`\`

### User Profiles Collection
\`\`\`javascript
{
  _id: ObjectId,
  userId: ObjectId,
  personalInfo: {
    name: String,
    email: String,
    phone: String,
    location: String,
    summary: String
  },
  education: Array,
  experience: Array,
  skills: Array,
  updatedAt: Date
}
\`\`\`

### Resumes Collection
\`\`\`javascript
{
  _id: ObjectId,
  userId: ObjectId,
  title: String,
  jobRole: String,
  jobDescription: String,
  content: String,
  createdAt: Date,
  updatedAt: Date
}
\`\`\`

## Security Features

- Password hashing with bcrypt
- JWT tokens with HTTP-only cookies
- Input validation and sanitization
- Protected API routes
- CORS configuration
- Environment variable protection

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
\`\`\`

```tsx file="" isHidden
