"use client";

import Link from "next/link";
import { ArrowRight, Heart, ShoppingBag } from "lucide-react";
import { useShop } from "@/components/providers/shop-provider";
import { ProductCard } from "@/components/storefront/product-card";
import { Button } from "@/components/ui/button";

export default function WishlistPage() {
  const { wishlist, addToCart, openCartDrawer, hydrated } = useShop();

  function moveAllToBag() {
    for (const design of wishlist) {
      addToCart(design, 1, false);
    }
    openCartDrawer();
  }

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 text-center text-xs uppercase tracking-[0.2em] text-muted-foreground">
        Loading wishlist...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border pb-6">
        <div className="space-y-2">
          <p className="text-[11px] uppercase tracking-[0.24em] text-gold-deep">
            Curated Favorites
          </p>
          <h1 className="font-serif text-4xl font-normal text-foreground">
            Your Wishlist ({wishlist.length})
          </h1>
        </div>
        {wishlist.length > 0 ? (
          <Button type="button" variant="outline" onClick={moveAllToBag}>
            <ShoppingBag className="h-4 w-4" />
            Add All to Bag
          </Button>
        ) : null}
      </div>

      {wishlist.length === 0 ? (
        <div className="border border-border bg-card py-20 px-6 text-center space-y-5">
          <Heart className="h-10 w-10 text-gold mx-auto stroke-[1.3]" />
          <div className="space-y-2">
            <h2 className="font-serif text-2xl text-foreground">
              No saved pieces yet
            </h2>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Tap the heart icon on any design to curate your personal
              shortlist.
            </p>
          </div>
          <Button asChild size="lg" className="text-xs uppercase tracking-[0.18em]">
            <Link href="/products">
              Discover Jewellery <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {wishlist.map((design) => (
            <ProductCard key={design.id} design={design} />
          ))}
        </div>
      )}
    </div>
  );
}
