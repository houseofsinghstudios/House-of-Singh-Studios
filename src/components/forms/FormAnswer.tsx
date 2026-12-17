// Two small pieces that keep a form's answer from moving the page (Dec 2026), shared by the contact and
// careers forms. No hooks: they render wherever the form does. Styles in globals.css.

import type { ReactNode } from "react";

// A message under a field or a button (the shared .form-error) whose space is always kept: an invisible,
// silent copy holds its height at every width, and the live copy (role alert, announced when it fills)
// sits over it in the same grid cell. So the message appearing never pushes anything below it.
export function ReservedMessage({ show, id, className = "form-error", children }: { show: boolean; id?: string; className?: string; children: ReactNode }) {
  return (
    <div className="form-reserve">
      <p className={className} aria-hidden="true" data-ghost="">
        {children}
      </p>
      <p className={className} role="alert" id={id}>
        {show ? children : null}
      </p>
    </div>
  );
}

// A button label that changes while the form sends ("Send message", "Sending...") without changing the
// button's size: both labels sit in one grid cell, the one not in use invisible and left out of the name.
export function SwapLabel({ busy, idle, busyLabel }: { busy: boolean; idle: string; busyLabel: string }) {
  return (
    <span className="label-swap">
      <span data-on={busy ? "false" : "true"} aria-hidden={busy || undefined}>
        {idle}
      </span>
      <span data-on={busy ? "true" : "false"} aria-hidden={busy ? undefined : true}>
        {busyLabel}
      </span>
    </span>
  );
}
