import AiResumeMatcher from "@/components/AiResumeMatcher";
import DeadlineBadge from "@/components/DeadlineBadge";
import FileUpload from "@/components/ui/file/FileUpload";
import { useAuth } from "@/context/AuthContext";
import { generateCoverLetter, submitApplication } from "@/lib/api";
import { getDeadlineInfo } from "@/lib/jobUtils";
import { usePageSeo } from "@/lib/seo";
import { Loader2, Sparkles } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useLoaderData } from "react-router-dom";
import Swal from "sweetalert2";

const ApplyNow = () => {
  const job = useLoaderData();
  const { user } = useAuth();
  const [pdfFile, setPdfFile] = useState(null);
  const [resumeError, setResumeError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [generatingCover, setGeneratingCover] = useState(false);
  const [aiMatchScore, setAiMatchScore] = useState(null);
  const [uploadResetKey, setUploadResetKey] = useState(0);

  usePageSeo({
    title: job ? `Apply: ${job.jobTitle}` : "Job Not Found",
  });

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
      yourself: "",
      coverLetter: "",
    },
  });

  const handlePdfFileChange = (selectedFile) => {
    setPdfFile(selectedFile);
    if (selectedFile) {
      setResumeError("");
    }
  };

  if (!job) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center px-6 py-20">
        <div className="max-w-lg w-full text-center rounded-2xl border border-[#4CAF7A] border-b-8 px-8 py-12 shadow-xl bg-card">
          <h1 className="text-3xl font-extrabold mb-3">Job Not Found</h1>
          <p className="text-muted-foreground mb-8">
            This position is no longer available or the link is invalid.
          </p>
          <Link
            to="/allJobs"
            className="inline-flex items-center justify-center rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-semibold px-6 py-3"
          >
            Browse All Jobs
          </Link>
        </div>
      </div>
    );
  }

  const {
    _id,
    jobTitle,
    companyName,
    jobType,
    workMode,
    jobLocation,
    deadline,
    status = "open",
  } = job;

  const deadlineInfo = getDeadlineInfo(deadline);
  const blocked =
    status === "closed" || status === "draft" || deadlineInfo.isExpired;

  const handleGenerateCoverLetter = async () => {
    setGeneratingCover(true);
    try {
      const data = await generateCoverLetter({
        jobId: _id,
        applicantName: getValues("name") || user?.name || "Candidate",
        highlights: getValues("yourself") || "",
      });
      setValue("coverLetter", data.coverLetter, { shouldValidate: true });
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title:
          data.mode === "ai"
            ? "Cover letter generated with Gemini AI!"
            : "Tailored cover letter draft inserted!",
        showConfirmButton: false,
        timer: 2000,
      });
    } catch (err) {
      Swal.fire("Error", err.message || "Could not generate cover letter.", "error");
    } finally {
      setGeneratingCover(false);
    }
  };

  const onSubmit = async (data) => {
    if (!pdfFile) {
      setResumeError("Please upload your resume as a PDF file.");
      Swal.fire(
        "Resume Required",
        "Please upload your resume in PDF format before applying.",
        "warning"
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await submitApplication({
        jobId: _id,
        name: data.name,
        email: data.email,
        phone: data.phone,
        resume: pdfFile,
        jobTitle,
        companyName,
        yourself: data.yourself,
        coverLetter: data.coverLetter || "",
        aiMatchScore,
      });

      if (result?.insertedId || result?.acknowledged) {
        reset({
          name: user?.name || "",
          email: user?.email || "",
          phone: user?.phone || "",
          yourself: "",
          coverLetter: "",
        });
        setPdfFile(null);
        setAiMatchScore(null);
        setResumeError("");
        setUploadResetKey((prev) => prev + 1);
        Swal.fire({
          icon: "success",
          title: "Application Submitted!",
          text:
            result.resumeStorage === "vercel-blob"
              ? "Your PDF resume was securely saved to cloud storage."
              : "Your application has been recorded successfully.",
        });
      }
    } catch (error) {
      Swal.fire(
        "Submission Failed",
        error.message || "Could not submit your application.",
        "error"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputCls =
    "block border border-[#4CAF7A]/70 bg-background text-foreground rounded-lg p-2.5 w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4CAF7A] mt-2";

  return (
    <div className="mb-20">
      <div className="p-10 md:py-14 bg-[#65e7a1] dark:bg-emerald-950/80 flex items-center justify-center mb-12 flex-col">
        <h1 className="text-2xl md:text-4xl font-bold text-center text-gray-900 dark:text-white">
          Apply for {jobTitle}
        </h1>
        <p className="mt-3 text-center text-gray-800 dark:text-emerald-100">
          {companyName} • {jobType} {workMode ? `• ${workMode}` : ""} • {jobLocation}
        </p>
        <div className="mt-3">
          <DeadlineBadge deadline={deadline} status={status} />
        </div>
      </div>

      <div className="max-w-screen-xl mx-auto px-6 md:px-10">
        {blocked ? (
          <div className="max-w-xl mx-auto rounded-2xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/30 p-8 text-center">
            <h2 className="text-2xl font-bold text-red-700 dark:text-red-300 mb-3">
              Applications Closed
            </h2>
            <p className="text-muted-foreground mb-6">
              {status === "closed"
                ? "This listing has been closed by the recruiter."
                : "The deadline for this position has passed."}
            </p>
            <Link
              to="/allJobs"
              className="inline-flex rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-semibold px-6 py-2.5"
            >
              Browse Open Jobs
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="lg:col-span-2 rounded-2xl px-6 sm:px-8 py-9 border border-border border-b-8 border-b-[#4CAF7A] shadow-xl bg-card"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                <div>
                  <label htmlFor="applicant-name" className="text-sm font-bold">
                    Full Name
                  </label>
                  <input
                    id="applicant-name"
                    type="text"
                    className={inputCls}
                    placeholder="E.g. John Smith"
                    {...register("name", { required: "Name is required." })}
                  />
                  {errors.name && (
                    <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="applicant-email" className="text-sm font-bold">
                    Email Address
                  </label>
                  <input
                    id="applicant-email"
                    type="email"
                    className={inputCls}
                    placeholder="example@email.com"
                    {...register("email", {
                      required: "Email address is required.",
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: "Please enter a valid email address.",
                      },
                    })}
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
                  )}
                </div>
              </div>

              <div className="mb-6">
                <label htmlFor="applicant-phone" className="text-sm font-bold">
                  Phone Number
                </label>
                <input
                  id="applicant-phone"
                  type="tel"
                  className={inputCls}
                  placeholder="E.g. +8801800-000000"
                  {...register("phone", { required: "Phone number is required." })}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
                )}
              </div>

              <div className="mb-6">
                <label
                  htmlFor="resume-upload"
                  className="text-sm font-bold block mb-2"
                >
                  Upload Resume (PDF Only, max 2.8 MB)
                </label>
                <FileUpload
                  key={uploadResetKey}
                  inputId="resume-upload"
                  onPdfFileChange={handlePdfFileChange}
                />
                {resumeError && (
                  <p className="mt-1 text-xs text-red-600">{resumeError}</p>
                )}
              </div>

              <div className="mb-6">
                <label htmlFor="yourself" className="text-sm font-bold">
                  About Yourself / Key Highlights
                </label>
                <textarea
                  id="yourself"
                  rows={3}
                  className={inputCls}
                  placeholder="Briefly summarize your experience, skills, and achievements..."
                  {...register("yourself", {
                    required: "Please write a short introduction about yourself.",
                  })}
                />
                {errors.yourself && (
                  <p className="mt-1 text-xs text-red-600">{errors.yourself.message}</p>
                )}
              </div>

              <div className="mb-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="coverLetter" className="text-sm font-bold">
                    Cover Letter (Optional)
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateCoverLetter}
                    disabled={generatingCover}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#4CAF7A]/15 text-[#2f8557] dark:text-[#65e7a1] hover:bg-[#4CAF7A]/25 px-3 py-1.5 text-xs font-bold disabled:opacity-60"
                  >
                    {generatingCover ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5" />
                    )}
                    Generate with AI
                  </button>
                </div>
                <textarea
                  id="coverLetter"
                  rows={5}
                  className={inputCls}
                  placeholder="Write or auto-generate a tailored cover letter..."
                  {...register("coverLetter")}
                />
              </div>

              {aiMatchScore !== null && (
                <p className="mb-5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  AI Match Score attached to this application: {Math.round(aiMatchScore)}%
                </p>
              )}

              <div className="flex items-center justify-end gap-4 pt-2">
                <Link
                  to={`/jobDetails/${_id}`}
                  className="text-sm font-semibold text-muted-foreground hover:text-foreground"
                >
                  Cancel
                </Link>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#4CAF7A] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#54c388] disabled:opacity-60"
                >
                  {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {isSubmitting ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>

            <aside>
              <AiResumeMatcher
                jobId={_id}
                jobTitle={jobTitle}
                externalPdf={pdfFile}
                hideUploader={Boolean(pdfFile)}
                onResult={(res) => setAiMatchScore(res?.score ?? null)}
              />
            </aside>
          </div>
        )}
      </div>
    </div>
  );
};

export default ApplyNow;
