import { DashboardView } from "@/features/dashboard/components/dashboard-view";

export default function DashboardPage() {
  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold text-poke-ink-900 dark:text-white">
        Dashboard
      </h1>
      <DashboardView />
    </div>
  );
}
