import { CollectionsList } from "@/features/portfolio/components/collections-list";

export default function PortfolioPage() {
  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold text-poke-ink-900 dark:text-white">
        Portfólio
      </h1>
      <CollectionsList />
    </div>
  );
}
