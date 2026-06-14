function required(name: string) {
  const value = process.env[name];
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getDatabaseUrl() {
  return required("DATABASE_URL");
}

export function getDirectUrl() {
  return process.env.DIRECT_URL?.trim() || getDatabaseUrl();
}

export function getSessionSecret() {
  return required("SESSION_SECRET");
}
