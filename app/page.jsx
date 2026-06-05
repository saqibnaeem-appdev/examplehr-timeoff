import Link from "next/link";
import { NavBar } from "@/src/components/NavBar";

export default function HomePage() {
  return (
    <>
      <NavBar />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-12 px-6 py-16">
        <section className="flex flex-col gap-3">
          <p className="text-xs font-medium uppercase tracking-widest text-muted">
            ExampleHR · Demo
          </p>
          <h1 className="text-balance text-4xl font-semibold tracking-tight">
            Time off, reconciled against HCM.
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-muted">
            ExampleHR caches data from HCM and presents it. HCM remains the
            authoritative system of record: balances live there, decisions are
            validated there, and reconciliation is continuous. Pick a
            dashboard to dive in.
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DashboardLink
            href="/employee"
            badge="Optimistic"
            title="Employee dashboard"
            description="View balances, submit time-off requests, and watch optimistic state reconcile in real time."
            cta="Open employee view"
          />
          <DashboardLink
            href="/manager"
            badge="Authoritative"
            title="Manager dashboard"
            description="Review pending requests, see authoritative balances, and approve safely with conflict detection."
            cta="Open manager view"
          />
        </section>

        <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
          <h3 className="text-sm font-semibold">Try it out</h3>
          <ol className="grid grid-cols-1 gap-3 text-sm text-muted sm:grid-cols-2">
            <Step
              n={1}
              title="Submit a time-off request"
              description="As an employee, fill the form and submit. The balance pulses to show the pending hold; HCM confirms a moment later."
            />
            <Step
              n={2}
              title="Approve or deny it"
              description="Open the Manager view. Approving re-reads the live balance from HCM first. Denying asks for an optional reason that the employee will see."
            />
            <Step
              n={3}
              title="See the decision as the employee"
              description="Switch back to Employee. The request now appears in 'Request history' with the manager's decision (and reason, if denied)."
            />
            <Step
              n={4}
              title="Watch external mutations reconcile"
              description="Click ‘Trigger anniversary bonus’ to simulate an HCM change outside ExampleHR — the balances reconcile on the next tick."
            />
          </ol>
        </section>
      </main>
    </>
  );
}

function DashboardLink({ href, title, description, cta, badge }) {
  return (
    <Link
      href={href}
      className="group relative flex h-full flex-col gap-3 rounded-xl border border-border bg-card p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-foreground/20 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold tracking-tight">{title}</h2>
        {badge ? (
          <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-muted">
            {badge}
          </span>
        ) : null}
      </div>
      <p className="text-sm leading-relaxed text-muted">{description}</p>
      <span className="mt-auto inline-flex items-center gap-1 text-sm font-medium text-foreground">
        {cta}
        <span aria-hidden="true" className="transition group-hover:translate-x-0.5">
          →
        </span>
      </span>
    </Link>
  );
}

function Step({ n, title, description }) {
  return (
    <li className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className="grid h-6 w-6 flex-none place-items-center rounded-full bg-foreground text-[11px] font-semibold text-background"
      >
        {n}
      </span>
      <div>
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-muted">{description}</p>
      </div>
    </li>
  );
}
