import {
  API_KEY_HEADER,
  MAX_UPLOAD_BYTES,
  SUPPORTED_MIME_TYPES,
} from "./constants";
import type {
  ApiErrorBody,
  ApiErrorCode,
  AppConfig,
  Locale,
  Market,
  ProviderId,
  QuoteReport,
} from "./types";

/** Browser-side API client. Never logs request headers or keys. */

export class ApiClientError extends Error {
  readonly code: ApiErrorCode | "network";
  readonly detail?: string;

  constructor(code: ApiErrorCode | "network", detail?: string) {
    super(code);
    this.name = "ApiClientError";
    this.code = code;
    this.detail = detail;
  }
}

export async function fetchConfig(): Promise<AppConfig> {
  const fallback: AppConfig = {
    serverProviders: [],
    models: { claude: "", gemini: "" },
  };
  try {
    const res = await fetch("/api/config", {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      void res.body?.cancel();
      return fallback;
    }
    const data = (await res.json()) as Partial<AppConfig>;
    return {
      serverProviders: Array.isArray(data.serverProviders)
        ? data.serverProviders
        : [],
      models: { ...fallback.models, ...(data.models ?? {}) },
    };
  } catch {
    return fallback;
  }
}

export interface AnalyzeParams {
  input: { kind: "file"; file: File } | { kind: "text"; text: string };
  locale: Locale;
  market: Market;
  provider: ProviderId;
  apiKey?: string;
  signal?: AbortSignal;
}

export async function analyzeQuote(params: AnalyzeParams): Promise<QuoteReport> {
  const form = new FormData();
  if (params.input.kind === "file") {
    form.set("file", params.input.file, params.input.file.name);
  } else {
    form.set("text", params.input.text);
  }
  form.set("locale", params.locale);
  form.set("market", params.market);
  form.set("provider", params.provider);

  const headers: Record<string, string> = {};
  if (params.apiKey) headers[API_KEY_HEADER] = params.apiKey;

  let res: Response;
  try {
    res = await fetch("/api/analyze", {
      method: "POST",
      body: form,
      headers,
      signal: params.signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiClientError("network");
  }

  if (!res.ok) {
    let code: ApiErrorCode = "UNKNOWN";
    let detail: string | undefined;
    try {
      const body = (await res.json()) as Partial<ApiErrorBody>;
      if (body.error?.code) code = body.error.code;
      detail = body.error?.detail;
    } catch {
      if (res.status === 413) code = "FILE_TOO_LARGE";
      else if (res.status === 429) code = "TOO_MANY_REQUESTS";
      else if (res.status === 504 || res.status === 408) code = "TIMEOUT";
    }
    throw new ApiClientError(code, detail);
  }

  try {
    return (await res.json()) as QuoteReport;
  } catch {
    throw new ApiClientError("BAD_RESPONSE");
  }
}

// ---------------------------------------------------------------------------
// Image preparation
// ---------------------------------------------------------------------------

const MAX_LONG_EDGE = 2400;
const TARGET_LONG_EDGE = 2000;

export interface PreparedFile {
  file: File;
  compressed: boolean;
}

function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(file);
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image"));
    };
    img.src = url;
  });
}

function toBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

/**
 * Validates a chosen file and downsizes oversized images in the browser.
 * Throws ApiClientError("FILE_TOO_LARGE" | "UNSUPPORTED_TYPE").
 */
export async function prepareFile(file: File): Promise<PreparedFile> {
  const type = file.type as (typeof SUPPORTED_MIME_TYPES)[number];
  if (!SUPPORTED_MIME_TYPES.includes(type)) {
    throw new ApiClientError("UNSUPPORTED_TYPE");
  }
  if (type === "application/pdf") {
    if (file.size > MAX_UPLOAD_BYTES) throw new ApiClientError("FILE_TOO_LARGE");
    return { file, compressed: false };
  }

  let bitmap: ImageBitmap | HTMLImageElement;
  try {
    bitmap = await loadBitmap(file);
  } catch {
    // Cannot decode: send as-is if it fits.
    if (file.size > MAX_UPLOAD_BYTES) throw new ApiClientError("FILE_TOO_LARGE");
    return { file, compressed: false };
  }
  const width = "naturalWidth" in bitmap ? bitmap.naturalWidth : bitmap.width;
  const height = "naturalHeight" in bitmap ? bitmap.naturalHeight : bitmap.height;
  const longEdge = Math.max(width, height);

  if (file.size <= MAX_UPLOAD_BYTES && longEdge <= MAX_LONG_EDGE) {
    if ("close" in bitmap) bitmap.close();
    return { file, compressed: false };
  }

  let edge = Math.min(longEdge, TARGET_LONG_EDGE);
  let quality = 0.85;
  for (let attempt = 0; attempt < 4; attempt++) {
    const scale = edge / longEdge;
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) break;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await toBlob(canvas, quality);
    if (blob && blob.size <= MAX_UPLOAD_BYTES) {
      if ("close" in bitmap) bitmap.close();
      const name = file.name.replace(/\.[^.]+$/, "") + ".jpg";
      return {
        file: new File([blob], name, { type: "image/jpeg" }),
        compressed: true,
      };
    }
    edge = Math.round(edge * 0.75);
    quality = 0.8;
  }
  if ("close" in bitmap) bitmap.close();
  throw new ApiClientError("FILE_TOO_LARGE");
}
