'use client';

import ProductGrid from '@/components/ProductGrid';
import { supabase } from '@/lib/supabaseClient';
import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';

export default function StorePage() {
  const sp = useSearchParams();
  const tag = sp.get('tag') || undefined;

  const [items, setItems] = useState<any[]>([]);
  const [tags, setTags] = useState<string[]>([]);

  useEffect(() => {
    const q = supabase.from('products').select('*').order('created_at', { ascending: false });
    (tag ? q.contains('tags', [tag]) : q).then(({ data }) => setItems(data || []));
  }, [tag]);

  useEffect(() => {
    supabase.from('products').select('tags').then(({ data }) => {
      const tset = new Set<string>();
      (data || []).forEach((r) => (r.tags || []).forEach((t: string) => tset.add(t)));
      setTags(Array.from(tset).sort());
    });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <a href="/store" className={`px-3 py-1 rounded-full border ${!tag ? 'bg-black text-white' : ''}`}>All</a>
        {tags.map((t) => (
          <a key={t} href={`/store?tag=${encodeURIComponent(t)}`} className={`px-3 py-1 rounded-full border ${tag === t ? 'bg-black text-white' : ''}`}>{t}</a>
        ))}
      </div>
      <ProductGrid products={items as any} />
    </div>
  );
}
