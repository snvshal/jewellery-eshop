import { NextResponse } from "next/server";
import { getAdminSession, hasAdminRole } from "@/lib/auth";
import {
  getCloudinaryConfig,
  sanitizeCloudinaryFolder,
  signCloudinaryUploadParams,
} from "@/lib/cloudinary";

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
  "image/svg+xml",
]);

type CloudinaryUploadResponse = {
  secure_url?: string;
  public_id?: string;
  width?: number;
  height?: number;
  bytes?: number;
  format?: string;
  error?: { message?: string };
};

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!hasAdminRole(session)) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in to the admin console first." },
      { status: 401 },
    );
  }

  const config = getCloudinaryConfig();
  if (!config) {
    console.error(
      "Upload aborted: CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, or CLOUDINARY_API_SECRET missing."
    );
    return NextResponse.json(
      {
        error:
          "Image upload service is currently unavailable. Please paste an image URL instead.",
      },
      { status: 503 },
    );
  }

  let incomingForm: FormData;
  try {
    incomingForm = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Invalid upload payload. Expected multipart/form-data." },
      { status: 400 },
    );
  }

  const file = incomingForm.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json(
      { error: "Please select an image file to upload." },
      { status: 400 },
    );
  }

  if (!ALLOWED_MIME_TYPES.has(file.type.toLowerCase())) {
    return NextResponse.json(
      {
        error:
          "Unsupported file format. Please upload JPG, PNG, WebP, AVIF, GIF, or SVG.",
      },
      { status: 400 },
    );
  }

  if (file.size > MAX_FILE_BYTES) {
    return NextResponse.json(
      { error: "Image exceeds the 10 MB upload limit." },
      { status: 400 },
    );
  }

  const folderRaw = incomingForm.get("folder");
  const subFolder = sanitizeCloudinaryFolder(
    typeof folderRaw === "string" ? folderRaw : null,
  );
  const folder = subFolder
    ? `${config.baseFolder}/${subFolder}`
    : config.baseFolder;
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signature = signCloudinaryUploadParams(
    { folder, timestamp },
    config.apiSecret,
  );

  const outboundForm = new FormData();
  outboundForm.append("file", file);
  outboundForm.append("api_key", config.apiKey);
  outboundForm.append("timestamp", timestamp);
  outboundForm.append("folder", folder);
  outboundForm.append("signature", signature);

  let response: Response;
  try {
    response = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`,
      {
        method: "POST",
        body: outboundForm,
      },
    );
  } catch {
    return NextResponse.json(
      { error: "Could not reach image upload service. Please try again." },
      { status: 502 },
    );
  }

  const payload = (await response
    .json()
    .catch(() => ({}))) as CloudinaryUploadResponse;

  if (!response.ok || !payload.secure_url) {
    console.error("Image upload failed:", payload.error?.message);
    return NextResponse.json(
      {
        error: "Image upload failed. Please try again or paste an image URL.",
      },
      { status: response.status >= 400 ? response.status : 502 },
    );
  }

  return NextResponse.json({
    url: payload.secure_url,
    publicId: payload.public_id ?? null,
    width: payload.width ?? null,
    height: payload.height ?? null,
    bytes: payload.bytes ?? null,
    format: payload.format ?? null,
  });
}
