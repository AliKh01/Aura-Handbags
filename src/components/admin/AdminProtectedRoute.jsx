import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { supabase } from "../../lib/supabase";

function AdminProtectedRoute() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    let mounted = true;

    async function checkAdmin(session) {
      if (!session) {
        if (mounted) setStatus("denied");
        return;
      }

      const { data, error } = await supabase.rpc("is_admin");

      if (!mounted) return;

      if (error || data !== true) {
        setStatus("denied");
      } else {
        setStatus("allowed");
      }
    }

    // Check the current login session
    supabase.auth.getSession().then(({ data, error }) => {
      if (error) {
        if (mounted) setStatus("denied");
        return;
      }

      checkAdmin(data.session);
    });

    // Watch login and logout changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setStatus("checking");
      checkAdmin(session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F8F5]">
        <p className="text-sm text-[#766C51]">
          Checking admin access...
        </p>
      </div>
    );
  }

  if (status === "denied") {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}

export default AdminProtectedRoute;