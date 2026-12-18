"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Link2,
  Loader2,
  Plus,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function isValidPreviewUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("/")
  );
}

function isCloudinaryUrl(url: string): boolean {
  return url.includes("res.cloudinary.com/");
}

async function uploadImageFile(file: File, folder: string): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folder);

  const response = await fetch("/api/admin/upload", {
    method: "POST",
    body: formData,
  });

  const payload = (await response.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };

  if (!response.ok || !payload.url) {
    throw new Error(payload.error || "Failed to upload image.");
  }

  return payload.url;
}

type ImageUploaderProps = {
  id: string;
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  folder?: string;
  placeholder?: string;
  required?: boolean;
  fit?: "cover" | "contain";
  error?: string;
  hint?: string;
};

export function ImageUploader({
  id,
  label,
  value,
  onChange,
  folder = "general",
  placeholder = "https://example.com/jewellery-photo.jpg",
  required = false,
  fit = "cover",
  error,
  hint,
}: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [urlInputOpen, setUrlInputOpen] = useState(false);
  const [lastUpload, setLastUpload] = useState<{
    url: string;
    name: string;
  } | null>(null);

  const trimmedValue = value.trim();
  const previewUrl = isValidPreviewUrl(trimmedValue) ? trimmedValue : null;
  const isUploadedAsset = Boolean(
    previewUrl &&
      (isCloudinaryUrl(trimmedValue) || trimmedValue === lastUpload?.url),
  );
  const uploadedFileName =
    trimmedValue === lastUpload?.url ? lastUpload.name : null;

  // Uploaded assets never expose an editable URL input; external URLs remain editable when needed.
  const showUrlInput =
    !isUploadedAsset && (urlInputOpen || Boolean(trimmedValue));

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    setIsUploading(true);
    try {
      const uploadedUrl = await uploadImageFile(file, folder);
      setLastUpload({ url: uploadedUrl, name: file.name });
      setUrlInputOpen(false);
      onChange(uploadedUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Could not upload image.",
      );
    } finally {
      setIsUploading(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  }

  return (
    <div className="space-y-2.5 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <Label htmlFor={showUrlInput ? id : undefined}>
          {label}
          {required ? " *" : ""}
        </Label>
        {hint ? (
          <span className="text-[11px] text-muted-foreground text-pretty">
            {hint}
          </span>
        ) : null}
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const droppedFile = e.dataTransfer.files[0];
          void handleFile(droppedFile);
        }}
        className={`@container rounded-lg border border-dashed p-3.5 transition-colors ${
          isDragging
            ? "border-primary bg-muted/80"
            : "border-border bg-muted/30"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />

        <div className="flex flex-col @sm:flex-row @sm:items-center gap-3.5">
          <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md border border-border bg-card flex items-center justify-center">
            {previewUrl ? (
              <Image
                src={previewUrl}
                alt={label}
                fill
                unoptimized
                sizes="80px"
                className={
                  fit === "contain" ? "object-contain p-1.5" : "object-cover"
                }
              />
            ) : (
              <ImagePlus className="h-5 w-5 text-muted-foreground" />
            )}
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            {isUploadedAsset ? (
              <div className="flex items-center gap-1.5 text-xs font-medium text-success-fg">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {uploadedFileName
                    ? `Image uploaded: ${uploadedFileName}`
                    : "Image uploaded successfully"}
                </span>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isUploading}
                className="max-w-full whitespace-normal h-auto min-h-9 py-1.5"
                onClick={() => inputRef.current?.click()}
              >
                {isUploading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <UploadCloud className="h-3.5 w-3.5 shrink-0" />
                    {previewUrl ? "Replace Image" : "Upload Image"}
                  </>
                )}
              </Button>

              {trimmedValue ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={isUploading}
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => {
                    setUploadError(null);
                    setLastUpload(null);
                    setUrlInputOpen(false);
                    onChange("");
                  }}
                >
                  <Trash2 className="h-3.5 w-3.5 shrink-0" />
                  Clear
                </Button>
              ) : null}

              {!isUploadedAsset && !showUrlInput ? (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={isUploading}
                  className="text-muted-foreground max-w-full whitespace-normal h-auto min-h-9 py-1.5 px-2.5"
                  onClick={() => setUrlInputOpen(true)}
                >
                  <Link2 className="h-3.5 w-3.5 shrink-0" />
                  Paste external URL
                </Button>
              ) : null}
            </div>

            <p className="text-[11px] leading-relaxed text-pretty text-muted-foreground">
              {isUploadedAsset
                ? "Replace with another file or clear to upload/link a different image."
                : "Drag & drop an image here or select JPG, PNG, WebP, or AVIF (max 10 MB)."}
            </p>
          </div>
        </div>
      </div>

      {showUrlInput ? (
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              id={id}
              type="url"
              value={value}
              onChange={(e) => {
                setUploadError(null);
                onChange(e.target.value);
              }}
              placeholder={placeholder}
              className="pl-8 text-xs font-mono"
            />
          </div>
          {!trimmedValue ? (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setUrlInputOpen(false)}
            >
              Hide
            </Button>
          ) : null}
        </div>
      ) : null}

      {uploadError || error ? (
        <p className="flex items-start gap-1.5 text-xs text-destructive">
          <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
          <span>{uploadError ?? error}</span>
        </p>
      ) : null}
    </div>
  );
}

type GalleryUploaderProps = {
  id: string;
  label: string;
  urls: string[];
  onChange: (nextUrls: string[]) => void;
  folder?: string;
};

export function GalleryUploader({
  id,
  label,
  urls,
  onChange,
  folder = "products/gallery",
}: GalleryUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [urlDraft, setUrlDraft] = useState("");
  const [urlInputOpen, setUrlInputOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return;
    setUploadError(null);
    setIsUploading(true);

    const files = Array.from(fileList);
    const results = await Promise.allSettled(
      files.map((file) => uploadImageFile(file, folder)),
    );

    const uploadedUrls: string[] = [];
    const failures: string[] = [];

    for (const res of results) {
      if (res.status === "fulfilled") {
        uploadedUrls.push(res.value);
      } else {
        failures.push(
          res.reason instanceof Error ? res.reason.message : "Upload failed.",
        );
      }
    }

    if (uploadedUrls.length > 0) {
      const merged = Array.from(new Set([...urls, ...uploadedUrls]));
      onChange(merged);
    }

    if (failures.length > 0) {
      setUploadError(failures[0]);
    }

    setIsUploading(false);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  }

  function addDraftUrl() {
    const trimmed = urlDraft.trim();
    if (!trimmed) return;
    if (!isValidPreviewUrl(trimmed) || trimmed.startsWith("/")) {
      setUploadError("Please enter a valid http:// or https:// image URL.");
      return;
    }
    setUploadError(null);
    if (!urls.includes(trimmed)) {
      onChange([...urls, trimmed]);
    }
    setUrlDraft("");
    setUrlInputOpen(false);
  }

  function removeAt(index: number) {
    onChange(urls.filter((_, idx) => idx !== index));
  }

  return (
    <div className="space-y-3 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label htmlFor={urlInputOpen ? id : undefined}>{label}</Label>
        <span className="text-[11px] text-muted-foreground">
          {urls.length} {urls.length === 1 ? "photo" : "photos"}
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`@container rounded-lg border border-dashed p-3.5 transition-colors ${
          isDragging
            ? "border-primary bg-muted/80"
            : "border-border bg-muted/30"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
          className="hidden"
          onChange={(e) => void handleFiles(e.target.files)}
        />

        <div className="flex flex-col @sm:flex-row @sm:items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground text-pretty">
            Drop multiple gallery photos here or select several files at once.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isUploading}
              className="max-w-full whitespace-normal h-auto min-h-9 py-1.5"
              onClick={() => inputRef.current?.click()}
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />
                  Uploading...
                </>
              ) : (
                <>
                  <UploadCloud className="h-3.5 w-3.5 shrink-0" />
                  Upload Gallery Photos
                </>
              )}
            </Button>

            {!urlInputOpen ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={isUploading}
                className="text-muted-foreground max-w-full whitespace-normal h-auto min-h-9 py-1.5 px-2.5"
                onClick={() => setUrlInputOpen(true)}
              >
                <Link2 className="h-3.5 w-3.5 shrink-0" />
                Add by URL
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      {urls.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
          {urls.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative aspect-square overflow-hidden rounded-md border border-border bg-card"
            >
              {isValidPreviewUrl(url) ? (
                <Image
                  src={url}
                  alt={`Gallery preview ${idx + 1}`}
                  fill
                  unoptimized
                  sizes="140px"
                  className="object-cover"
                />
              ) : null}
              <button
                type="button"
                aria-label={`Remove gallery image ${idx + 1}`}
                onClick={() => removeAt(idx)}
                className="absolute right-1.5 top-1.5 rounded-md bg-background/90 p-1.5 text-foreground shadow-sm border border-border hover:bg-destructive hover:text-destructive-foreground transition-colors cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {urlInputOpen ? (
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Link2 className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              id={id}
              type="url"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addDraftUrl();
                }
              }}
              placeholder="Paste external image URL..."
              className="pl-8 text-xs font-mono"
            />
          </div>
          <Button type="button" variant="outline" size="sm" onClick={addDraftUrl}>
            <Plus className="h-3.5 w-3.5" />
            Add
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setUrlDraft("");
              setUrlInputOpen(false);
            }}
          >
            Cancel
          </Button>
        </div>
      ) : null}

      {uploadError ? (
        <p className="flex items-start gap-1.5 text-xs text-destructive">
          <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
          <span>{uploadError}</span>
        </p>
      ) : null}
    </div>
  );
}
