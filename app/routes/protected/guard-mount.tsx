import { useMatches } from "react-router";
import { RequireContext } from "./guard";
export default function GuardMount() {
  const matches = useMatches();
  const base = matches[matches.length - 1]?.id ?? "/";
  return <RequireContext base={base} />;
}
