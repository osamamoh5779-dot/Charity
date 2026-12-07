import { useCallback } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useLanguage from "@/hooks/useLanguage";
import { deleteCase, fetchAllCases, fetchCaseStats, fetchCases, saveCase } from "../api";

const EMPTY = [];

export default function useCases(filters) {
  const language = useLanguage();
  const query = useQuery({
    queryKey: ["cases", "list", filters, language],
    queryFn: ({ signal }) => fetchCases(filters, signal),
    placeholderData: keepPreviousData,
  });
  return {
    cases: query.data?.cases ?? EMPTY,
    meta: query.data?.meta ?? null,
    loading: query.isPending,
    stale: query.isPlaceholderData,
    error: query.isError ? query.error.message : "",
    reload: () => query.refetch(),
  };
}

export function useCaseStats() {
  const query = useQuery({ queryKey: ["cases", "stats"], queryFn: ({ signal }) => fetchCaseStats(signal) });
  return { stats: query.data ?? null, loading: query.isPending };
}

export function useLoadAllCases(filters) {
  const qc = useQueryClient();
  const language = useLanguage();
  return useCallback(
    () =>
      qc.fetchQuery({
        queryKey: ["cases", "all", filters, language],
        queryFn: ({ signal }) => fetchAllCases(filters, signal),
        staleTime: 0,
      }),
    [qc, filters, language],
  );
}

function useCasesMutation(mutationFn) {
  const qc = useQueryClient();
  return useMutation({ mutationFn, onSuccess: () => qc.invalidateQueries({ queryKey: ["cases"] }) });
}

export const useSaveCase = () => useCasesMutation(saveCase);
export const useDeleteCase = () => useCasesMutation(deleteCase);
