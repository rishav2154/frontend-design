import { useEffect, useState, type ImgHTMLAttributes } from "react";
import { API_BASE } from "@/lib/api";

function privatePhotoPath(source: string) {
  try {
    const parsed = new URL(source, window.location.origin);
    return /^\/api\/customer-photos\/[a-f0-9-]{36}\.(?:jpg|png|webp|gif|avif)$/.test(parsed.pathname)
      ? parsed.pathname : null;
  } catch {
    return null;
  }
}

export function fetchOrderPhoto(source: string, signal?: AbortSignal) {
  const path = privatePhotoPath(source);
  if (!path) return fetch(source, { signal });
  const target = new URL(path, new URL(API_BASE, window.location.origin));
  const token = localStorage.getItem("token");
  return fetch(target, {
    headers: token ? { Authorization: "Bearer " + token } : undefined,
    signal,
    redirect: "error",
    credentials: "omit",
    cache: "no-store",
  });
}

export async function downloadOrderPhoto(source: string, name: string) {
  const response = await fetchOrderPhoto(source);
  if (!response.ok) throw new Error("Photo download failed");
  const blob = await response.blob();
  if (!blob.size) throw new Error("Photo download failed");
  const type = blob.type.split(";")[0];
  const extension = new Map([
    ["image/jpeg", "jpg"], ["image/png", "png"], ["image/webp", "webp"],
    ["image/gif", "gif"], ["image/avif", "avif"],
  ]).get(type) ?? "bin";
  const filename = name.replace(/[^a-z0-9-]+/gi, "-").slice(0, 120) || "order-photo";
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename + "." + extension;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export function OrderPhoto({ src, ...props }: ImgHTMLAttributes<HTMLImageElement> & { src: string }) {
  const [photo, setPhoto] = useState<{ source: string; preview: string }>();
  const protectedPhoto = Boolean(privatePhotoPath(src));
  useEffect(() => {
    if (!protectedPhoto) return;
    const controller = new AbortController();
    let preview: string | undefined;
    void (async () => {
      try {
        const response = await fetchOrderPhoto(src, controller.signal);
        if (!response.ok) return;
        const file = await response.blob();
        if (controller.signal.aborted) return;
        preview = URL.createObjectURL(file);
        setPhoto({ source: src, preview });
      } catch {
        // Keep the existing placeholder while access is unavailable.
      }
    })();
    return () => {
      controller.abort();
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [protectedPhoto, src]);

  return <img {...props} src={protectedPhoto ? (photo?.source === src ? photo.preview : "/placeholder.svg") : src} />;
}
