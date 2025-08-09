import { generateText } from "ai"
import { google } from "@ai-sdk/google"
import { systemPrompt, createUserPrompt } from "@/lib/prompt"
import { parseAndNormalizeResponse } from "@/lib/json-utils"
import type { LegalGuidanceResponse, FollowUpContext } from "@/lib/types"

export async function POST(req: Request) {
  try {
    const { query, state, language, context } = (await req.json()) as {
      query: string
      state: string
      language: string
      context?: FollowUpContext | null
    }

    if (!query) {
      return new Response(JSON.stringify({ error: "Query is required" }), { status: 400 })
    }

    if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
      console.error("GOOGLE_GENERATIVE_AI_API_KEY is not set.")
      return new Response(JSON.stringify({ error: "Google Generative AI API key not configured." }), { status: 500 })
    }

    const { text } = await generateText({
      model: google("gemini-1.5-flash"), // Using the free tier model
      system: systemPrompt,
      prompt: createUserPrompt(query, state, language, context || null), // Pass context to prompt creation
      temperature: 0.2, // Keep temperature low for factual responses
      maxTokens: 1500, // Increased maxTokens for potentially longer responses with context
    })

    const guidance: LegalGuidanceResponse = parseAndNormalizeResponse(text)

    let jsonResponse: string
    try {
      jsonResponse = JSON.stringify(guidance)
    } catch (serializeError) {
      console.error("Error serializing guidance object to JSON:", serializeError)
      return new Response(
        JSON.stringify({
          error: "Internal server error: Failed to serialize AI response.",
          details: (serializeError as Error).message,
        }),
        { status: 500 },
      )
    }

    return new Response(jsonResponse, {
      headers: { "Content-Type": "application/json" },
      status: 200,
    })
  } catch (error) {
    console.error("Unhandled error in API route:", error)
    return new Response(
      JSON.stringify({ error: "Internal server error: Unhandled exception.", details: (error as Error).message }),
      { status: 500 },
    )
  }
}
