import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { LegalGuidanceResponse } from "@/lib/types"

interface ResultCardProps {
  result: LegalGuidanceResponse
}

export function ResultCard({ result }: ResultCardProps) {
  return (
    <Card className="border-emerald-400 bg-white shadow-lg rounded-lg overflow-hidden">
      <CardHeader className="pb-3 px-6 pt-6">
        <CardTitle className="text-2xl font-bold text-emerald-800">{result.Category}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6 p-6 text-gray-700">
        <div className="border-l-4 border-amber-500 pl-4 py-1">
          <h3 className="font-bold text-emerald-700 text-lg mb-2">Rights:</h3>
          <ul className="list-disc list-inside space-y-1 text-base">
            {result.Rights.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="border-l-4 border-amber-500 pl-4 py-1">
          <h3 className="font-bold text-emerald-700 text-lg mb-2">Steps:</h3>
          <ol className="list-decimal list-inside space-y-1 text-base">
            {result.Steps.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ol>
        </div>
        <div className="border-l-4 border-amber-500 pl-4 py-1">
          <h3 className="font-bold text-emerald-700 text-lg mb-2">Required Documents:</h3>
          <ul className="list-disc list-inside space-y-1 text-base">
            {result["Required Documents"].map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="border-l-4 border-amber-500 pl-4 py-1">
          <h3 className="font-bold text-emerald-700 text-lg mb-2">Authority:</h3>
          <ul className="list-disc list-inside space-y-1 text-base">
            {result.Authority.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="border-l-4 border-amber-500 pl-4 py-1">
          <h3 className="font-bold text-emerald-700 text-lg mb-2">Timeline:</h3>
          <p className="text-base">{result.Timeline}</p>
        </div>
        {result["Source URLs"] && result["Source URLs"].length > 0 && (
          <div className="border-l-4 border-amber-500 pl-4 py-1">
            <h3 className="font-bold text-emerald-700 text-lg mb-2">Source URLs:</h3>
            <ul className="list-disc list-inside space-y-1 text-base">
              {result["Source URLs"].map((url, index) => (
                <li key={index}>
                  <a href={url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                    {url}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
        {result["Needs State"] && (
          <div className="border-l-4 border-amber-500 pl-4 py-1">
            <h3 className="font-bold text-emerald-700 text-lg mb-2">State Specific:</h3>
            <p className="text-amber-700 font-medium text-base">
              Yes, this issue has state-specific variations. Please select your state for more precise guidance.
            </p>
            <p className="text-base">{result["State Variance"]}</p>
          </div>
        )}
        {result.Notes && (
          <div className="border-l-4 border-amber-500 pl-4 py-1">
            <h3 className="font-bold text-emerald-700 text-lg mb-2">Notes:</h3>
            <p className="text-base">{result.Notes}</p>
          </div>
        )}
        <div className="text-sm text-gray-500 italic mt-4 border-t border-emerald-200 pt-3">
          <h3 className="font-semibold text-emerald-700 text-base">Disclaimer:</h3>
          <p>{result.Disclaimer}</p>
        </div>
      </CardContent>
    </Card>
  )
}
