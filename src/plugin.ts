import path from "node:path";
import type { Plugin } from "vite";
import type { AppBoundariesOptions } from "./types";

function normalize(p: string) {
  return p.split(path.sep).join("/");
}

export function enforceAppBoundaries(
  options: AppBoundariesOptions
): Plugin {
  const root = normalize(path.resolve(options.root));

  const apps = Object.entries(options.apps).map(
    ([name, cfg]) => ({
      name,
      root: normalize(path.join(root, cfg.path)),
      allow: new Set(cfg.allowImportsFrom ?? []),
    })
  );

  function findApp(file: string) {
    return apps.find(app => file.startsWith(app.root));
  }

  function log(...args: any[]) {
    if (options.debug) {
      console.log("[vite-app-boundaries]", ...args);
    }
  }

  return {
    name: "vite-plugin-app-boundaries",
    enforce: "pre",

    async resolveId(source, importer) {
      if (!importer) return null;

      const importerPath = normalize(importer);
      if (!importerPath.startsWith(root)) return null;

      const importerApp = findApp(importerPath);
      if (!importerApp) return null;

      const resolved = await this.resolve(source, importer, {
        skipSelf: true,
      });

      if (!resolved) return null;

      const resolvedPath = normalize(resolved.id);
      if (!resolvedPath.startsWith(root)) return null;

      const importedApp = findApp(resolvedPath);
      if (!importedApp) return null;

      if (importedApp.name === importerApp.name) return null;
      if (importerApp.allow.has(importedApp.name)) return null;

      throw new Error(
        `🚫 App boundary violation\n\n${importerPath}\n→ ${resolvedPath}`
      );
    },
  };
}
