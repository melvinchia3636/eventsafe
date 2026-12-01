import { Chip, Icon, Logo } from "./components/ui";

export default function App() {
  return (
    <div className="grid min-h-screen place-items-center bg-white px-6 py-16">
      <div className="w-full max-w-xl border border-ink p-8">
        <Logo />
        <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.12em] text-muted">
          Sprint 2 · Platform foundation
        </p>
        <h1 className="mt-2 text-[34px] font-semibold leading-tight">
          EventSafe platform foundation
        </h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Authentication, routing, the application shell, the global store and the
          role registry are in place. Workflow screens arrive in later sprints.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Chip>Auth shell</Chip>
          <Chip>Role routing</Chip>
          <Chip>Global store</Chip>
        </div>
        <div className="mt-6 flex items-center gap-2 text-[11px] text-muted">
          <Icon icon="lucide:check" className="h-3.5 w-3.5 text-success" />
          Build ready
        </div>
      </div>
    </div>
  );
}
