import { fetchCategories } from "@/lib/api";
import { useEffect, useState } from "react";
import CategoryCard from "./CategoryCard";

const Category = () => {
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({
    items: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    fetchCategories(controller.signal)
      .then((data) => {
        setState({
          items: Array.isArray(data) ? data : [],
          loading: false,
          error: null,
        });
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setState({
          items: [],
          loading: false,
          error: error.message || "Failed to load categories.",
        });
      });

    return () => controller.abort();
  }, [reloadKey]);

  const handleRetry = () => {
    setState({ items: [], loading: true, error: null });
    setReloadKey((prev) => prev + 1);
  };

  return (
    <section className="my-20">
      <h2 className="text-4xl md:text-5xl font-bold text-center text-foreground">
        Job Categories
      </h2>
      <p className="text-base md:text-lg mt-4 text-center px-6 md:px-0 w-full md:w-3/6 lg:w-2/5 mx-auto text-muted-foreground">
        Browse diverse job categories with live open-position counts and find
        the perfect role for your skills.
      </p>

      {state.loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-10 md:mt-14 px-6 md:px-10">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 rounded-xl bg-[#65e7a1]/30 animate-pulse"
              aria-hidden="true"
            />
          ))}
        </div>
      )}

      {!state.loading && state.error && (
        <div className="mt-12 text-center px-6">
          <p className="text-red-600 dark:text-red-400 font-medium mb-4">
            {state.error}
          </p>
          <button
            type="button"
            onClick={handleRetry}
            className="rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white font-semibold px-5 py-2.5"
          >
            Try Again
          </button>
        </div>
      )}

      {!state.loading && !state.error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mt-10 md:mt-14 px-6 md:px-10">
          {state.items.map((category) => (
            <CategoryCard key={category._id} jobs={category} />
          ))}
        </div>
      )}
    </section>
  );
};

export default Category;
