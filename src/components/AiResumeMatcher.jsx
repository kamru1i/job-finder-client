import { analyzeResumeMatch } from "@/lib/api";
import { CheckCircle2, Lightbulb, Loader2, Sparkles, Target } from "lucide-react";
import { useState } from "react";
import FileUpload from "./ui/file/FileUpload";

const AiResumeMatcher = ({
  jobId,
  jobTitle,
  externalPdf = null,
  hideUploader = false,
  onResult,
}) => {
  const [localPdf, setLocalPdf] = useState(null);
  const [resumeText, setResumeText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const activePdf = externalPdf || localPdf;

  const handleAnalyze = async () => {
    if (!activePdf && !resumeText.trim()) {
      setError("Please upload a PDF resume or paste a brief CV summary first.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      const data = await analyzeResumeMatch({
        jobId,
        resume: activePdf || undefined,
        resumeText: resumeText.trim(),
      });
      setResult(data);
      if (onResult) {
        onResult(data);
      }
    } catch (err) {
      setError(err.message || "Could not analyze resume right now.");
    } finally {
      setLoading(false);
    }
  };

  const scoreColor =
    result?.score >= 75
      ? "text-emerald-600 dark:text-emerald-400"
      : result?.score >= 55
        ? "text-amber-600 dark:text-amber-400"
        : "text-red-600 dark:text-red-400";

  const barColor =
    result?.score >= 75
      ? "bg-emerald-500"
      : result?.score >= 55
        ? "bg-amber-500"
        : "bg-red-500";

  return (
    <div className="rounded-2xl border border-[#4CAF7A]/50 bg-emerald-50/40 dark:bg-emerald-950/20 p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="inline-flex items-center gap-2 font-bold text-lg text-foreground">
          <Sparkles className="h-5 w-5 text-[#4CAF7A]" aria-hidden="true" />
          <span>AI Resume Match Analyzer</span>
        </div>
        {result?.mode && (
          <span className="text-[11px] font-semibold uppercase tracking-wide rounded-full px-2.5 py-0.5 bg-[#4CAF7A]/15 text-[#2f8557] dark:text-[#65e7a1]">
            {result.mode === "ai" ? "Gemini AI" : "Smart Rubric Analyzer"}
          </span>
        )}
      </div>

      <p className="text-sm text-muted-foreground mb-4">
        Check how well your profile fits <b>{jobTitle}</b> and get actionable
        skill-gap tips before submitting.
      </p>

      {!hideUploader && (
        <div className="mb-3">
          <FileUpload
            inputId="ai-match-upload"
            onPdfFileChange={(val) => setLocalPdf(val)}
          />
        </div>
      )}

      <textarea
        rows={3}
        value={resumeText}
        onChange={(e) => setResumeText(e.target.value)}
        placeholder="Optional: paste your key skills, experience summary, or CV text for deeper keyword analysis..."
        className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4CAF7A] mb-3"
      />

      {error && (
        <p className="text-sm text-red-600 dark:text-red-400 mb-3">{error}</p>
      )}

      <button
        type="button"
        onClick={handleAnalyze}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] disabled:opacity-60 text-white text-sm font-semibold px-4 py-2.5 transition-colors"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Analyzing Match...
          </>
        ) : (
          <>
            <Target className="h-4 w-4" />
            Analyze Match Score
          </>
        )}
      </button>

      {result && (
        <div className="mt-5 pt-5 border-t border-border space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Match Score
              </p>
              <p className={`text-4xl font-extrabold ${scoreColor}`}>
                {Math.round(result.score)}%
              </p>
            </div>
            <div className="flex-1 max-w-xs">
              <div className="h-3 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                  style={{ width: `${Math.min(100, Math.max(0, result.score))}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground mt-2">{result.summary}</p>
            </div>
          </div>

          {result.matchedSkills?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-400 mb-2 inline-flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> Matched Skills
              </p>
              <div className="flex flex-wrap gap-1.5">
                {result.matchedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 px-2.5 py-0.5 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {result.missingSkills?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-400 mb-2">
                Skills to Highlight / Missing
              </p>
              <div className="flex flex-wrap gap-1.5">
                {result.missingSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 px-2.5 py-0.5 text-xs font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}

          {result.tips?.length > 0 && (
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-foreground mb-2 inline-flex items-center gap-1">
                <Lightbulb className="h-3.5 w-3.5 text-[#4CAF7A]" /> Improvement Tips
              </p>
              <ul className="space-y-1 text-sm text-muted-foreground list-disc pl-5">
                {result.tips.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AiResumeMatcher;
