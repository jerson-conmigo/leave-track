import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * TASK-045 — a person's profile photo, or their initials when there's none (or it fails to load).
 * `photoVersion` (the photo's updatedAt) busts the private cache after a change. Decorative by
 * default (the name is shown next to it); pass `label` where the avatar stands alone.
 */
export function UserAvatar({
  userId,
  name,
  photoVersion,
  label,
  className,
  fallbackClassName,
}: {
  userId: string;
  name: string;
  photoVersion?: string | null;
  label?: string;
  className?: string;
  fallbackClassName?: string;
}) {
  return (
    <Avatar
      className={cn("size-8", className)}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {photoVersion ? (
        <AvatarImage
          src={`/api/users/${userId}/photo?v=${encodeURIComponent(photoVersion)}`}
          alt=""
          className="object-cover"
        />
      ) : null}
      <AvatarFallback
        className={cn("bg-accent text-xs font-semibold text-accent-foreground", fallbackClassName)}
      >
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  );
}
