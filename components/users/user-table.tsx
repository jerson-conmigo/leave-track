"use client";

import { CircleAlert, EllipsisVertical, Loader2, UserPlus, Users } from "lucide-react";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";
import {
  createUserAction,
  deactivateUserAction,
  reactivateUserAction,
  updateUserAction,
} from "@/app/(app)/users/actions";
import { UserAvatar } from "@/components/layout/user-avatar";
import { PhotoControl } from "@/components/profile/photo-control";
import { EmptyState } from "@/components/leave/empty-state";
import { SortableTable, type Column } from "@/components/table/sortable-table";
import type { TableNav } from "@/components/table/table-nav";
import { MfaResetDialog } from "@/components/users/mfa-reset-dialog";
import { NameOverrideDialog } from "@/components/users/name-override-dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect } from "@/components/ui/native-select";
import { ROLE_LABEL } from "@/lib/auth/roles";
import { ROLES, type Role } from "@/lib/data/types";
import type { UserAdminView } from "@/lib/users/types";

type Open =
  | { kind: "add" }
  | { kind: "edit"; user: UserAdminView }
  | { kind: "deactivate"; user: UserAdminView }
  | { kind: "name"; user: UserAdminView } // TASK-045
  | { kind: "photo"; user: UserAdminView } // TASK-045
  | { kind: "mfa"; user: UserAdminView }; // TASK-064

/**
 * TASK-083 — one actions menu per person (it replaces the row of buttons). Every item keeps the
 * rule it had: no changing your own name, role or active state; reset two-step only for people
 * who can sign in. Choosing an item opens its dialog, and focus returns to this menu button when
 * the dialog closes (so the menu itself must not take focus back).
 */
