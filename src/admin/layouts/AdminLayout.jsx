import { useEffect, useState } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/authContext";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false),
    [mobile, setMobile] = useState(false),
    [dark, setDark] = useState(() => localStorage.getItem("vanavass_admin_theme") === "dark");
  const { logout, name } = useAuth(),
    nav = useNavigate(),
    loc = useLocation();
  useEffect(() => {
    localStorage.setItem("vanavass_admin_theme", dark ? "dark" : "light");
  }, [dark]);
  useEffect(() => setMobile(false), [loc.pathname]);
  function signout() {
    localStorage.removeItem("vanavass_admin_session");
    logout();
    nav("/admin", { replace: true });
  }
  return (
    <div className={dark ? "dark" : ""}>
      <div className="flex min-h-screen bg-[#f8f7f4] text-stone-900 transition-colors duration-300 dark:bg-[#121212] dark:text-stone-100">
        <div
          onClick={() => setMobile(false)}
          className={`${mobile ? "fixed inset-0 z-30 bg-black/50 lg:hidden" : "hidden"}`}
        />
        <AdminSidebar mobile={mobile} setMobile={setMobile} collapsed={collapsed} signout={signout} />
        <div className="min-w-0 flex-1">
          <AdminHeader
            collapsed={collapsed}
            setCollapsed={setCollapsed}
            setMobile={setMobile}
            dark={dark}
            setDark={setDark}
            loc={loc}
            name={name}
          />
          <main className="mx-auto max-w-[1600px] p-4 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}