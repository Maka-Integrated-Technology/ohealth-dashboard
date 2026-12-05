const SAFE_RETURN_TO = [
  "/pro",
  "/patient",
  "/pharmacy",
  "/lab",
  "/hospital",
  "/admin",
];
export function isSafeReturnTo(path: string): boolean {
  return (
    path.startsWith("/") &&
    !path.startsWith("//") &&
    SAFE_RETURN_TO.some((base) => path === base || path.startsWith(`${base}/`))
  );
}
