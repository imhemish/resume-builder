import clientPromise from "./mongodb"
import type { ObjectId } from "mongodb"

export interface User {
  _id?: ObjectId
  email: string
  password: string
  name: string
  createdAt: Date
}

export interface UserProfile {
  _id?: ObjectId
  userId: ObjectId
  personalInfo: {
    name: string
    email: string
    phone: string
    location: string
    summary: string
  }
  education: Array<{
    institution: string
    degree: string
    field: string
    startDate: string
    endDate: string
    gpa?: string
  }>
  experience: Array<{
    company: string
    position: string
    startDate: string
    endDate: string
    description: string
    location: string
  }>
  skills: Array<{
    category: string
    items: string[]
  }>
  updatedAt: Date
}

export interface Resume {
  _id?: ObjectId
  userId: ObjectId
  title: string
  jobRole: string
  jobDescription: string
  content: string
  createdAt: Date
  updatedAt: Date
}

export class Database {
  static async getUsers() {
    const client = await clientPromise
    const db = client.db("resume_builder")
    return db.collection<User>("users")
  }

  static async getUserProfiles() {
    const client = await clientPromise
    const db = client.db("resume_builder")
    return db.collection<UserProfile>("user_profiles")
  }

  static async getResumes() {
    const client = await clientPromise
    const db = client.db("resume_builder")
    return db.collection<Resume>("resumes")
  }
}
