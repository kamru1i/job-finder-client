import { usePageSeo } from "@/lib/seo";
import Banner from "../Banner/Banner";
import Category from "../Category/Category";
import FeaturesJob from "../FeaturesJob/FeaturesJob";
import JobAlertBanner from "../JobAlertBanner/JobAlertBanner";

const Home = () => {
  usePageSeo({
    title: "Find Your Dream Job",
    description:
      "Discover curated career opportunities, AI resume matching, and real-time application tracking with Job Finder.",
  });

  return (
    <div className="max-w-screen-xl mx-auto">
      <Banner />
      <Category />
      <FeaturesJob />
      <JobAlertBanner />
    </div>
  );
};

export default Home;
