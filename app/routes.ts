import {
  index,
  prefix,
  route,
  type RouteConfig,
} from "@react-router/dev/routes";
import { appRouterStyle, nextRoutes } from "rr-next-routes/react-router";
const family = (folder: string, base: string) =>
  prefix(
    base,
    nextRoutes({ ...appRouterStyle, folderName: `./routes/${folder}` })
  );
export default [
  index("routes/root-index.tsx"),
  route("login", "routes/auth/login/page.tsx"),
  route("sign-up", "routes/auth/sign-up/page.tsx"),
  route("verify-email", "routes/auth/verify-email/page.tsx"),
  route("forgot-password", "routes/auth/recovery/forgot-password-page.tsx"),
  route("reset-password", "routes/auth/recovery/reset-password-page.tsx"),
  route("mfa", "routes/auth/mfa/page.tsx"),
  route("account/no-access", "routes/account/no-access/page.tsx"),
  route("admin", "routes/account/no-access/page.tsx", { id: "admin" }),
  route("onboarding", "routes/onboarding/page.tsx"),
  ...family("mp-dashboard", "/pro"),
  ...family("ph-dashboard", "/pharmacy"),
  ...family("lb-dashboard", "/lab"),
  ...family("hospital-dashboard", "/hospital"),
  route("patient", "routes/patient-home/page.tsx"),
] satisfies RouteConfig;
