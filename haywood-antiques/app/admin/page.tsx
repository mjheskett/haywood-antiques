"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import AdminUploadForm from "@/components/AdminUploadForm"; // or AdminUploadForm.tsx
import AdminProductsTable from "@/components/AdminProductTable";

export default function AdminPage() {
  const [session, setSession] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) =>
      setSession(s)
    );
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
  }

  if (!session) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold">Admin</h1>
        <p>
          You must{" "}
          <a className="underline" href="/login">
            log in
          </a>{" "}
          to access the admin.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Admin</h1>
        <button onClick={signOut} className="px-3 py-1.5 rounded-lg border">
          Sign out
        </button>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Add New Product</h2>
        <AdminUploadForm />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Manage Products</h2>
        <AdminProductsTable />
      </section>
    </div>
  );
}
