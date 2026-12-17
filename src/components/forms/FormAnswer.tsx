// A small piece that keeps a form's send from changing the button's size (Dec 2026), shared by the
// contact and careers forms. No hooks: it renders wherever the form does. Styles in globals.css.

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
