import { useAuth } from "@/context/AuthContext";
import { createAlert } from "@/lib/api";
import { JOB_CATEGORIES } from "@/lib/jobUtils";
import { BellRing } from "lucide-react";
import { useState } from "react";
import Swal from "sweetalert2";

const JobAlertBanner = () => {
  const { user } = useAuth();
  const [email, setEmail] = useState(user?.email || "");
  const [category, setCategory] = useState("");
  const [frequency, setFrequency] = useState("daily");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitting(true);
    try {
      await createAlert({
        email: email.trim(),
        categories: category ? [category] : [],
        frequency,
      });
      if (!user) setEmail("");
      setCategory("");
      Swal.fire({
        icon: "success",
        title: "Job Alert Created!",
        text: `We'll send ${frequency} digests matching your preferences.`,
      });
    } catch (err) {
      Swal.fire("Error", err.message || "Could not create job alert.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="my-20 px-6 md:px-10">
      <div className="rounded-3xl bg-gradient-to-br from-[#2f8557] via-[#4CAF7A] to-[#54c388] p-8 md:p-12 text-white shadow-2xl">
        <div className="max-w-3xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold mb-4">
            <BellRing className="h-4 w-4" aria-hidden="true" />
            Automated Job Alert Digests
          </div>
          <h2 className="text-3xl md:text-4xl font-extrabold mb-3">
            Never Miss Your Ideal Role
          </h2>
          <p className="text-emerald-50 mb-8 text-base">
            Pick your preferred industry and frequency — our scheduled engine
            sends curated matches right to your inbox.
          </p>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white/15 backdrop-blur p-3 rounded-2xl"
          >
            <input
              type="email"
              required
              aria-label="Job alert email"
              placeholder="Your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg bg-white text-gray-900 placeholder:text-gray-500 px-3.5 py-2.5 text-sm sm:col-span-2 focus-visible:outline-white"
            />
            <select
              aria-label="Preferred category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="rounded-lg bg-white text-gray-900 px-3 py-2.5 text-sm"
            >
              <option value="">Any Category</option>
              {JOB_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <select
              aria-label="Alert frequency"
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="rounded-lg bg-white text-gray-900 px-3 py-2.5 text-sm"
            >
              <option value="daily">Daily Digest</option>
              <option value="weekly">Weekly Digest</option>
            </select>
            <button
              type="submit"
              disabled={submitting}
              className="sm:col-span-4 rounded-lg bg-neutral-950 hover:bg-neutral-800 disabled:opacity-60 text-white font-bold py-2.5 px-6 text-sm transition-colors"
            >
              {submitting ? "Creating Alert..." : "Create Free Job Alert"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
};

export default JobAlertBanner;
