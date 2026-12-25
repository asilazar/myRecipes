"use client";

import { useState } from "react";

// Phone photos are often several MB, more than the server accepts in one
// form post. Before the form is sent, shrink the chosen picture in the
// browser to a JPEG no wider or taller than MAX_SIDE, and put it back in
// the input in place of the original.
const MAX_SIDE = 1600;
const QUALITY = 0.85;

async function shrink(file: File): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  if (scale === 1 && file.size < 900_000 && file.type === "image/jpeg") {
    bitmap.close();
    return file;
  }
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const ctx = canvas.getContext("2d");
  if (!ctx) return file;
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob: Blob | null = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", QUALITY),
  );
  if (!blob) return file;
  const base = file.name.replace(/\.[^.]+$/, "") || "photo";
  return new File([blob], `${base}.jpg`, { type: "image/jpeg" });
}

export default function PhotoInput({ name, busyLabel }: { name: string; busyLabel: string }) {
  const [busy, setBusy] = useState(false);

  async function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const small = await shrink(file);
      if (small !== file) {
        const dt = new DataTransfer();
        dt.items.add(small);
        input.files = dt.files;
      }
    } catch {
      // If the browser can't read the picture, keep the original file.
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <input name={name} type="file" accept="image/*" className="block text-sm" onChange={onChange} />
      {busy && <p className="text-xs text-stone-600 mt-1">{busyLabel}</p>}
    </>
  );
}
