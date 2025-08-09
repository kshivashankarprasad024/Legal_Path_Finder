import type { LegalGuidanceResponse } from "./types"

export function parseAndNormalizeResponse(rawText: string): LegalGuidanceResponse {
  console.log("Received rawText for parsing (trimmed):", rawText.trim()) // Debugging line

  let parsedJson: any
  const trimmedRawText = rawText.trim() // Trim the raw text once at the beginning

  // FIRST ATTEMPT: Try to extract JSON from a markdown code block
  // Regex: ``` (start of block) (?:json)? (optional 'json' language specifier) \s* (any whitespace) ([\s\S]*?) (non-greedy capture of content) \s* (any whitespace) ``` (end of block)
  const jsonMatch = trimmedRawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/)

  console.log("jsonMatch result:", jsonMatch) // Debugging line

  if (jsonMatch && jsonMatch[1]) {
    try {
      // Trim the extracted content to remove any leading/trailing whitespace that could interfere with JSON.parse
      const jsonString = jsonMatch[1].trim()
      console.log("Extracted JSON string from markdown block:", jsonString) // Debugging line
      parsedJson = JSON.parse(jsonString)
      console.log("Successfully parsed JSON from markdown block.") // Debugging line
    } catch (e2) {
      console.error("Failed to parse JSON from markdown block (second attempt):", e2) // Debugging line
      throw new Error("Invalid JSON format within the markdown block from AI model. Details: " + (e2 as Error).message)
    }
  } else {
    // SECOND ATTEMPT: If no markdown block found, try to parse the raw text directly
    console.log("No markdown block found. Attempting direct JSON parse.") // Debugging line
    try {
      parsedJson = JSON.parse(trimmedRawText)
      console.log("Successfully parsed rawText directly as JSON.") // Debugging line
    } catch (e) {
      console.error("Failed to parse raw text as JSON directly (initial attempt):", e) // Debugging line
      throw new Error("AI model response format is not as expected. Expected pure JSON or a JSON markdown block.")
    }
  }

  // Normalize keys to match the expected interface, handling potential casing differences
  const normalized: LegalGuidanceResponse = {
    Category: parsedJson.Category || parsedJson.category || "General Legal Guidance",
    Rights: Array.isArray(parsedJson.Rights)
      ? parsedJson.Rights
      : Array.isArray(parsedJson.rights)
        ? parsedJson.rights
        : [],
    Steps: Array.isArray(parsedJson.Steps) ? parsedJson.Steps : Array.isArray(parsedJson.steps) ? parsedJson.steps : [],
    "Required Documents": Array.isArray(parsedJson["Required Documents"])
      ? parsedJson["Required Documents"]
      : Array.isArray(parsedJson.requiredDocuments)
        ? parsedJson.requiredDocuments
        : [],
    Authority: Array.isArray(parsedJson.Authority)
      ? parsedJson.Authority
      : Array.isArray(parsedJson.authority)
        ? parsedJson.authority
        : [],
    Timeline: parsedJson.Timeline || parsedJson.timeline || "Varies by case",
    Disclaimer:
      parsedJson.Disclaimer || parsedJson.disclaimer || "This is informational guidance only, not legal advice.",
  }

  // Handle optional fields
  if (parsedJson["Source URLs"] || parsedJson.sourceURLs) {
    normalized["Source URLs"] = Array.isArray(parsedJson["Source URLs"])
      ? parsedJson["Source URLs"]
      : Array.isArray(parsedJson.sourceURLs)
        ? parsedJson.sourceURLs
        : []
  }
  if (typeof parsedJson["Needs State"] === "boolean") {
    normalized["Needs State"] = parsedJson["Needs State"]
  } else if (typeof parsedJson.needsState === "boolean") {
    normalized["Needs State"] = parsedJson.needsState
  }
  if (parsedJson["State Variance"] || parsedJson.stateVariance) {
    normalized["State Variance"] = parsedJson["State Variance"] || parsedJson.stateVariance
  }
  if (parsedJson.Notes || parsedJson.notes) {
    normalized.Notes = parsedJson.Notes || parsedJson.notes
  }

  return normalized
}
