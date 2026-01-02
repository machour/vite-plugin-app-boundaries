export type AppConfig = {
  path: string;
  allowImportsFrom?: string[];
};

export type AppBoundariesOptions = {
  root: string;
  apps: Record<string, AppConfig>;
  debug?: boolean;
};
