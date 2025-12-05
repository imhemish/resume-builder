import { MongoClient } from "mongodb"

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable")
}

async function setupDatabase() {
  const client = new MongoClient(MONGODB_URI)

  try {
    await client.connect()
    console.log("Connected to MongoDB")

    const db = client.db("resume_builder")

    // Create collections with validation
    await db.createCollection("users", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["email", "password", "name", "createdAt"],
          properties: {
            email: { bsonType: "string" },
            password: { bsonType: "string" },
            name: { bsonType: "string" },
            createdAt: { bsonType: "date" },
          },
        },
      },
    })

    await db.createCollection("user_profiles", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["userId", "personalInfo", "education", "experience", "skills", "updatedAt"],
          properties: {
            userId: { bsonType: "objectId" },
            personalInfo: { bsonType: "object" },
            education: { bsonType: "array" },
            experience: { bsonType: "array" },
            skills: { bsonType: "array" },
            updatedAt: { bsonType: "date" },
          },
        },
      },
    })

    await db.createCollection("resumes", {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["userId", "title", "jobRole", "jobDescription", "content", "createdAt", "updatedAt"],
          properties: {
            userId: { bsonType: "objectId" },
            title: { bsonType: "string" },
            jobRole: { bsonType: "string" },
            jobDescription: { bsonType: "string" },
            content: { bsonType: "string" },
            createdAt: { bsonType: "date" },
            updatedAt: { bsonType: "date" },
          },
        },
      },
    })

    // Create indexes
    await db.collection("users").createIndex({ email: 1 }, { unique: true })
    await db.collection("user_profiles").createIndex({ userId: 1 }, { unique: true })
    await db.collection("resumes").createIndex({ userId: 1 })

    console.log("Database setup completed successfully!")
  } catch (error) {
    console.error("Database setup failed:", error)
  } finally {
    await client.close()
  }
}

setupDatabase()
