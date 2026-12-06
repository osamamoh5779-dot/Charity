import { useCallback } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useLanguage from "@/hooks/useLanguage";
import {
  createUser,
  deleteUser,
  fetchAllUsers,
  fetchFormOptions,
  fetchUser,
  fetchUserStats,
  fetchUsers,
  restoreUser,
  toggleUserStatus,
  updateUser,
} from "../api";

const EMPTY = [];
const FIVE_MIN = 5 * 60_000;

export default function useUsers(filters) {
  const language = useLanguage();
  const query = useQuery({
    queryKey: ["users", "list", filters, language],
    queryFn: ({ signal }) => fetchUsers(filters, signal),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });

  return {
    users: query.data?.users ?? EMPTY,
    flags: query.data?.flags ?? {},
    meta: query.data?.meta ?? null,
    loading: query.isPending,
    stale: query.isPlaceholderData,
    fetching: query.isFetching,
    error: query.isError ? query.error.message : "",
    reload: () => query.refetch(),
  };
}

export function useUserStats() {
  const language = useLanguage();
  const query = useQuery({
    queryKey: ["users", "stats", language],
    queryFn: ({ signal }) => fetchUserStats(signal),
    staleTime: 60_000,
  });
  return { stats: query.data ?? null, loading: query.isPending, error: query.isError };
}

export function useUser(id) {
  const language = useLanguage();
  const query = useQuery({
    queryKey: ["users", "detail", String(id), language],
    queryFn: ({ signal }) => fetchUser(id, signal),
    enabled: id != null,
    gcTime: 0,
    retry: false,
  });
  return {
    user: query.data ?? null,
    loading: query.isPending && query.fetchStatus !== "idle",
    error: query.isError ? query.error.message : "",
    reload: () => query.refetch(),
  };
}

export function useUserFormOptions() {
  const language = useLanguage();
  const query = useQuery({
    queryKey: ["users", "form-options", language],
    queryFn: ({ signal }) => fetchFormOptions(signal),
    staleTime: FIVE_MIN,
  });
  return {
    options: query.data ?? null,
    loading: query.isPending,
    error: query.isError ? query.error.message : "",
  };
}

// بيجيب كل النتائج (بنفس الفلاتر) للتصدير
export function useLoadAllUsers(filters) {
  const qc = useQueryClient();
  const language = useLanguage();
  return useCallback(
    () =>
      qc.fetchQuery({
        queryKey: ["users", "all", filters, language],
        queryFn: ({ signal }) => fetchAllUsers(filters, signal),
        staleTime: 30_000,
      }),
    [qc, filters, language],
  );
}

function useUsersMutation(mutationFn) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["users"] }),
  });
}

export const useCreateUser = () => useUsersMutation(createUser);
export const useUpdateUser = () => useUsersMutation(updateUser);
export const useToggleUserStatus = () => useUsersMutation(toggleUserStatus);
export const useDeleteUser = () => useUsersMutation(deleteUser);
export const useRestoreUser = () => useUsersMutation(restoreUser);
