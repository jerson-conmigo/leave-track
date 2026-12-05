"use client";

import { Loader2, Trash2, Upload } from "lucide-react";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import { removePhotoAction, uploadPhotoAction } from "@/app/(app)/profile/actions";
import { UserAvatar } from "@/components/layout/user-avatar";
import { Button } from "@/components/ui/button";

const MAX_BYTES = 512 * 1024;

/**
 * TASK-045 (AC5) — upload, replace or remove a profile photo. Used on Profile (your own) and in
 * HR's per-person dialog on /users. The server checks the type from the content and the size;
 * the checks here only save a round trip.
 */
export function PhotoControl({
  userId,
  name,
  photoVersion,
  own,
}: {
  userId: string;
  name: string;
  photoVersion: string | null;
  /** Your own photo (wording: "your" vs the person's name). */
  own: boolean;
}) {
  const inputId = useId();
  const hintId = useId();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<"upload" | "remove" | null>(null);
  const [error, setError] = useState<string | null>(null);
  // Label in name (WCAG 2.5.3): the accessible name starts with the visible text.
  const named = (visible: string) => (own ? visible : `${visible}: ${name}`);

  async function upload(file: File) {
    setError(null);
    if (file.size > MAX_BYTES) {
      setError("Choose an image of 512 KB or less.");
      return;
    }
    const form = new FormData();
    form.set("file", file);
    setBusy("upload");
    const r = await uploadPhotoAction(userId, form);
    setBusy(null);
    if (input.current) input.current.value = "";
    if (r.success) toast.success("Photo saved");
    else setError(r.error.message);
  }

  async function remove() {
    setError(null);
    setBusy("remove");
    const r = await removePhotoAction(userId);
    setBusy(null);
    if (r.success) toast.success("Photo removed");
    else setError(r.error.message);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <UserAvatar
        userId={userId}
        name={name}
        photoVersion={photoVersion}
        label={photoVersion ? `${own ? "Your" : `${name}'s`} photo` : `${name}'s initials`}
        className="size-16"
        fallbackClassName="text-lg"
      />
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <input
            ref={input}
            id={inputId}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            // The visible button opens it: keep this one out of the tab order and the a11y tree.
            tabIndex={-1}
            aria-hidden
            aria-describedby={hintId}
            disabled={busy !== null}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void upload(file);
            }}
          />
          <Button
            type="button"
            variant="outline"
            className="min-h-11 md:min-h-9"
            disabled={busy !== null}
            onClick={() => input.current?.click()}
            aria-label={named(photoVersion ? "Replace photo" : "Upload photo")}
            aria-describedby={hintId}
          >
            {busy === "upload" ? (
              <Loader2 className="animate-spin" aria-hidden />
            ) : (
              <Upload aria-hidden />
            )}
            {photoVersion ? "Replace photo" : "Upload photo"}
          </Button>
          {photoVersion ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-11 md:min-h-9"
              disabled={busy !== null}
              onClick={remove}
              aria-label={named("Remove photo")}
            >
              {busy === "remove" ? (
                <Loader2 className="animate-spin" aria-hidden />
              ) : (
                <Trash2 aria-hidden />
              )}
              Remove photo
            </Button>
          ) : null}
        </div>
        <p id={hintId} className="text-xs text-muted-foreground">
          PNG, JPEG or WebP, up to 512 KB.
        </p>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
