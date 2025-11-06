"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

type Product = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  images: string[];
  tags: string[];
  featured: boolean;
  created_at: string;
};

function toTags(input: string) {
  return input
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

async function uploadImages(files: FileList) {
  const urls: string[] = [];
  for (const file of Array.from(files)) {
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}-${
      file.name
    }`;
    const { error } = await supabase.storage
      .from("product-images")
      .upload(path, file);
    if (error) throw error;
    const { data } = supabase.storage.from("product-images").getPublicUrl(path);
    urls.push(data.publicUrl);
  }
  return urls;
}

export default function AdminProductsTable() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Product | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [newFiles, setNewFiles] = useState<FileList | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function fetchProducts() {
    setLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error) setItems((data as Product[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    fetchProducts();
  }, []);

  const filtered = useMemo(() => {
    const term = q.toLowerCase().trim();
    if (!term) return items;
    return items.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        (p.tags || []).some((t) => t.toLowerCase().includes(term))
    );
  }, [items, q]);

  async function toggleFeatured(id: string, featured: boolean) {
    const prev = items.slice();
    setItems(items.map((p) => (p.id === id ? { ...p, featured } : p)));
    const { error } = await supabase
      .from("products")
      .update({ featured })
      .eq("id", id);
    if (error) {
      setItems(prev);
      setMsg("Failed to update featured flag.");
    }
  }

  function openEdit(p: Product) {
    setEditing({ ...p });
    setNewFiles(null);
    setMsg(null);
  }

  async function saveEdit() {
    if (!editing) return;
    setSaving(true);
    try {
      let images = editing.images || [];
      if (newFiles && newFiles.length) {
        const uploaded = await uploadImages(newFiles);
        images = uploaded; // replace existing (simple approach)
      }
      const { error } = await supabase
        .from("products")
        .update({
          name: editing.name,
          description: editing.description,
          price: Number(editing.price),
          tags: editing.tags,
          featured: editing.featured,
          images,
        })
        .eq("id", editing.id);
      if (error) throw error;
      setEditing(null);
      await fetchProducts();
      setMsg("Saved changes.");
    } catch (e: any) {
      setMsg(e.message || "Save failed.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    const id = deleteId;
    setDeleteId(null);
    const prev = items.slice();
    setItems(items.filter((p) => p.id !== id));
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      setItems(prev);
      setMsg("Delete failed.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search by name or tag…"
          className="border rounded-lg px-3 py-2 w-full sm:w-64"
        />
        {msg && <span className="text-sm text-neutral-600">{msg}</span>}
      </div>

      <div className="rounded-xl border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-neutral-50 border-b">
            <tr>
              <th className="text-left p-3">Item</th>
              <th className="text-left p-3">Price</th>
              <th className="text-left p-3">Tags</th>
              <th className="text-left p-3">Featured</th>
              <th className="text-left p-3">Created</th>
              <th className="text-right p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td className="p-3" colSpan={6}>
                  Loading…
                </td>
              </tr>
            )}
            {!loading && filtered.length === 0 && (
              <tr>
                <td className="p-3" colSpan={6}>
                  No products found.
                </td>
              </tr>
            )}
            {!loading &&
              filtered.map((p) => (
                <tr key={p.id} className="border-b">
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-12 bg-neutral-100 rounded overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        {p.images?.[0] ? (
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div>
                        <div className="font-medium">{p.name}</div>
                        <div className="text-xs text-neutral-600 line-clamp-1">
                          {p.description}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="p-3">£{Number(p.price).toFixed(2)}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1">
                      {(p.tags || []).map((t) => (
                        <span
                          key={t}
                          className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-100 border"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="p-3">
                    <label className="inline-flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={p.featured}
                        onChange={(e) => toggleFeatured(p.id, e.target.checked)}
                      />
                      <span className="text-xs">Featured</span>
                    </label>
                  </td>
                  <td className="p-3 text-xs text-neutral-600">
                    {new Date(p.created_at).toLocaleDateString()}
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button
                        className="px-3 py-1.5 rounded-lg border hover:bg-neutral-50"
                        onClick={() => openEdit(p)}
                      >
                        Edit
                      </button>
                      <button
                        className="px-3 py-1.5 rounded-lg border hover:bg-red-50 text-red-600 border-red-300"
                        onClick={() => setDeleteId(p.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 space-y-4 border">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Edit Product</h3>
              <button
                onClick={() => setEditing(null)}
                className="text-sm text-neutral-600"
              >
                Close
              </button>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm">Name</span>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2"
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                />
              </label>
              <label className="block">
                <span className="text-sm">Price (£)</span>
                <input
                  type="number"
                  step="0.01"
                  className="mt-1 w-full border rounded-lg px-3 py-2"
                  value={editing.price}
                  onChange={(e) =>
                    setEditing({ ...editing, price: Number(e.target.value) })
                  }
                />
              </label>
            </div>
            <label className="block">
              <span className="text-sm">Description</span>
              <textarea
                className="mt-1 w-full border rounded-lg px-3 py-2"
                rows={4}
                value={editing.description ?? ""}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm">Tags (comma-separated)</span>
                <input
                  className="mt-1 w-full border rounded-lg px-3 py-2"
                  value={(editing.tags || []).join(", ")}
                  onChange={(e) =>
                    setEditing({ ...editing, tags: toTags(e.target.value) })
                  }
                />
              </label>
              <label className="flex items-center gap-2 mt-7">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) =>
                    setEditing({ ...editing, featured: e.target.checked })
                  }
                />
                <span>Featured</span>
              </label>
            </div>

            {/* Replace images (optional) */}
            <div className="space-y-2">
              <div className="text-sm">Images</div>
              <div className="flex gap-2">
                {editing.images?.slice(0, 3).map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={src}
                    src={src}
                    alt=""
                    className="w-16 h-12 rounded object-cover border"
                  />
                ))}
              </div>
              <div>
                <input
                  id="edit-files"
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setNewFiles(e.target.files)}
                />
                <button
                  type="button"
                  onClick={() => document.getElementById("edit-files")?.click()}
                  className="mt-2 inline-flex items-center gap-2 px-4 py-2 rounded-lg border hover:bg-neutral-50"
                >
                  {newFiles?.length
                    ? `Replace with ${newFiles.length} file(s)`
                    : "Replace Images (optional)"}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-lg border"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-black text-white disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 space-y-4 border">
            <h3 className="text-lg font-semibold">Delete product?</h3>
            <p className="text-sm text-neutral-600">
              This action cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 rounded-lg border"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 text-white"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
