export const getCookie = (name: string): string | null => {
  if (typeof document === "undefined") {
    return null;
  }

  const encodedName = encodeURIComponent(name);
  const cookie = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${encodedName}=`));

  if (!cookie) {
    return null;
  }

  const encodedValue = cookie.slice(encodedName.length + 1);
  try {
    return decodeURIComponent(encodedValue);
  } catch {
    return null;
  }
};

export const setCookie = (name: string, value: string, days: number): void => {
  if (typeof document === "undefined") {
    return;
  }

  const maxAge = Math.max(0, Math.round(days * 24 * 60 * 60));
  const secureAttribute =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : "";

  document.cookie = [
    `${encodeURIComponent(name)}=${encodeURIComponent(value)}`,
    `Max-Age=${maxAge}`,
    "Path=/",
    "SameSite=Lax",
  ].join("; ") + secureAttribute;
};

export const deleteCookie = (name: string): void => {
  setCookie(name, "", 0);
};
