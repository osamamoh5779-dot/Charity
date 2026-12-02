import { useCallback } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import useLanguage from "@/hooks/useLanguage";
import { createRole, deleteRole, fetchRole, fetchRoles, updateRole } from "../api";

const EMPTY = [];

export const ALL_ROLES = Object.freeze({ search: "", showAll: true });

export default function useRoles(filters, { enabled = true } = {}) {
  const language = useLanguage();
  const { search, showAll, page, limit } = filters;
  const params = showAll ? { search, showAll } : { search, showAll, page, limit };

  const query = useQuery({
    queryKey: ["roles", "list", params, language],
    queryFn: ({ signal }) => fetchRoles(params, signal),
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
    enabled,
  });

  return {
    roles: query.data?.roles ?? EMPTY,
    flags: query.data?.flags ?? {},
    meta: query.data?.meta ?? null,
    loading: query.isPending,
    stale: query.isPlaceholderData,
    fetching: query.isFetching,
    error: query.isError ? query.error.message : "",
    reload: () => query.refetch(),
  };
}

 
export const FLAGS_PROBE = Object.freeze({ search: "", showAll: false, page: 1, limit: 1 });

 
export function useRole(id) {
  const language = useLanguage();
  const query = useQuery({
    queryKey: ["roles", "detail", String(id), language],
    queryFn: ({ signal }) => fetchRole(id, signal),
    enabled: id != null,
    gcTime: 0,
    retry: false,
  });
  return {
    role: query.data ?? null,
    loading: query.isPending && query.fetchStatus !== "idle",
    error: query.isError ? query.error.message : "",
    reload: () => query.refetch(),
  };
}

export function useCreateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: createRole,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["roles"] }),
  });
}

export function useUpdateRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: updateRole,
    onSuccess: () =>
      Promise.all([
        qc.invalidateQueries({ queryKey: ["roles"] }),
        qc.invalidateQueries({ queryKey: ["users"] }),
      ]),
  });
}

 
export function useLoadAllRoles(search) {
  const qc = useQueryClient();
  const language = useLanguage();
  return useCallback(async () => {
    const params = { search, showAll: true };
    const { roles } = await qc.fetchQuery({
      queryKey: ["roles", "list", params, language],
      queryFn: ({ signal }) => fetchRoles(params, signal),
      staleTime: 5 * 60_000,
    });
    return roles;
  }, [qc, language, search]);
}

export function useDeleteRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: deleteRole,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["roles"] });
      qc.invalidateQueries({ queryKey: ["users"] });
    },
  });
}
