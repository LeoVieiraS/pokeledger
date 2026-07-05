import { PortfolioDetailView } from "@/features/portfolio/components/portfolio-detail-view";

export default async function PortfolioSetPage({
  params,
}: {
  params: Promise<{ setId: string }>;
}) {
  const { setId } = await params;

  return <PortfolioDetailView setId={setId} />;
}
