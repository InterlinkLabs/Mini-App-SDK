import { useCallback, useEffect, useState } from "react";
import type { ReactElement } from "react";
import { jwtDecode } from "jwt-decode";
import {
  deleteCookie,
  getCookie,
  getUserName as fetchUserName,
  setCookie,
  validateToken,
} from "../helpers";
import { MdkProps } from "../types";

type LoginMessage = {
  action: "pass" | "fail";
  appid?: string;
  token?: string;
};

type MdkComponent = ((props: MdkProps) => ReactElement | null) & {
  getLoginId: (appid: string) => string | null;
  getUserName: (appid: string) => Promise<string | null>;
  logOut: (appid: string) => void;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const parseLoginMessage = (data: unknown): LoginMessage | null => {
  if (typeof data !== "string") {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(data);
    if (!isRecord(parsed) || (parsed.action !== "pass" && parsed.action !== "fail")) {
      return null;
    }

    if (parsed.appid !== undefined && typeof parsed.appid !== "string") {
      return null;
    }

    if (parsed.token !== undefined && typeof parsed.token !== "string") {
      return null;
    }

    return {
      action: parsed.action,
      appid: parsed.appid,
      token: parsed.token,
    };
  } catch {
    return null;
  }
};

const isTrustedMessage = (event: MessageEvent): boolean => {
  if (typeof window === "undefined" || event.source !== window) {
    return false;
  }

  return [window.location.origin, "", "null"].includes(event.origin);
};

const Mdk: MdkComponent = ({ appid, onSuccess, onFailure, children }) => {
  const [isSuccessful, setIsSuccessful] = useState(false);

  const handleLoginClick = useCallback(() => {
    if (typeof window === "undefined" || !window.ReactNativeWebView) {
      return;
    }

    const message = JSON.stringify({ action: "pass", appid });
    window.ReactNativeWebView.postMessage(message);
  }, [appid]);

  const checkStoredToken = useCallback(
    async (message?: Pick<LoginMessage, "token">): Promise<boolean> => {
      const token = message?.token || getCookie(`jwt_${appid}`);
      if (!token) {
        setIsSuccessful(false);
        return false;
      }

      const isValid = await validateToken(token, appid);
      if (!isValid) {
        deleteCookie(`jwt_${appid}`);
        setIsSuccessful(false);
        return false;
      }

      setCookie(`jwt_${appid}`, token, 1);
      setIsSuccessful(true);
      onSuccess();
      return true;
    },
    [appid, onSuccess]
  );

  const handleResponse = useCallback(
    async (event: MessageEvent) => {
      if (!isTrustedMessage(event)) {
        return;
      }

      const message = parseLoginMessage(event.data);
      if (!message || (message.appid !== undefined && message.appid !== appid)) {
        return;
      }

      if (message.action === "pass") {
        const isValid = await checkStoredToken(message);
        if (!isValid) {
          onFailure();
        }
        return;
      }

      setIsSuccessful(false);
      onFailure();
    },
    [appid, checkStoredToken, onFailure]
  );

  useEffect(() => {
    void checkStoredToken();

    window.addEventListener("message", handleResponse);
    return () => {
      window.removeEventListener("message", handleResponse);
    };
  }, [checkStoredToken, handleResponse]);

  if (isSuccessful) {
    return null;
  }

  return <>{children({ open: handleLoginClick })}</>;
};

Mdk.getLoginId = (appid: string): string | null => {
  const storedToken = getCookie(`jwt_${appid}`);
  if (!storedToken) {
    return null;
  }

  try {
    const decoded = jwtDecode<{ loginId?: unknown }>(storedToken);
    return typeof decoded.loginId === "string" ? decoded.loginId : null;
  } catch (error) {
    console.error("Error decoding login token:", error);
    return null;
  }
};

Mdk.getUserName = async (appid: string): Promise<string | null> => {
  const storedToken = getCookie(`jwt_${appid}`);
  if (!storedToken) {
    return null;
  }

  try {
    const decoded = jwtDecode<{ loginId?: unknown }>(storedToken);
    if (typeof decoded.loginId !== "string") {
      return null;
    }

    return fetchUserName(decoded.loginId);
  } catch (error) {
    console.error("Error decoding login token:", error);
    return null;
  }
};

Mdk.logOut = (appid: string): void => {
  deleteCookie(`jwt_${appid}`);
};

export default Mdk;
