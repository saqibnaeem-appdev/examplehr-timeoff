import Link from "next/link";

/**
 * Top-of-page navigation. Server component — pure presentation.
 */
export function NavBar({ active }) {
  return (
    <nav className="sticky top-0 z-30 border-b border-border bg-card/85 backdrop-blur supports-[backdrop-filter]:bg-card/65">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-6 py-3">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-foreground text-[11px] font-semibold text-background">
            xHR
          </span>
          <span className="text-sm font-semibold tracking-tight">
            ExampleHR · Time off
          </span>
        </Link>
        <div className="flex items-center gap-1 text-sm">
          <NavLink href="/employee" active={active === "employee"}>
            Employee
          </NavLink>
          <NavLink href="/manager" active={active === "manager"}>
            Manager
          </NavLink>
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, active, children }) {
  return (
    <Link
      href={href}
      data-active={active ? "true" : "false"}
      className={
        "rounded-md px-3 py-1.5 text-sm font-medium transition " +
        (active
          ? "bg-accent text-foreground"
          : "text-muted hover:bg-accent hover:text-foreground")
      }
    >
      {children}
    </Link>
  );
}
