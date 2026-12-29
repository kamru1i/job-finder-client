import {
  createJob,
  fetchJobById,
  generateJobDescription,
  updateJob,
} from "@/lib/api";
import { JOB_CATEGORIES, JOB_TYPES, WORK_MODES } from "@/lib/jobUtils";
import { usePageSeo } from "@/lib/seo";
import { Loader2, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import Swal from "sweetalert2";

const UploadNewJob = () => {
  const [searchParams] = useSearchParams();
  const editId = searchParams.get("edit");
  const isEditMode = Boolean(editId);
  const navigate = useNavigate();

  usePageSeo({
    title: isEditMode ? "Edit Job Posting" : "Post a New Job",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingJob, setLoadingJob] = useState(isEditMode);
  const [generating, setGenerating] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: {
      featuredJob: false,
      workMode: "On-site",
      status: "open",
    },
  });

  useEffect(() => {
    if (!editId) return;
    let active = true;
    fetchJobById(editId)
      .then((job) => {
        if (!active) return;
        if (!job) {
          Swal.fire("Not Found", "Could not find the job to edit.", "error");
          navigate("/admin");
          return;
        }
        reset({
          jobTitle: job.jobTitle || "",
          companyName: job.companyName || "",
          jobCategory: job.jobCategory || "",
          jobType: job.jobType || "Full Time",
          workMode: job.workMode || "On-site",
          jobLocation: job.jobLocation || "",
          salary: job.salary || "",
          deadline: job.deadline ? String(job.deadline).slice(0, 10) : "",
          jobDescription: job.jobDescription || "",
          responsibilities: job.responsibilities || "",
          requirements: job.requirements || "",
          featuredJob: Boolean(job.featuredJob),
          status: job.status || "open",
        });
        setLoadingJob(false);
      })
      .catch((err) => {
        if (!active) return;
        Swal.fire("Error", err.message, "error");
        setLoadingJob(false);
      });
    return () => {
      active = false;
    };
  }, [editId, reset, navigate]);

  const handleGenerateAi = async () => {
    const jobTitle = getValues("jobTitle");
    if (!jobTitle?.trim()) {
      Swal.fire("Enter Job Title", "Please type a Job Title first so AI can draft the circular.", "info");
      return;
    }

    setGenerating(true);
    try {
      const data = await generateJobDescription({
        jobTitle: jobTitle.trim(),
        companyName: getValues("companyName") || "Our Company",
        jobCategory: getValues("jobCategory") || "Software Development",
        jobType: getValues("jobType") || "Full Time",
        jobLocation: getValues("jobLocation") || "Remote",
        workMode: getValues("workMode") || "Remote",
      });
      setValue("jobDescription", data.jobDescription, { shouldValidate: true });
      setValue("responsibilities", data.responsibilities, { shouldValidate: true });
      setValue("requirements", data.requirements, { shouldValidate: true });
      if (!getValues("salary")) {
        setValue("salary", data.suggestedSalary, { shouldValidate: true });
      }
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "success",
        title:
          data.mode === "ai"
            ? "Job circular drafted by Gemini AI!"
            : "Structured job draft generated!",
        showConfirmButton: false,
        timer: 2000,
      });
    } catch (err) {
      Swal.fire("Error", err.message || "Could not generate job description.", "error");
    } finally {
      setGenerating(false);
    }
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      if (isEditMode) {
        await updateJob(editId, data);
        Swal.fire("Updated!", "Job listing has been updated.", "success");
        navigate("/admin");
      } else {
        const res = await createJob(data);
        if (res?.insertedId || res?.acknowledged) {
          reset({ featuredJob: false, workMode: "On-site", status: "open" });
          Swal.fire("Published!", "Your new job circular is saved.", "success");
          navigate("/admin");
        }
      }
    } catch (error) {
      Swal.fire(
        isEditMode ? "Update Failed" : "Upload Failed",
        error.message || "Could not save the job right now.",
        "error"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loadingJob) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#4CAF7A]" />
      </div>
    );
  }

  const inputCls =
    "block border border-[#4CAF7A]/70 bg-background text-foreground rounded-lg p-2.5 w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#4CAF7A] mt-2";

  return (
    <div className="mb-20">
      <div className="p-10 md:py-14 bg-[#65e7a1] dark:bg-emerald-950/80 flex items-center justify-center mb-12 flex-col">
        <h1 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white">
          {isEditMode ? "Edit Job Posting" : "Post a New Job"}
        </h1>
        <p className="mt-3 text-center text-gray-800 dark:text-emerald-100 max-w-lg">
          Fill in the role details or let AI generate a polished job description
          in seconds.
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="max-w-screen-md mx-auto w-11/12 rounded-2xl px-6 sm:px-8 py-10 border border-border border-b-8 border-b-[#4CAF7A] shadow-xl bg-card"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 mb-6 border-b border-border">
          <p className="text-sm text-muted-foreground">
            Recruiter Editor • Use AI drafting after entering a job title
          </p>
          <button
            type="button"
            onClick={handleGenerateAi}
            disabled={generating}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4CAF7A]/15 text-[#2f8557] dark:text-[#65e7a1] hover:bg-[#4CAF7A]/25 px-3.5 py-2 text-xs font-bold disabled:opacity-60"
          >
            {generating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            Generate with AI
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
          <div>
            <label htmlFor="jobTitle" className="text-sm font-bold">
              Job Title
            </label>
            <input
              id="jobTitle"
              type="text"
              className={inputCls}
              placeholder="E.g. Frontend Developer"
              {...register("jobTitle", { required: "Job title is required." })}
            />
            {errors.jobTitle && (
              <p className="mt-1 text-xs text-red-600">{errors.jobTitle.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="deadline" className="text-sm font-bold">
              Application Deadline
            </label>
            <input
              id="deadline"
              type="date"
              className={inputCls}
              {...register("deadline", { required: "Deadline is required." })}
            />
            {errors.deadline && (
              <p className="mt-1 text-xs text-red-600">{errors.deadline.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
          <div>
            <label htmlFor="companyName" className="text-sm font-bold">
              Company Name
            </label>
            <input
              id="companyName"
              type="text"
              className={inputCls}
              placeholder="E.g. Tech Innovators Inc."
              {...register("companyName", { required: "Company name is required." })}
            />
            {errors.companyName && (
              <p className="mt-1 text-xs text-red-600">{errors.companyName.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="jobCategory" className="text-sm font-bold">
              Category
            </label>
            <select
              id="jobCategory"
              className={inputCls}
              {...register("jobCategory", { required: "Please select a category." })}
            >
              <option value="">Select a category</option>
              {JOB_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            {errors.jobCategory && (
              <p className="mt-1 text-xs text-red-600">{errors.jobCategory.message}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-6">
          <div>
            <label htmlFor="jobType" className="text-sm font-bold">
              Job Type
            </label>
            <select
              id="jobType"
              className={inputCls}
              {...register("jobType", { required: "Please select a job type." })}
            >
              <option value="">Select type</option>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.jobType && (
              <p className="mt-1 text-xs text-red-600">{errors.jobType.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="workMode" className="text-sm font-bold">
              Work Mode
            </label>
            <select id="workMode" className={inputCls} {...register("workMode")}>
              {WORK_MODES.map((mode) => (
                <option key={mode} value={mode}>
                  {mode}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="status" className="text-sm font-bold">
              Listing Status
            </label>
            <select id="status" className={inputCls} {...register("status")}>
              <option value="open">Open (Published)</option>
              <option value="draft">Draft (Hidden)</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
          <div>
            <label htmlFor="jobLocation" className="text-sm font-bold">
              Job Location
            </label>
            <input
              type="text"
              id="jobLocation"
              className={inputCls}
              placeholder="E.g. New York, NY or Remote"
              {...register("jobLocation", { required: "Location is required." })}
            />
            {errors.jobLocation && (
              <p className="mt-1 text-xs text-red-600">{errors.jobLocation.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="salary" className="text-sm font-bold">
              Salary
            </label>
            <input
              type="text"
              id="salary"
              className={inputCls}
              placeholder="E.g. $80,000 - $110,000 annually"
              {...register("salary", { required: "Salary is required." })}
            />
            {errors.salary && (
              <p className="mt-1 text-xs text-red-600">{errors.salary.message}</p>
            )}
          </div>
        </div>

        <div className="mb-6">
          <label htmlFor="jobDescription" className="text-sm font-bold">
            Job Description
          </label>
          <textarea
            id="jobDescription"
            rows={4}
            className={inputCls}
            placeholder="Describe the role and team..."
            {...register("jobDescription", {
              required: "Job description is required.",
            })}
          />
          {errors.jobDescription && (
            <p className="mt-1 text-xs text-red-600">
              {errors.jobDescription.message}
            </p>
          )}
        </div>

        <div className="mb-6">
          <label htmlFor="responsibilities" className="text-sm font-bold">
            Job Responsibilities
          </label>
          <textarea
            id="responsibilities"
            rows={5}
            className={inputCls}
            placeholder="List key responsibilities..."
            {...register("responsibilities", {
              required: "Responsibilities are required.",
            })}
          />
          {errors.responsibilities && (
            <p className="mt-1 text-xs text-red-600">
              {errors.responsibilities.message}
            </p>
          )}
        </div>

        <div className="mb-6">
          <label htmlFor="requirements" className="text-sm font-bold">
            Job Requirements
          </label>
          <textarea
            id="requirements"
            rows={3}
            className={inputCls}
            placeholder="List required skills and experience..."
            {...register("requirements", {
              required: "Requirements are required.",
            })}
          />
          {errors.requirements && (
            <p className="mt-1 text-xs text-red-600">{errors.requirements.message}</p>
          )}
        </div>

        <label className="mb-6 inline-flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#4CAF7A]"
            {...register("featuredJob")}
          />
          <span className="text-sm font-semibold">Mark as Featured Job</span>
        </label>

        <div className="flex items-center justify-end gap-4 pt-3">
          <Link
            to="/admin"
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
            {isSubmitting
              ? "Saving..."
              : isEditMode
                ? "Save Changes"
                : "Publish Job"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UploadNewJob;
