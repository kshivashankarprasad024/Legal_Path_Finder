export interface LegalGuidanceResponse {
  Category: string
  Rights: string[]
  Steps: string[]
  "Required Documents": string[]
  Authority: string[]
  Timeline: string
  Disclaimer: string
  "Source URLs"?: string[]
  "Needs State"?: boolean
  "State Variance"?: string
  Notes?: string
  originalQuery?: string // Added to store the original query for history/follow-up
}

export interface FollowUpContext {
  previousQuery: string
  previousResponseSummary: string // A brief summary of the previous AI response
}
