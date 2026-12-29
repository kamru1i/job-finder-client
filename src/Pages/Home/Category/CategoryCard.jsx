import { resolveCategoryIcon } from "@/lib/categoryIcons";
import { Link } from "react-router-dom";

const CategoryCard = ({ jobs }) => {
  const { categoryIcon, categoryName, jobCount, availablePosition } = jobs;
  const iconSrc = resolveCategoryIcon(categoryName, categoryIcon);
  const displayCount = typeof jobCount === "number" ? jobCount : availablePosition;

  return (
    <Link
      to={`/category/${encodeURIComponent(categoryName)}`}
      className="group block text-start px-7 py-8 bg-[#65e7a1] dark:bg-emerald-950/70 dark:border dark:border-[#4CAF7A]/40 rounded-xl shadow-lg transition-transform hover:-translate-y-1"
    >
      <div className="bg-[#54c388] dark:bg-[#4CAF7A]/30 h-14 w-14 flex justify-center items-center rounded-lg mb-6 transition-transform group-hover:scale-105">
        <img
          className="h-9 w-9 object-contain"
          src={iconSrc}
          alt={`${categoryName} icon`}
        />
      </div>
      <h3 className="font-bold text-lg mb-1.5 text-gray-900 dark:text-white">
        {categoryName}
      </h3>
      <p className="font-medium text-sm text-gray-800 dark:text-emerald-200">
        {displayCount} Open {displayCount === 1 ? "Position" : "Positions"}
      </p>
    </Link>
  );
};

export default CategoryCard;
