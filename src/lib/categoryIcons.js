import creativeDesignIcon from "@/assets/category-list-icon/creative-design.png";
import customerServiceIcon from "@/assets/category-list-icon/customer-service.png";
import educationTrainingIcon from "@/assets/category-list-icon/education-training.png";
import engineeringIcon from "@/assets/category-list-icon/engineering.png";
import financeAccountingIcon from "@/assets/category-list-icon/finance-accounting.png";
import healthcareNursingIcon from "@/assets/category-list-icon/healthcare-nursing.png";
import humanResourcesIcon from "@/assets/category-list-icon/human-resources.png";
import marketingSalesIcon from "@/assets/category-list-icon/marketing-sales.png";
import retailSalesIcon from "@/assets/category-list-icon/retail-sales.png";
import softwareDevelopmentIcon from "@/assets/category-list-icon/software-development.png";

const ICON_BY_CATEGORY = {
  "Software Development": softwareDevelopmentIcon,
  "Marketing & Sales": marketingSalesIcon,
  "Healthcare & Nursing": healthcareNursingIcon,
  Engineering: engineeringIcon,
  "Human Resources": humanResourcesIcon,
  "Finance & Accounting": financeAccountingIcon,
  "Education & Training": educationTrainingIcon,
  "Customer Service": customerServiceIcon,
  "Retail & Sales": retailSalesIcon,
  "Creative & Design": creativeDesignIcon,
};

const ICON_BY_FILENAME = {
  "software-development.png": softwareDevelopmentIcon,
  "marketing-sales.png": marketingSalesIcon,
  "healthcare-nursing.png": healthcareNursingIcon,
  "engineering.png": engineeringIcon,
  "human-resources.png": humanResourcesIcon,
  "finance-accounting.png": financeAccountingIcon,
  "education-training.png": educationTrainingIcon,
  "customer-service.png": customerServiceIcon,
  "retail-sales.png": retailSalesIcon,
  "creative-design.png": creativeDesignIcon,
};

export function resolveCategoryIcon(categoryName, rawIconPath) {
  if (categoryName && ICON_BY_CATEGORY[categoryName]) {
    return ICON_BY_CATEGORY[categoryName];
  }

  if (typeof rawIconPath === "string" && rawIconPath.trim()) {
    const filename = rawIconPath.split("/").pop()?.toLowerCase();
    if (filename && ICON_BY_FILENAME[filename]) {
      return ICON_BY_FILENAME[filename];
    }
    if (/^https?:\/\//i.test(rawIconPath)) {
      return rawIconPath;
    }
  }

  return softwareDevelopmentIcon;
}
