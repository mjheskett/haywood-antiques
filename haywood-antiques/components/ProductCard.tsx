"use client";
import Image from "next/image";
import { useMemo } from "react";

export type Product = {
  id: string;
  name: string;
  description?: string | null;
  price: number;
  images: string[];
  tags: string[];
  featured: boolean;
};

export default function ProductCard({ product }: { product: Product }) {
  const cover = useMemo(() => product.images?.[0] ?? "", [product.images]);
  return (
    <div className="rounded-2xl border shadow-sm overflow-hidden hover:shadow-md transition">
      {cover ? (
        <div className="relative aspect-[4/3]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cover}
            alt={product.name}
            className="object-cover w-full h-full"
          />
        </div>
      ) : (
        <div className="aspect-[4/3] bg-neutral-100" />
      )}
      <div className="p-4">
        <h3 className="font-semibold line-clamp-1">{product.name}</h3>
        <p className="text-sm text-neutral-600 line-clamp-2 mt-1">
          {product.description}
        </p>
        <div className="flex items-center justify-between mt-3">
          <span className="font-medium">
            £{Number(product.price).toFixed(2)}
          </span>
          <div className="flex gap-1 flex-wrap justify-end max-w-[60%]">
            {product.tags?.slice(0, 3).map((t) => (
              <span
                key={t}
                className="text-[10px] px-2 py-0.5 rounded-full bg-neutral-100 border"
              >
                {t}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
