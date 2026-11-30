import { createRequire } from "node:module";
import type { NextConfig } from "next";
import { afterEach, expect, it, vi } from "vitest";

const requireConfig = createRequire(__filename);
const configPath = requireConfig.resolve("../next.config.js");
const publicUrl = "https://www.policyengine.org/us/working-parents-tax-relief-act";
const directRedirect = {
  has: [{ type: "header", key: "x-forwarded-host", value: "wptra\\.vercel\\.app" }],
  permanent: true,
};

afterEach(() => {
  vi.unstubAllEnvs();
  delete requireConfig.cache[configPath];
});

it.each([
  { env: undefined, basePath: "/us/working-parents-tax-relief-act" },
  { env: "", basePath: undefined },
])("redirects direct visits with NEXT_PUBLIC_BASE_PATH=$env", async ({ env, basePath }) => {
  vi.stubEnv("NEXT_PUBLIC_BASE_PATH", env ?? "");
  if (env === undefined) delete process.env.NEXT_PUBLIC_BASE_PATH;

  const config: NextConfig = requireConfig(configPath);

  expect(config.basePath).toBe(basePath);
  expect(await config.redirects?.()).toEqual([
    { ...directRedirect, source: "/", basePath: false, destination: publicUrl },
    { ...directRedirect, source: "/", destination: publicUrl },
    { ...directRedirect, source: "/:path*", destination: `${publicUrl}/:path*` },
  ]);
});
