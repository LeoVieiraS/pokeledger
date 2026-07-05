import { useMutation, useQueryClient } from "@tanstack/react-query";
import { decrementCard, incrementCard, type PortfolioSetDTO } from "../services/portfolio-queries";

function updatePortfolioCache(
  portfolio: PortfolioSetDTO | undefined,
  cardId: string,
  quantity: number,
): PortfolioSetDTO | undefined {
  if (!portfolio) {
    return portfolio;
  }

  return {
    ...portfolio,
    cards: portfolio.cards.map((entry) =>
      entry.card.id === cardId ? { ...entry, quantity } : entry,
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

  const increment = useMutation({
    mutationFn: (cardId: string) => incrementCard(cardId),
    onMutate: async (cardId: string) => {
      await queryClient.cancelQueries({ queryKey: portfolioKey });
      const previous = queryClient.getQueryData<PortfolioSetDTO>(portfolioKey);
      const currentQuantity =
        previous?.cards.find((entry) => entry.card.id === cardId)?.quantity ?? 0;

      queryClient.setQueryData<PortfolioSetDTO>(portfolioKey, (data) =>
        updatePortfolioCache(data, cardId, currentQuantity + 1),
      );

      return { previous };
    },
    onError: (_error, _cardId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(portfolioKey, context.previous);
      }
    },
    onSettled: invalidateRelatedQueries,
  });

  const decrement = useMutation({
    mutationFn: (cardId: string) => decrementCard(cardId),
    onMutate: async (cardId: string) => {
      await queryClient.cancelQueries({ queryKey: portfolioKey });
      const previous = queryClient.getQueryData<PortfolioSetDTO>(portfolioKey);
      const currentQuantity =
        previous?.cards.find((entry) => entry.card.id === cardId)?.quantity ?? 0;

      queryClient.setQueryData<PortfolioSetDTO>(portfolioKey, (data) =>
        updatePortfolioCache(data, cardId, Math.max(0, currentQuantity - 1)),
      );

      return { previous };
    },
    onError: (_error, _cardId, context) => {
      if (context?.previous) {
        queryClient.setQueryData(portfolioKey, context.previous);
      }
    },
    onSettled: invalidateRelatedQueries,
  });

  return { increment, decrement };
}
