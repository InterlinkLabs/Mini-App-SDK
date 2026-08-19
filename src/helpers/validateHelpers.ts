const API_BASE_URL = "https://interlink-mini-app.interlinklabs.ai/api/tracking";

type JsonRecord = Record<string, unknown>;

const isRecord = (value: unknown): value is JsonRecord =>
  typeof value === "object" && value !== null;

export const validateToken = async (
  token: string,
  appId: string
): Promise<boolean> => {
  if (!token || !appId) {
    return false;
  }

  try {
    const response = await fetch(`${API_BASE_URL}/validate-token`, {
      method: "POST",
      credentials: "omit",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ token, appId }),
    });

    if (!response.ok) {
      console.error(`Token validation API responded with status ${response.status}`);
      return false;
    }

    const payload: unknown = await response.json();
    if (typeof payload === "boolean") {
      return payload;
    }

    if (isRecord(payload)) {
      if (typeof payload.valid === "boolean") {
        return payload.valid;
      }

      if (typeof payload.data === "boolean") {
        return payload.data;
      }
    }

    console.error("Token validation API returned an invalid response payload");
    return false;
  } catch (error) {
    console.error("Error validating token:", error);
    return false;
  }
};

export const getUserName = async (loginId: string): Promise<string | null> => {
  if (!loginId.trim()) {
    return null;
  }

  try {
    const response = await fetch(
      `${API_BASE_URL}/profile/${encodeURIComponent(loginId)}`,
      {
        method: "GET",
        credentials: "omit",
        headers: { Accept: "application/json" },
      }
    );

    if (!response.ok) {
      console.error(`Profile API responded with status ${response.status}`);
      return null;
    }

    const payload: unknown = await response.json();
    if (!isRecord(payload) || !isRecord(payload.data)) {
      console.error("Profile API returned an invalid response payload");
      return null;
    }

    return typeof payload.data.username === "string"
      ? payload.data.username
      : null;
  } catch (error) {
    console.error("Error fetching username:", error);
    return null;
  }
};