function UserActionsMenu({
  user: u,
  isSelf,
  canResetMfa,
  busy,
  reactivating,
  onOpen,
  onReactivate,
}: {
  user: UserAdminView;
  isSelf: boolean;
  canResetMfa: boolean;
  busy: boolean;
  reactivating: boolean;
  onOpen: (trigger: HTMLElement | null, open: Open) => void;
  onReactivate: () => void;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const chosen = useRef(false);
  const choose = (open: Open) => {
    chosen.current = true;
    onOpen(button.current, open);
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          ref={button}
          variant="outline"
          size="icon"
          className="size-11 md:size-8"
          aria-label={`Actions for ${u.name}`}
        >
          {reactivating ? (
            <Loader2 className="animate-spin" aria-hidden />
          ) : (
            <EllipsisVertical aria-hidden />
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        onCloseAutoFocus={(event) => {
          if (chosen.current) {
            event.preventDefault(); // the dialog that opened takes focus, and gives it back here
            chosen.current = false;
          }
        }}
      >
        {u.isActive ? (
          <>
            <DropdownMenuItem onSelect={() => choose({ kind: "edit", user: u })}>
              Edit
            </DropdownMenuItem>
            {!isSelf ? (
              <DropdownMenuItem onSelect={() => choose({ kind: "name", user: u })}>
                Change name
              </DropdownMenuItem>
            ) : null}
            <DropdownMenuItem onSelect={() => choose({ kind: "photo", user: u })}>
              Photo
            </DropdownMenuItem>
            {canResetMfa && !isSelf ? (
              <DropdownMenuItem onSelect={() => choose({ kind: "mfa", user: u })}>
                Reset two-step
              </DropdownMenuItem>
            ) : null}
            {!isSelf ? (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive focus:text-destructive"
                  onSelect={() => choose({ kind: "deactivate", user: u })}
                >
                  Deactivate
                </DropdownMenuItem>
              </>
            ) : null}
          </>
        ) : (
          <DropdownMenuItem disabled={busy} onSelect={onReactivate}>
            Reactivate
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * TASK-043 (HR Admin) — people, active first (TASK-073: one numbered page): role, manager, status and whether they can
 * sign in yet. Add, edit (role and manager — never your own role), deactivate (moving their
 * reports, D3) and reactivate. Nobody is deleted.
 */
export function UserTable({
  users,
  managers,
  nav,
  sessionUserId,
  realSignIn,
  photos = {},
}: {
  users: UserAdminView[];
  /** Every active manager or HR Admin, whatever page is shown. */
  managers: UserAdminView[];
  nav: TableNav;
  sessionUserId: string;
  /** Real sign-in (Supabase): new people need an invite (D1). */
  realSignIn: boolean;
  /** TASK-045: user id → photo version, for people who have one. */
  photos?: Record<string, string>;
}) {
  const [open, setOpen] = useState<Open | null>(null);
  const [trigger, setTrigger] = useState<HTMLElement | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const openWith = (e: React.MouseEvent<HTMLElement>, o: Open) => {
    setTrigger(e.currentTarget);
    setOpen(o);
  };

  async function reactivate(u: UserAdminView) {
    setBusy(u.id);
    const r = await reactivateUserAction(u.id);
    setBusy(null);
    if (r.success) toast.success(`${u.name} reactivated`);
    else toast.error(r.error.message);
  }

  const reportsText = (u: UserAdminView) =>
    u.activeReports > 0
      ? `Manages ${u.activeReports} ${u.activeReports === 1 ? "person" : "people"}`
      : null;

  const identity = (u: UserAdminView) => (
    <div className="flex min-w-0 items-start gap-3">
      <UserAvatar
        userId={u.id}
        name={u.name}
        photoVersion={photos[u.id] ?? null}
        className="mt-0.5 size-10 shrink-0"
      />
      <div className="min-w-0">
        <p className="font-medium">
          {u.name}
          {u.id === sessionUserId ? <span className="text-muted-foreground"> (you)</span> : null}
        </p>
        <p className="text-sm break-all text-muted-foreground">{u.email}</p>
      </div>
    </div>
  );

  const statusAndActions = (u: UserAdminView) => (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant={u.isActive ? "secondary" : "outline"}>
        {u.isActive ? "Active" : "Deactivated"}
      </Badge>
      {!u.linked ? <Badge variant="outline">Invite pending</Badge> : null}
      <UserActionsMenu
        user={u}
        isSelf={u.id === sessionUserId}
        canResetMfa={realSignIn && u.linked}
        busy={busy !== null}
        reactivating={busy === u.id}
        onOpen={(trigger, o) => {
          setTrigger(trigger);
          setOpen(o);
        }}
        onReactivate={() => reactivate(u)}
      />
    </div>
  );

  const columns: Column<UserAdminView>[] = [
    { id: "name", header: "Name", className: "whitespace-normal align-top", cell: identity },
    {
      id: "role",
      header: "Role",
      className: "align-top",
      cell: (u) => (
        <>
          {ROLE_LABEL[u.role]}
          {reportsText(u) ? (
            <span className="block text-xs text-muted-foreground">{reportsText(u)}</span>
          ) : null}
        </>
      ),
    },
    {
      id: "manager",
      header: "Manager",
      className: "align-top",
      cell: (u) => u.managerName ?? "none",
    },
    {
      id: "status",
      header: "Status and actions",
      className: "whitespace-normal align-top",
      cell: statusAndActions,
    },
  ];

  return (
    <>
      <div className="mb-4 flex justify-end">
        <Button className="min-h-11 md:min-h-9" onClick={(e) => openWith(e, { kind: "add" })}>
          <UserPlus aria-hidden />
          Add user
        </Button>
      </div>
      {users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No people found"
          description="Change or clear the search to see more people."
        />
      ) : (
        <>
          <ul aria-label="Users" className="flex flex-col gap-3 md:hidden">
            {users.map((u) => (
              <li
                key={u.id}
                className="flex flex-col gap-2 rounded-lg border bg-card p-4 shadow-xs"
              >
                {identity(u)}
                <p className="text-sm">
                  {ROLE_LABEL[u.role]} · Manager: {u.managerName ?? "none"}
                  {reportsText(u) ? ` · ${reportsText(u)}` : ""}
                </p>
                {statusAndActions(u)}
              </li>
            ))}
          </ul>
          <div className="hidden rounded-lg border bg-card shadow-xs md:block">
            <SortableTable label="Users" columns={columns} rows={users} nav={nav} />
          </div>
        </>
      )}

      {open?.kind === "mfa" ? (
        <MfaResetDialog user={open.user} onClose={() => setOpen(null)} returnFocusTo={trigger} />
      ) : open?.kind === "name" ? (
        <NameOverrideDialog
          user={open.user}
          onClose={() => setOpen(null)}
          returnFocusTo={trigger}
        />
      ) : open?.kind === "photo" ? (
        <PhotoDialog
          user={open.user}
          photoVersion={photos[open.user.id] ?? null}
          own={open.user.id === sessionUserId}
          onClose={() => setOpen(null)}
          returnFocusTo={trigger}
        />
      ) : open ? (
        <UserDialog
          open={open}
          managers={managers}
          sessionUserId={sessionUserId}
          realSignIn={realSignIn}
          onClose={() => setOpen(null)}
          returnFocusTo={trigger}
        />
      ) : null}
    </>
  );
}

function PhotoDialog({
  user,
  photoVersion,
  own,
  onClose,
  returnFocusTo,
}: {
  user: UserAdminView;
  photoVersion: string | null;
  own: boolean;
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
}) {
  return (
    <Dialog open onOpenChange={(o) => (o ? null : onClose())}>
      <DialogContent
        className="sm:max-w-lg"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          (returnFocusTo?.isConnected ? returnFocusTo : document.getElementById("main"))?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>{user.name}&apos;s photo</DialogTitle>
          <DialogDescription>
            {own
              ? "Your profile photo."
              : `Upload, replace or remove ${user.name}'s photo. They're told about the change.`}
          </DialogDescription>
        </DialogHeader>
        <PhotoControl userId={user.id} name={user.name} photoVersion={photoVersion} own={own} />
        <DialogFooter>
          <Button onClick={onClose}>Done</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function UserDialog({
  open,
  managers,
  sessionUserId,
  realSignIn,
  onClose,
  returnFocusTo,
}: {
  open: Exclude<Open, { kind: "name" } | { kind: "photo" } | { kind: "mfa" }>;
  managers: UserAdminView[];
  sessionUserId: string;
  realSignIn: boolean;
  onClose: () => void;
  returnFocusTo: HTMLElement | null;
}) {
  const ids = {
    first: useId(),
    last: useId(),
    email: useId(),
    role: useId(),
    manager: useId(),
    move: useId(),
  };
  const user = open.kind === "add" ? null : open.user;
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const name = `${firstName.trim()} ${lastName.trim()}`.trim();
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>(user?.role ?? "employee");
  const [managerId, setManagerId] = useState(user?.managerId ?? "");
  // D3: pre-select the deactivated person's own manager for their reports.
  const [moveTo, setMoveTo] = useState(user?.managerId ?? "");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [invite, setInvite] = useState<string | null>(null);
  const ownRole = user?.id === sessionUserId;
  const managerChoices = managers.filter((m) => m.id !== user?.id);

  async function submit() {
    setPending(true);
    setError(null);
    const r =
      open.kind === "add"
        ? await createUserAction({ firstName, lastName, email, role, managerId: managerId || null })
        : open.kind === "edit"
          ? await updateUserAction(open.user.id, {
              ...(ownRole ? {} : { role }),
              managerId: managerId || null,
            })
          : await deactivateUserAction(open.user.id, { reassignTo: moveTo || null });
    setPending(false);
    if (!r.success) {
      setError(r.error.message);
      return;
    }
    if (open.kind === "add") {
      toast.success(`${name} added`);
      if (realSignIn) {
        setInvite(email.trim());
        return; // show the invite step (D1)
      }
    } else {
      toast.success(open.kind === "edit" ? "Changes saved" : `${open.user.name} deactivated`);
    }
    onClose();
  }

  const title =
    open.kind === "add"
      ? "Add user"
      : open.kind === "edit"
        ? `Edit ${open.user.name}`
        : `Deactivate ${open.user.name}`;

  return (
    <Dialog open onOpenChange={(o) => (o || pending ? null : onClose())}>
      <DialogContent
        className="sm:max-w-lg"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          (returnFocusTo?.isConnected ? returnFocusTo : document.getElementById("main"))?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>{invite ? "Send the invite" : title}</DialogTitle>
          <DialogDescription>
            {invite
              ? "They can't sign in yet. Ask whoever runs LeaveTrack to send the invite with this command — the email lets them set a password."
              : open.kind === "deactivate"
                ? "They won't be able to sign in or approve anything. Nothing is deleted, and their own pending requests stay with their approver. You can reactivate them later."
                : "Role and manager changes take effect on the person's next action. A role change signs them out once."}
          </DialogDescription>
        </DialogHeader>

        {invite ? (
          <pre className="overflow-x-auto rounded-md border bg-muted p-3 text-sm">
            <code>npm run user:invite -- {invite}</code>
          </pre>
        ) : open.kind === "deactivate" ? (
          open.user.activeReports > 0 ? (
            <div className="grid gap-2">
              <Label htmlFor={ids.move}>
                Move their {open.user.activeReports}{" "}
                {open.user.activeReports === 1 ? "report" : "reports"} to
              </Label>
              <NativeSelect
                id={ids.move}
                value={moveTo}
                disabled={pending}
                onChange={(e) => setMoveTo(e.target.value)}
              >
                <option value="">Choose…</option>
                {managerChoices.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({ROLE_LABEL[m.role]})
                  </option>
                ))}
              </NativeSelect>
              <p className="text-xs text-muted-foreground">
                Their pending requests go to this person for approval.
              </p>
            </div>
          ) : null
        ) : (
          <div className="grid gap-4">
            {open.kind === "add" ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="grid gap-2">
                    <Label htmlFor={ids.first}>First name</Label>
                    <Input
                      id={ids.first}
                      value={firstName}
                      autoComplete="off"
                      disabled={pending}
                      onChange={(e) => setFirstName(e.target.value)}
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor={ids.last}>Last name</Label>
                    <Input
                      id={ids.last}
                      value={lastName}
                      autoComplete="off"
                      disabled={pending}
                      onChange={(e) => setLastName(e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor={ids.email}>Work email</Label>
                  <Input
                    id={ids.email}
                    type="email"
                    value={email}
                    disabled={pending}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </>
            ) : null}
            <div className="grid gap-2">
              <Label htmlFor={ids.role}>Role</Label>
              <NativeSelect
                id={ids.role}
                value={role}
                disabled={pending || ownRole}
                aria-describedby={ownRole ? `${ids.role}-own` : undefined}
                onChange={(e) => setRole(e.target.value as Role)}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>
                    {ROLE_LABEL[r]}
                  </option>
                ))}
              </NativeSelect>
              {ownRole ? (
                <p id={`${ids.role}-own`} className="text-xs text-muted-foreground">
                  You can&apos;t change your own role.
                </p>
              ) : null}
            </div>
            <div className="grid gap-2">
              <Label htmlFor={ids.manager}>Manager</Label>
              <NativeSelect
                id={ids.manager}
                value={managerId}
                disabled={pending}
                onChange={(e) => setManagerId(e.target.value)}
              >
                <option value="">No manager</option>
                {managerChoices.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({ROLE_LABEL[m.role]})
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>
        )}

        {error ? (
          <Alert variant="destructive">
            <CircleAlert aria-hidden />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        ) : null}
        <DialogFooter>
          {invite ? (
            <Button onClick={onClose}>Done</Button>
          ) : (
            <>
              <Button variant="outline" onClick={onClose} disabled={pending}>
                Cancel
              </Button>
              <Button
                onClick={submit}
                disabled={pending}
                variant={open.kind === "deactivate" ? "destructive" : "default"}
              >
                {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
                {open.kind === "add" ? "Add user" : open.kind === "edit" ? "Save" : "Deactivate"}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
