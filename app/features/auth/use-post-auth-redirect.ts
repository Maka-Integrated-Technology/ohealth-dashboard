import { useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "~/lib/utils/query-keys";
import { authApi } from "./api";
import { resolvePostAuthRoute } from "./resolve-post-auth-route";
import { isSafeReturnTo } from "./return-to";

export function usePostAuthRedirect() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return async (returnTo?: string | null) => {
    const me = await queryClient.fetchQuery({
      queryKey: QUERY_KEYS.auth.me(),
      queryFn: authApi.me,
    });
    const destination = resolvePostAuthRoute(me.account_context).path;
    void navigate(
      returnTo && isSafeReturnTo(returnTo) ? returnTo : destination,
      { replace: true }
    );
  };
}
