"use client";

import React, { useMemo, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import type { Category, Design } from "@/lib/types";
import { ProductCard } from "@/components/storefront/product-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/select";

type CatalogBrowserProps = {
  initialDesigns: Design[];
  categories: Category[];
  itemGroups: string[];
  purities: string[];
  metalTypes: string[];
  currencySymbol: string;
  defaultCategorySlug?: string;
  defaultGroup?: string;
  defaultSort?: string;
  defaultSearch?: string;
  hideCategoryFilter?: boolean;
};

export function CatalogBrowser({
  initialDesigns,
  categories,
  itemGroups,
  purities,
  metalTypes,
  currencySymbol,
  defaultCategorySlug = "",
  defaultGroup = "",
  defaultSort = "newest",
  defaultSearch = "",
  hideCategoryFilter = false,
}: CatalogBrowserProps) {
  const [search, setSearch] = useState(defaultSearch);
  const [selectedCategory, setSelectedCategory] = useState(defaultCategorySlug);
  const [selectedGroup, setSelectedGroup] = useState(defaultGroup);
  const [selectedPurity, setSelectedPurity] = useState("");
  const [selectedMetal, setSelectedMetal] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [pricedOnly, setPricedOnly] = useState(false);
  const [weightBand, setWeightBand] = useState<
    "all" | "light" | "medium" | "heavy"
  >("all");
  const [sort, setSort] = useState<string>(defaultSort);
  const [filtersOpen, setFiltersOpen] = useState(
    Boolean(defaultCategorySlug || defaultSearch)
  );

  const hasAnyPricedItem = useMemo(
    () => initialDesigns.some((d) => d.sale_rate_number !== null),
    [initialDesigns]
  );

  const filteredDesigns = useMemo(() => {
    let list = initialDesigns;

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      list = list.filter(
        (d) =>
          d.design_no.toLowerCase().includes(q) ||
          d.item_name.toLowerCase().includes(q) ||
          d.item_group_name.toLowerCase().includes(q) ||
          (d.category_name?.toLowerCase().includes(q) ?? false) ||
          (d.purity_name?.toLowerCase().includes(q) ?? false)
      );
    }

    if (selectedCategory) {
      list = list.filter((d) => d.category_slug === selectedCategory);
    }

    if (selectedGroup) {
      list = list.filter(
        (d) => d.item_group_name.toLowerCase() === selectedGroup.toLowerCase()
      );
    }

    if (selectedPurity) {
      list = list.filter(
        (d) =>
          (d.purity_name?.toLowerCase() ?? "") === selectedPurity.toLowerCase()
      );
    }

    if (selectedMetal) {
      list = list.filter(
        (d) => d.metal_type.toLowerCase() === selectedMetal.toLowerCase()
      );
    }

    if (pricedOnly) {
      list = list.filter((d) => d.sale_rate_number !== null);
    }

    if (maxPrice.trim()) {
      const cap = Number.parseFloat(maxPrice);
      if (Number.isFinite(cap)) {
        list = list.filter(
          (d) => d.sale_rate_number !== null && d.sale_rate_number <= cap
        );
      }
    }

    if (weightBand !== "all") {
      list = list.filter((d) => {
        const w = Number.parseFloat(d.net_weight);
        if (weightBand === "light") return w < 25;
        if (weightBand === "medium") return w >= 25 && w <= 200;
        return w > 200;
      });
    }

    return [...list].sort((a, b) => {
      switch (sort) {
        case "price_asc": {
          if (a.sale_rate_number === null && b.sale_rate_number === null)
            return 0;
          if (a.sale_rate_number === null) return 1;
          if (b.sale_rate_number === null) return -1;
          return a.sale_rate_number - b.sale_rate_number;
        }
        case "price_desc": {
          if (a.sale_rate_number === null && b.sale_rate_number === null)
            return 0;
          if (a.sale_rate_number === null) return 1;
          if (b.sale_rate_number === null) return -1;
          return b.sale_rate_number - a.sale_rate_number;
        }
        case "weight_asc":
          return (
            Number.parseFloat(a.net_weight) - Number.parseFloat(b.net_weight)
          );
        case "weight_desc":
          return (
            Number.parseFloat(b.net_weight) - Number.parseFloat(a.net_weight)
          );
        case "newest":
        default:
          return b.created_at.localeCompare(a.created_at);
      }
    });
  }, [
    initialDesigns,
    search,
    selectedCategory,
    selectedGroup,
    selectedPurity,
    selectedMetal,
    pricedOnly,
    maxPrice,
    weightBand,
    sort,
  ]);

  const activeChips = [
    search.trim()
      ? {
          key: "search",
          label: `Search: ${search.trim()}`,
          clear: () => setSearch(""),
        }
      : null,
    !hideCategoryFilter && selectedCategory
      ? {
          key: "category",
          label:
            categories.find((c) => c.slug === selectedCategory)?.name ||
            selectedCategory,
          clear: () => setSelectedCategory(""),
        }
      : null,
    selectedGroup
      ? {
          key: "group",
          label: `Form: ${selectedGroup}`,
          clear: () => setSelectedGroup(""),
        }
      : null,
    selectedPurity
      ? {
          key: "purity",
          label: selectedPurity,
          clear: () => setSelectedPurity(""),
        }
      : null,
    selectedMetal
      ? {
          key: "metal",
          label: selectedMetal,
          clear: () => setSelectedMetal(""),
        }
      : null,
    pricedOnly
      ? {
          key: "priced",
          label: "Priced Only",
          clear: () => setPricedOnly(false),
        }
      : null,
    maxPrice.trim()
      ? {
          key: "maxPrice",
          label: `Up to ${currencySymbol}${maxPrice}`,
          clear: () => setMaxPrice(""),
        }
      : null,
    weightBand !== "all"
      ? {
          key: "weight",
          label:
            weightBand === "light"
              ? "Under 25 g"
              : weightBand === "medium"
              ? "25 g – 200 g"
              : "Above 200 g",
          clear: () => setWeightBand("all"),
        }
      : null,
  ].filter(
    (c): c is { key: string; label: string; clear: () => void } => c !== null
  );

  function resetFilters() {
    setSearch("");
    if (!hideCategoryFilter) setSelectedCategory("");
    setSelectedGroup("");
    setSelectedPurity("");
    setSelectedMetal("");
    setMaxPrice("");
    setPricedOnly(false);
    setWeightBand("all");
    setSort("newest");
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-border">
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setFiltersOpen((p) => !p)}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters {activeChips.length > 0 ? `(${activeChips.length})` : ""}
          </Button>

          {/* Quick Item Group Pills */}
          <button
            type="button"
            onClick={() => setSelectedGroup("")}
            className={`px-3.5 py-1.5 text-xs uppercase tracking-wider border transition-colors cursor-pointer ${
              selectedGroup === ""
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card text-muted-foreground border-input hover:border-primary"
            }`}
          >
            All Types
          </button>
          {itemGroups.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() =>
                setSelectedGroup((prev) => (prev === group ? "" : group))
              }
              className={`px-3.5 py-1.5 text-xs uppercase tracking-wider border transition-colors cursor-pointer ${
                selectedGroup.toLowerCase() === group.toLowerCase()
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-muted-foreground border-input hover:border-primary"
              }`}
            >
              {group}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <span className="text-xs text-muted-foreground">
            Showing{" "}
            <strong className="text-foreground">{filteredDesigns.length}</strong>{" "}
            {filteredDesigns.length === 1 ? "design" : "designs"}
          </span>

          <NativeSelect
            aria-label="Sort jewellery"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="h-9 text-xs uppercase tracking-wider"
          >
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="weight_asc">Net Weight: Lightest</option>
            <option value="weight_desc">Net Weight: Heaviest</option>
          </NativeSelect>
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {filtersOpen ? (
        <div className="border border-border bg-card p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          <div>
            <label className="block text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
              Search Design / Name
            </label>
            <Input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. LT0017, Watch..."
              className="h-10 text-xs"
            />
          </div>

          {!hideCategoryFilter ? (
            <div>
              <label className="block text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
                Category
              </label>
              <NativeSelect
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="text-xs"
              >
                <option value="">All Categories</option>
                {categories
                  .filter((c) => c.name.toLowerCase() !== "test")
                  .map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name} ({c.product_count ?? 0})
                    </option>
                  ))}
              </NativeSelect>
            </div>
          ) : null}

          <div>
            <label className="block text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
              Gold Purity
            </label>
            <NativeSelect
              value={selectedPurity}
              onChange={(e) => setSelectedPurity(e.target.value)}
              className="text-xs"
            >
              <option value="">All Purities</option>
              {purities.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </NativeSelect>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
              Net Weight Range
            </label>
            <NativeSelect
              value={weightBand}
              onChange={(e) =>
                setWeightBand(
                  e.target.value as "all" | "light" | "medium" | "heavy"
                )
              }
              className="text-xs"
            >
              <option value="all">Any Weight</option>
              <option value="light">Under 25 g</option>
              <option value="medium">25 g – 200 g</option>
              <option value="heavy">Above 200 g</option>
            </NativeSelect>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-[0.16em] text-muted-foreground mb-2">
              Metal &amp; Budget
            </label>
            <div className="space-y-2">
              <NativeSelect
                value={selectedMetal}
                onChange={(e) => setSelectedMetal(e.target.value)}
                className="text-xs"
              >
                <option value="">All Metal Tones</option>
                {metalTypes.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </NativeSelect>
              {hasAnyPricedItem ? (
                <>
                  <Input
                    type="number"
                    min={0}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                    placeholder={`Max price (${currencySymbol})`}
                    className="h-9 text-xs"
                  />
                  <label className="flex items-center gap-2 text-xs text-foreground cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pricedOnly}
                      onChange={(e) => setPricedOnly(e.target.checked)}
                      className="accent-primary"
                    />
                    Ready-priced items only
                  </label>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}

      {/* Active Filter Chips */}
      {activeChips.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1.5 border border-border bg-surface px-3 py-1 text-[11px] uppercase tracking-wider text-foreground hover:border-primary cursor-pointer"
            >
              {chip.label}
              <X className="h-3 w-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs uppercase tracking-wider text-gold-deep hover:text-primary ml-2 cursor-pointer"
          >
            Clear all
          </button>
        </div>
      ) : null}

      {/* Product Grid */}
      {filteredDesigns.length === 0 ? (
        <div className="border border-border bg-card py-20 px-6 text-center space-y-4">
          <p className="font-serif text-2xl text-foreground">
            No jewellery designs match your selection
          </p>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Try clearing one or more filters, or explore our full atelier
            collection.
          </p>
          <Button type="button" variant="outline" onClick={resetFilters}>
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredDesigns.map((design) => (
            <ProductCard
              key={design.id}
              design={design}
              currencySymbol={currencySymbol}
            />
          ))}
        </div>
      )}
    </div>
  );
}
