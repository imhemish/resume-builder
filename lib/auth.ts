import bcrypt from "bcryptjs"
import jwt from "jsonwebtoken"
import { Database } from "./database"
import { ObjectId } from "mongodb"

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export interface AuthUser {
  id: string
  email: string
  name: string
}

export class AuthService {
  static async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12)
  }

  static async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword)
  }

  static generateToken(user: AuthUser): string {
    return jwt.sign(user, JWT_SECRET, { expiresIn: "7d" })
  }

  static verifyToken(token: string): AuthUser | null {
    try {
      return jwt.verify(token, JWT_SECRET) as AuthUser
    } catch {
      return null
    }
  }

  static async signup(email: string, password: string, name: string): Promise<{ user: AuthUser; token: string }> {
    const users = await Database.getUsers()

    // Check if user already exists
    const existingUser = await users.findOne({ email })
    if (existingUser) {
      throw new Error("User already exists with this email")
    }

    // Hash password and create user
    const hashedPassword = await this.hashPassword(password)
    const result = await users.insertOne({
      email,
      password: hashedPassword,
      name,
      createdAt: new Date(),
    })

    const user: AuthUser = {
      id: result.insertedId.toString(),
      email,
      name,
    }

    const token = this.generateToken(user)
    return { user, token }
  }

  static async login(email: string, password: string): Promise<{ user: AuthUser; token: string }> {
    const users = await Database.getUsers()

    // Find user
    const user = await users.findOne({ email })
    if (!user) {
      throw new Error("Invalid email or password")
    }

    // Verify password
    const isValidPassword = await this.verifyPassword(password, user.password)
    if (!isValidPassword) {
      throw new Error("Invalid email or password")
    }

    const authUser: AuthUser = {
      id: user._id!.toString(),
      email: user.email,
      name: user.name,
    }

    const token = this.generateToken(authUser)
    return { user: authUser, token }
  }

  static async getUserFromToken(token: string): Promise<AuthUser | null> {
    const decoded = this.verifyToken(token)
    if (!decoded) return null

    const users = await Database.getUsers()
    const user = await users.findOne({ _id: new ObjectId(decoded.id) })

    if (!user) return null

    return {
      id: user._id!.toString(),
      email: user.email,
      name: user.name,
    }
  }
}
