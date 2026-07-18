import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  decrementCard,
  incrementCard,
  type CardVariant,
  type CardVariantInput,
  type PortfolioSetDTO,
} from "../services/portfolio-queries";

function updatePortfolioCache(
  portfolio: PortfolioSetDTO | undefined,
  cardId: string,
  variant: CardVariant,
  quantity: number,
): PortfolioSetDTO | undefined {
  if (!portfolio) {
    return portfolio;
  }

  return {
    ...portfolio,
    cards: portfolio.cards.map((entry) =>
      entry.card.id === cardId && entry.variant === variant ? { ...entry, quantity } : entry,
    ),
  };
}

export function useUpdateCardQuantity(setId: string) {
  const queryClient = useQueryClient();
  const portfolioKey = ["portfolio", setId];

  function invalidateRelatedQueries() {
    queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    queryClient.invalidateQueries({ queryKey: ["collections"] });
  }

  function currentQuantity({ cardId, variant }: CardVariantInput): number {
    const previous = queryClient.getQueryData<PortfolioSetDTO>(portfolioKey);
    return (
      previous?.cards.find((entry) => entry.card.id === cardId && entry.variant === variant)
        ?.quantity ?? 0
    );
  }

  const increment = useMutation({
    mutationFn: (input: CardVariantInput) => incrementCard(input),
    onMutate: async (input: CardVariantInput) => {
      await queryClient.cancelQueries({ queryKey: portfolioKey });
      const previous = queryClient.getQueryData<PortfolioSetDTO>(portfolioKey);

      queryClient.setQueryData<PortfolioSetDTO>(portfolioKey, (data) =>
        updatePortfolioCache(data, input.cardId, input.variant, currentQuantity(input) + 1),
      );

      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(portfolioKey, context.previous);
      }
    },
    onSettled: invalidateRelatedQueries,
  });

  const decrement = useMutation({
    mutationFn: (input: CardVariantInput) => decrementCard(input),
    onMutate: async (input: CardVariantInput) => {
      await queryClient.cancelQueries({ queryKey: portfolioKey });
      const previous = queryClient.getQueryData<PortfolioSetDTO>(portfolioKey);

      queryClient.setQueryData<PortfolioSetDTO>(portfolioKey, (data) =>
        updatePortfolioCache(
          data,
          input.cardId,
          input.variant,
          Math.max(0, currentQuantity(input) - 1),
        ),
      );

      return { previous };
    },
    onError: (_error, _input, context) => {
      if (context?.previous) {
        queryClient.setQueryData(portfolioKey, context.previous);
      }
    },
    onSettled: invalidateRelatedQueries,
  });

  return { increment, decrement };
}
