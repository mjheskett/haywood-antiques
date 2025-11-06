"use client";
import ProductGrid from "@/components/ProductGrid";
import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    supabase
      .from("products")
      .select("*")
      .eq("featured", true)
      .order("created_at", { ascending: false })
      .then(({ data }) => setItems(data || []));
  }, []);

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border p-8 bg-neutral-50">
        <h1 className="text-3xl font-semibold">
          Hand‑picked Antique Furniture
        </h1>
        <p className="text-neutral-600 mt-2">
          Unique pieces: chairs, tables, lighting, and more.
        </p>
        <a
          href="/store"
          className="inline-block mt-4 px-4 py-2 rounded-lg bg-black text-white"
        >
          Browse the Store
        </a>
      </section>

      <section>
        <h2 className="text-xl font-semibold mb-4">Featured Items</h2>
        <ProductGrid products={items as any} />
      </section>
    </div>
  );
}
