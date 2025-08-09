"use client"

import { useState, type FormEvent, useEffect, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Copy, Printer, History, ScaleIcon as Scales, ThumbsUp, ThumbsDown, X } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { ResultCard } from "@/components/result-card"
import type { LegalGuidanceResponse, FollowUpContext } from "@/lib/types"

const indianStates = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Lakshadweep",
  "Delhi",
  "Puducherry",
]

type FeedbackStatus = { [queryHash: string]: "positive" | "negative" | null }

export default function LegalPathFinder() {
  const [query, setQuery] = useState("")
  const [selectedState, setSelectedState] = useState("Unknown")
  const [selectedLanguage, setSelectedLanguage] = useState("English")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<LegalGuidanceResponse | null>(null)
  const [history, setHistory] = useState<LegalGuidanceResponse[]>([])
  const [followUpContext, setFollowUpContext] = useState<FollowUpContext | null>(null)
  const [feedbackStatus, setFeedbackStatus] = useState<FeedbackStatus>({})
  const { toast } = useToast()

  // Helper to generate a simple hash for a query/result
  const generateHash = useCallback((text: string) => {
    let hash = 0,
      i,
      chr
    if (text.length === 0) return hash.toString()
    for (i = 0; i < text.length; i++) {
      chr = text.charCodeAt(i)
      hash = (hash << 5) - hash + chr
      hash |= 0 // Convert to 32bit integer
    }
    return hash.toString()
  }, [])

  // Load history and feedback from localStorage on mount
  useEffect(() => {
    const storedHistory = localStorage.getItem("legalPathFinderHistory")
    if (storedHistory) {
      try {
        setHistory(JSON.parse(storedHistory))
      } catch (e) {
        console.error("Failed to parse history from localStorage:", e)
        localStorage.removeItem("legalPathFinderHistory") // Clear corrupted history
      }
    }
    const storedFeedback = localStorage.getItem("legalPathFinderFeedback")
    if (storedFeedback) {
      try {
        setFeedbackStatus(JSON.parse(storedFeedback))
      } catch (e) {
        console.error("Failed to parse feedback from localStorage:", e)
        localStorage.removeItem("legalPathFinderFeedback") // Clear corrupted feedback
      }
    }
  }, [generateHash, toast])

  // Save history to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("legalPathFinderHistory", JSON.stringify(history))
  }, [history])

  // Save feedback to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("legalPathFinderFeedback", JSON.stringify(feedbackStatus))
  }, [feedbackStatus])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!query.trim()) {
      toast({
        title: "Input Required",
        description: "Please enter your legal query.",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    setResult(null)

    try {
      const requestBody = {
        query,
        state: selectedState,
        language: selectedLanguage,
        context: followUpContext, // Include follow-up context
      }

      const response = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(
          `HTTP error! status: ${response.status}. Details: ${errorData.error || "Unknown server error."}`,
        )
      }

      const data: LegalGuidanceResponse = await response.json()
      // Store the original query with the result for history and follow-up context
      const resultWithQuery: LegalGuidanceResponse = { ...data, originalQuery: query }
      setResult(resultWithQuery)
      setHistory((prev) => [resultWithQuery, ...prev].slice(0, 10)) // Keep last 10 results
      setFollowUpContext(null) // Clear context after successful query
      setQuery("") // Clear query input after submission
      toast({
        title: "Success",
        description: "Legal guidance generated.",
      })
    } catch (error) {
      console.error("Error fetching legal guidance:", error)
      toast({
        title: "Error",
        description: (error as Error).message || "Failed to get guidance. Please try again later.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    if (result) {
      const textToCopy = `
Original Query: ${result.originalQuery || "N/A"}
Category: ${result.Category}
Rights: ${result.Rights.join(", ")}
Steps: ${result.Steps.map((s, i) => `${i + 1}. ${s}`).join("\n")}
Required Documents: ${result["Required Documents"].join(", ")}
Authority: ${result.Authority.join(", ")}
Timeline: ${result.Timeline}
Disclaimer: ${result.Disclaimer}
${result["Source URLs"] && result["Source URLs"].length > 0 ? `Source URLs: ${result["Source URLs"].join(", ")}` : ""}
${result["Needs State"] ? `Needs State: Yes - ${result["State Variance"]}` : ""}
${result.Notes ? `Notes: ${result.Notes}` : ""}
      `.trim()
      navigator.clipboard.writeText(textToCopy)
      toast({
        title: "Copied!",
        description: "Result copied to clipboard.",
      })
    }
  }

  const handlePrint = () => {
    if (result) {
      const printWindow = window.open("", "_blank")
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Legal Path Finder Result</title>
              <style>
                body { font-family: sans-serif; margin: 20px; }
                h1 { color: #2c3e50; }
                h2 { color: #34495e; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-top: 20px; }
                ul { list-style-type: none; padding: 0; }
                li { margin-bottom: 5px; }
                .disclaimer { font-size: 0.9em; color: #7f8c8d; margin-top: 20px; border-top: 1px dashed #ccc; padding-top: 10px; }
              </style>
            </head>
            <body>
              <h1>Legal Path Finder Guidance</h1>
              <h2>Original Query</h2>
              <p>${result.originalQuery || "N/A"}</p>
              <h2>Category</h2>
              <p>${result.Category}</p>
              <h2>Rights</h2>
              <ul>${result.Rights.map((item) => `<li>${item}</li>`).join("")}</ul>
              <h2>Steps</h2>
              <ol>${result.Steps.map((item) => `<li>${item}</li>`).join("")}</ol>
              <h2>Required Documents</h2>
              <ul>${result["Required Documents"].map((item) => `<li>${item}</li>`).join("")}</ul>
              <h2>Authority</h2>
              <ul>${result.Authority.map((item) => `<li>${item}</li>`).join("")}</ul>
              <h2>Timeline</h2>
              <p>${result.Timeline}</p>
              ${result["Source URLs"] && result["Source URLs"].length > 0 ? `<h2>Source URLs</h2><ul>${result["Source URLs"].map((item) => `<li><a href="${item}" target="_blank">${item}</a></li>`).join("")}</ul>` : ""}
              ${result["Needs State"] ? `<h2>State Specific</h2><p>Yes, this issue has state-specific variations. ${result["State Variance"]}</p>` : ""}
              ${result.Notes ? `<h2>Notes</h2><p>${result.Notes}</p>` : ""}
              <div class="disclaimer">
                ${result.Disclaimer}
              </div>
            </body>
          </html>
        `)
        printWindow.document.close()
        printWindow.print()
      }
    }
  }

  const handleFollowUp = () => {
    if (result) {
      setFollowUpContext({
        previousQuery: result.originalQuery || "",
        previousResponseSummary: `Category: ${result.Category}. Rights: ${result.Rights.slice(0, 2).join(", ")}. Steps: ${result.Steps.slice(0, 2).join(", ")}.`,
      })
      setQuery(`Regarding "${result.originalQuery}", `) // Pre-fill query for follow-up
      setResult(null) // Clear current result to make space for new one
      toast({
        title: "Follow-up Mode",
        description: "Type your follow-up question. Previous context will be sent.",
      })
    }
  }

  const handleFeedback = (type: "positive" | "negative") => {
    if (result && result.originalQuery) {
      const queryHash = generateHash(result.originalQuery)
      setFeedbackStatus((prev) => ({ ...prev, [queryHash]: type }))
      toast({
        title: "Feedback Recorded!",
        description: `Thank you for your ${type} feedback. This has been recorded locally.`,
      })
    } else {
      toast({
        title: "Cannot Record Feedback",
        description: "No valid result to provide feedback for.",
        variant: "destructive",
      })
    }
  }

  const handleClearHistory = () => {
    setHistory([])
    localStorage.removeItem("legalPathFinderHistory")
    toast({
      title: "History Cleared",
      description: "Your local history has been removed.",
    })
  }

  const handleRemoveHistoryItem = (indexToRemove: number) => {
    setHistory((prev) => prev.filter((_, index) => index !== indexToRemove))
    toast({
      title: "Item Removed",
      description: "History item removed.",
    })
  }

  const currentResultHash = result && result.originalQuery ? generateHash(result.originalQuery) : null

  return (
    <main className="flex min-h-screen flex-col items-center p-4 md:p-8 bg-gradient-to-br from-amber-50 to-emerald-50 text-gray-800">
      <Card className="w-full max-w-4xl shadow-xl border-2 border-emerald-300 rounded-xl overflow-hidden">
        <CardHeader className="bg-emerald-700 text-white p-6 flex flex-row items-center justify-between">
          <div className="flex items-center space-x-4">
            <Scales className="w-10 h-10 text-amber-300 drop-shadow-md" />
            <CardTitle className="text-4xl font-extrabold tracking-tight">Legal Path Finder</CardTitle>
          </div>
          <CardDescription className="text-amber-100 text-base font-medium hidden md:block">
            AI-powered legal guidance for India
          </CardDescription>
        </CardHeader>
        <CardContent className="p-6 bg-white">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="query" className="block text-lg font-semibold text-emerald-800 mb-2">
                Your Legal Query:
              </label>
              <Textarea
                id="query"
                placeholder="e.g., How to file a consumer complaint against an online seller?"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                rows={followUpContext ? 6 : 4}
                className="border-emerald-400 focus-visible:ring-emerald-600 focus-visible:ring-2 bg-emerald-50 text-gray-800 placeholder:text-gray-500 rounded-lg shadow-sm p-3"
                aria-describedby={followUpContext ? "follow-up-info" : undefined}
              />
              {followUpContext && (
                <p id="follow-up-info" className="text-sm text-emerald-700 mt-2">
                  <span className="font-semibold">Follow-up on:</span> "{followUpContext.previousQuery}"
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => setFollowUpContext(null)}
                    className="text-red-600 ml-2 p-0 h-auto hover:text-red-700"
                  >
                    (Clear context)
                  </Button>
                </p>
              )}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="state" className="block text-lg font-semibold text-emerald-800 mb-2">
                  Select State (if relevant):
                </label>
                <Select value={selectedState} onValueChange={setSelectedState}>
                  <SelectTrigger
                    id="state"
                    className="w-full border-emerald-400 focus:ring-emerald-600 focus:ring-2 bg-emerald-50 text-gray-800 rounded-lg shadow-sm h-12 px-3"
                  >
                    <SelectValue placeholder="Select a state" />
                  </SelectTrigger>
                  <SelectContent className="max-h-60 overflow-y-auto bg-white border-emerald-300 rounded-lg shadow-lg">
                    <SelectItem value="Unknown" className="text-gray-800 hover:bg-emerald-100">
                      Not sure / Not state-specific
                    </SelectItem>
                    <Separator className="bg-emerald-200 my-1" />
                    {indianStates.map((state) => (
                      <SelectItem key={state} value={state} className="text-gray-800 hover:bg-emerald-100">
                        {state}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label htmlFor="language" className="block text-lg font-semibold text-emerald-800 mb-2">
                  Response Language:
                </label>
                <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                  <SelectTrigger
                    id="language"
                    className="w-full border-emerald-400 focus:ring-emerald-600 focus:ring-2 bg-emerald-50 text-gray-800 rounded-lg shadow-sm h-12 px-3"
                  >
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-emerald-300 rounded-lg shadow-lg">
                    <SelectItem value="English" className="text-gray-800 hover:bg-emerald-100">
                      English
                    </SelectItem>
                    <SelectItem value="Hindi" className="text-gray-800 hover:bg-emerald-100">
                      Hindi
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-lg shadow-md transition-all duration-200 ease-in-out"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center">
                  <svg className="animate-spin h-5 w-5 mr-3 text-white" viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Processing...
                </span>
              ) : (
                "Get Guidance"
              )}
            </Button>
          </form>

          {loading && !result && (
            <div className="mt-10 p-6 border border-emerald-200 rounded-lg bg-emerald-50 animate-pulse shadow-inner">
              <div className="h-7 bg-emerald-200 rounded w-3/4 mb-5"></div>
              <div className="h-5 bg-emerald-200 rounded w-full mb-3"></div>
              <div className="h-5 bg-emerald-200 rounded w-5/6 mb-3"></div>
              <div className="h-5 bg-emerald-200 rounded w-full mb-3"></div>
              <div className="h-5 bg-emerald-200 rounded w-2/3"></div>
            </div>
          )}

          {result && (
            <div className="mt-10">
              <h2 className="text-3xl font-bold text-emerald-800 mb-6 flex items-center">
                <Scales className="w-8 h-8 mr-3 text-amber-500" />
                Your Legal Guidance
              </h2>
              <ResultCard result={result} />
              <div className="flex flex-wrap gap-3 mt-6 justify-end">
                <Button
                  variant="outline"
                  onClick={handleCopy}
                  className="text-emerald-700 border-emerald-400 hover:bg-emerald-100 bg-white font-semibold transition-colors duration-200"
                  aria-label="Copy result to clipboard"
                >
                  <Copy className="w-5 h-5 mr-2" /> Copy
                </Button>
                <Button
                  variant="outline"
                  onClick={handlePrint}
                  className="text-emerald-700 border-emerald-400 hover:bg-emerald-100 bg-white font-semibold transition-colors duration-200"
                  aria-label="Print or save result as PDF"
                >
                  <Printer className="w-5 h-5 mr-2" /> Print / Save PDF
                </Button>
                <Button
                  variant="outline"
                  onClick={handleFollowUp}
                  className="text-emerald-700 border-emerald-400 hover:bg-emerald-100 bg-white font-semibold transition-colors duration-200"
                  aria-label="Ask a follow-up question"
                >
                  Ask a Follow-up
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleFeedback("positive")}
                  disabled={
                    feedbackStatus[currentResultHash || ""] === "positive" ||
                    feedbackStatus[currentResultHash || ""] === "negative"
                  }
                  className="text-emerald-700 border-emerald-400 hover:bg-emerald-100 bg-white font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="This guidance was helpful"
                >
                  <ThumbsUp className="w-5 h-5 mr-2" /> Helpful
                </Button>
                <Button
                  variant="outline"
                  onClick={() => handleFeedback("negative")}
                  disabled={
                    feedbackStatus[currentResultHash || ""] === "positive" ||
                    feedbackStatus[currentResultHash || ""] === "negative"
                  }
                  className="text-emerald-700 border-emerald-400 hover:bg-emerald-100 bg-white font-semibold transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="This guidance was not helpful"
                >
                  <ThumbsDown className="w-5 h-5 mr-2" /> Not Helpful
                </Button>
              </div>
            </div>
          )}

          {history.length > 0 && (
            <div className="mt-10">
              <h2 className="text-3xl font-bold text-emerald-800 mb-6 flex items-center">
                <History className="w-8 h-8 mr-3 text-amber-500" />
                Recent Queries
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearHistory}
                  className="ml-auto text-red-600 hover:bg-red-50 hover:text-red-700 font-semibold"
                  aria-label="Clear all history"
                >
                  Clear All
                </Button>
              </h2>
              <ScrollArea className="h-72 w-full rounded-xl border-2 border-emerald-200 p-4 bg-emerald-50 shadow-inner">
                <div className="space-y-6">
                  {history.map((histResult, index) => (
                    <div key={index} className="pb-4 border-b border-emerald-200 last:border-b-0 relative">
                      <h3 className="font-semibold text-emerald-800 mb-3 text-lg">
                        Query: {histResult.originalQuery || "N/A"}
                      </h3>
                      <ResultCard result={histResult} />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleRemoveHistoryItem(index)}
                        className="absolute top-2 right-2 text-gray-400 hover:text-red-600 transition-colors duration-200"
                        aria-label={`Remove history item for query: ${histResult.originalQuery || "N/A"}`}
                      >
                        <X className="w-5 h-5" />
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </div>
          )}

          <div className="mt-10 text-center text-base text-gray-600 border-t-2 border-emerald-200 pt-6 font-medium">
            <p>
              Legal Path Finder provides general, informational guidance. It is not a substitute for professional legal
              advice. For specific cases, consult a qualified advocate or the relevant authority.
            </p>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
