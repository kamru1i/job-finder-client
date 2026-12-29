import { subscribeEmail } from "@/lib/api";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import LogoWhite from "../../../assets/job-finder-logo-white.png";

const Footer = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const onSubmit = async ({ email }) => {
    setIsSubmitting(true);
    try {
      const data = await subscribeEmail(email);
      if (data?.alreadySubscribed) {
        Swal.fire({
          position: "top-end",
          icon: "info",
          title: "You are already subscribed!",
          showConfirmButton: false,
          timer: 1800,
        });
      } else if (data?.insertedId || data?.acknowledged) {
        reset();
        Swal.fire({
          position: "top-end",
          icon: "success",
          title: "Subscription Confirmed",
          showConfirmButton: false,
          timer: 1800,
        });
      }
    } catch (error) {
      Swal.fire({
        position: "top-end",
        icon: "error",
        title: "Subscription Failed",
        text: error.message || "Could not subscribe right now.",
        showConfirmButton: true,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <footer className="px-6 md:px-10 py-12 border-t border-border bg-neutral-950 text-white">
      <div className="max-w-screen-xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="text-start">
          <Link to="/" className="inline-block">
            <img className="w-52 h-auto" src={LogoWhite} alt="Job Finder logo" />
          </Link>
          <p className="text-gray-300 mt-4 text-sm leading-relaxed">
            Discover your next career opportunity with Job Finder. Built with
            AI-powered matching, cloud resume storage, and full ATS workflow.
          </p>
          <p className="text-gray-400 mt-4 text-sm">
            Address: 17 Mill Lane, Leicester, LE7 1NS.
          </p>
          <p className="text-gray-400 mt-2 text-sm">
            Copyright © {new Date().getFullYear()} Job Finder. All rights
            reserved.
          </p>
        </div>

        <div className="pt-2">
          <h2 className="text-xl font-bold pb-3">Explore</h2>
          <ul className="space-y-2 text-sm font-medium text-gray-300">
            <li>
              <Link to="/" className="hover:text-[#65e7a1] transition-colors">
                Home
              </Link>
            </li>
            <li>
              <Link to="/allJobs" className="hover:text-[#65e7a1] transition-colors">
                All Jobs
              </Link>
            </li>
            <li>
              <Link to="/companies" className="hover:text-[#65e7a1] transition-colors">
                Companies
              </Link>
            </li>
            <li>
              <Link to="/saved" className="hover:text-[#65e7a1] transition-colors">
                Saved Jobs
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:text-[#65e7a1] transition-colors">
                Candidate Dashboard &amp; Alerts
              </Link>
            </li>
            <li>
              <Link to="/admin" className="hover:text-[#65e7a1] transition-colors">
                Recruiter ATS &amp; Analytics
              </Link>
            </li>
          </ul>
        </div>

        <div className="max-w-xl lg:max-w-lg pt-2">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Subscribe to our newsletter.
          </h2>
          <p className="mt-3 text-sm leading-6 text-gray-300">
            Stay updated with the latest job opportunities! Subscribe and never
            miss a career move.
          </p>
          <form
            className="mt-5 flex flex-col sm:flex-row max-w-md gap-3"
            onSubmit={handleSubmit(onSubmit)}
            noValidate
          >
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              placeholder="Enter your email"
              autoComplete="email"
              {...register("email", {
                required: "Email is required.",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Please enter a valid email address.",
                },
              })}
              className="min-w-0 flex-auto rounded-md border-0 bg-white/10 px-3.5 py-2.5 text-white placeholder:text-gray-400 shadow-sm ring-1 ring-inset ring-white/15 focus:ring-2 focus:ring-inset focus:ring-[#4CAF7A] sm:text-sm"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-none rounded-md bg-[#4CAF7A] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#54c388] disabled:opacity-60 transition-transform hover:scale-105"
            >
              {isSubmitting ? "Subscribing..." : "Subscribe"}
            </button>
          </form>
          {errors.email && (
            <p className="mt-2 text-sm text-red-400">{errors.email.message}</p>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
