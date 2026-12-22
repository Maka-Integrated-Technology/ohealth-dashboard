import { useSearchParams } from "react-router";

/** Reads list state from the URL; any filter change returns to page one. */
export function useListParams() {
  const [searchParams, setSearchParams] = useSearchParams();
  const parsedPage = Number(searchParams.get("page"));
  const page = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  function setParam(key: string, value: string) {
    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key !== "page") next.delete("page");
        return next;
      },
      { replace: true }
    );
  }

  return {
    search: searchParams.get("search") ?? "",
    status: searchParams.get("status") ?? "",
    type: searchParams.get("type") ?? "",
    page,
    setParam,
    setPage: (value: number) =>
      setParam("page", value > 1 ? String(value) : ""),
  };
}
