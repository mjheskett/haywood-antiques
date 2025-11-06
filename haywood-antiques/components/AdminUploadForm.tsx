"use client";

import { FormEvent, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

function toTags(input: string) {
  return input
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function AdminUploadForm() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [tags, setTags] = useState("");
  const [featured, setFeatured] = useState(false);
  const [files, setFiles] = useState<FileList | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) =>
      setSession(s)
    );
    return () => sub.subscription.unsubscribe();
  }, []);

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
      const { data } = supabase.storage
        .from("product-images")
        .getPublicUrl(path);
      urls.push(data.publicUrl);
    }
    return urls;
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);

    try {
      if (!session) throw new Error("You must be logged in.");
      if (!name || !price) throw new Error("Name and price are required.");

      setLoading(true);

      const imageUrls = files && files.length ? await uploadImages(files) : [];

      const { error } = await supabase.from("products").insert({
        name,
        description,
        price: Number(price),
        images: imageUrls,
        tags: toTags(tags),
        featured,
      });

      if (error) throw error;

      setName("");
      setDescription("");
      setPrice("");
      setTags("");
      setFeatured(false);
      setFiles(null);
      setMessage("Item added!");
    } catch (err: any) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (!session) {
    return (
      <div className="p-6 rounded-xl border max-w-md">
        <p className="mb-4">
          You are not logged in. Please{" "}
          <a href="/login" className="underline">
            log in
          </a>{" "}
          to add items.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 max-w-xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm">Name</span>
          <input
            className="mt-1 w-full border rounded-lg px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label className="block">
          <span className="text-sm">Price (£)</span>
          <input
            type="number"
            step="0.01"
            className="mt-1 w-full border rounded-lg px-3 py-2"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
        </label>
      </div>
      <label className="block">
        <span className="text-sm">Description</span>
        <textarea
          className="mt-1 w-full border rounded-lg px-3 py-2"
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>
      <label className="block">
        <span className="text-sm">Tags (comma-separated)</span>
        <input
          className="mt-1 w-full border rounded-lg px-3 py-2"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="Chairs, Victorian, Oak"
        />
      </label>
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={featured}
          onChange={(e) => setFeatured(e.target.checked)}
        />
        <span>Featured</span>
      </label>
      <label className="block">
        <span className="text-sm">Images</span>
        <div className="mt-2">
          <input
            id="file-upload"
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => setFiles(e.target.files)}
          />
          <button
            type="button"
            onClick={() => document.getElementById("file-upload")?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 active:bg-neutral-200 transition"
          >
            📁 Choose Files
          </button>

          {files && files.length > 0 && (
            <p className="text-sm text-neutral-600 mt-2">
              {files.length} file{files.length > 1 ? "s" : ""} selected
            </p>
          )}
        </div>
      </label>

      <button
        disabled={loading}
        className="px-4 py-2 rounded-lg bg-black text-white"
      >
        {loading ? "Adding…" : "Add Item"}
      </button>
      {message && <p className="text-sm text-neutral-600">{message}</p>}
    </form>
  );
}
