const derivTokens = new Map<string, string>();

export function setDerivToken(sessionToken: string, apiToken: string) {
  derivTokens.set(sessionToken, apiToken);
}

export function getDerivToken(sessionToken: string) {
  return derivTokens.get(sessionToken) ?? null;
}

export function clearDerivToken(sessionToken: string) {
  derivTokens.delete(sessionToken);
}
