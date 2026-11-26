import type { NextConfig } from "next";
const config: NextConfig = {
  // O conteúdo dos casos é lido do disco no servidor; inclua-o no bundle de produção.
  outputFileTracingIncludes: { "/**": ["./content/**/*"] },
};
export default config;
