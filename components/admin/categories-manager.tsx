"use client";

import React, { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Edit, Plus, Save, Trash2 } from "lucide-react";
import type { Category } from "@/lib/types";
import {
  createCategoryAction,
  deleteCategoryAction,
  updateCategoryAction,
} from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { ConfirmDialog } from "@/components/ui/alert-dialog";
import { ImageUploader } from "@/components/admin/image-uploader";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function CategoriesManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [isFeatured, setIsFeatured] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const isUnchangedEdit = editing
    ? name.trim() === editing.name.trim() &&
      description.trim() === (editing.description ?? "").trim() &&
      imageUrl.trim() === (editing.image_url ?? "").trim() &&
      Number(sortOrder) === editing.sort_order &&
      isFeatured === editing.is_featured
    : false;

  function startEdit(cat: Category) {
    setEditing(cat);
    setName(cat.name);
    setDescription(cat.description ?? "");
    setImageUrl(cat.image_url ?? "");
    setSortOrder(cat.sort_order);
    setIsFeatured(cat.is_featured);
    setFeedback(null);
  }

  function resetForm() {
    setEditing(null);
    setName("");
    setDescription("");
    setImageUrl("");
    setSortOrder(0);
    setIsFeatured(false);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const payload = {
        name,
        description: description || null,
        image_url: imageUrl || null,
        sort_order: Number(sortOrder),
        is_featured: isFeatured,
      };
      const res = editing
        ? await updateCategoryAction(editing.id, payload)
        : await createCategoryAction(payload);
      setFeedback(res.message);
      if (res.ok) {
        resetForm();
        router.refresh();
      }
    });
  }

  function handleConfirmDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      await deleteCategoryAction(deleteTarget.id);
      setDeleteTarget(null);
      router.refresh();
    });
  }

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-4 min-w-0 rounded-lg border border-border bg-card p-5 sm:p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-foreground">
            {editing ? `Edit Category: ${editing.name}` : "Add New Category"}
          </h2>

          {feedback ? (
            <p className="text-xs text-foreground bg-muted px-3 py-2 rounded">
              {feedback}
            </p>
          ) : null}

          <div className="space-y-1.5">
            <Label htmlFor="cat-name">Category Name *</Label>
            <Input
              id="cat-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. BRIDAL HERITAGE"
            />
          </div>

          <ImageUploader
            id="cat-img"
            label="Cover Image"
            folder="categories"
            value={imageUrl}
            onChange={setImageUrl}
          />

          <div className="space-y-1.5">
            <Label htmlFor="cat-desc">Description</Label>
            <Input
              id="cat-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4 items-center">
            <div className="space-y-1.5">
              <Label htmlFor="cat-sort">Sort Order</Label>
              <Input
                id="cat-sort"
                type="number"
                min={0}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
              />
            </div>
            <div className="flex items-center gap-2.5 pt-5">
              <Switch
                id="cat-featured"
                checked={isFeatured}
                onCheckedChange={setIsFeatured}
              />
              <Label
                htmlFor="cat-featured"
                className="normal-case tracking-normal text-xs font-normal text-foreground cursor-pointer"
              >
                Featured
              </Label>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            {editing ? (
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                className="flex-1"
              >
                Cancel
              </Button>
            ) : null}
            <Button
              type="submit"
              disabled={isPending || isUnchangedEdit}
              className="flex-1"
            >
              {editing ? (
                <Save className="h-4 w-4" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              {editing ? "Update" : "Create"}
            </Button>
          </div>
        </form>

        <div className="lg:col-span-8 min-w-0 rounded-lg border border-border bg-card overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Name &amp; Slug</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Featured</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((cat) => (
                <TableRow key={cat.id}>
                  <TableCell className="font-mono text-xs text-muted-foreground">
                    #{cat.id}
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-foreground">{cat.name}</p>
                    <p className="font-mono text-xs text-muted-foreground">
                      /{cat.slug}
                    </p>
                  </TableCell>
                  <TableCell className="font-mono text-xs">
                    {cat.product_count ?? 0}
                  </TableCell>
                  <TableCell>
                    {cat.is_featured ? (
                      <Badge variant="gold">Featured</Badge>
                    ) : (
                      <Badge variant="outline">Standard</Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(cat)}
                        className="rounded-md border border-border px-2.5 py-1 text-xs text-foreground hover:bg-muted inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Edit className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(cat)}
                        className="rounded-md border border-danger-border px-2 py-1 text-xs text-danger-fg hover:bg-danger-bg cursor-pointer"
                        aria-label={`Delete ${cat.name}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={
          deleteTarget ? `Delete "${deleteTarget.name}"?` : "Delete Category"
        }
        description="Products assigned to this category will remain in the catalogue as unassigned."
        confirmLabel="Delete Category"
        pending={isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
