import { Outlet, ScrollRestoration } from "react-router-dom";
import Footer from "@/Pages/Shared/Footer/Footer";
import Nav from "@/Pages/Shared/Nav/Nav";

const Main = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Nav />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ScrollRestoration />
    </div>
  );
};

export default Main;
