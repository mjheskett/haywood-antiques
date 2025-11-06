"use client";
import ProductCard, {Product} from "./ProductCard"

export default function ProductGrid({ products }: { products: Product[] }) {
  if (!products?.length)
    return <p className="text-neutral-500">No items yet.</p>;
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}
