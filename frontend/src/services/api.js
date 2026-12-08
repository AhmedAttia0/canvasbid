import {
  getAccessToken,
  setTokens,
  clearTokens,
  getUser as getStoredUser,
  setUser as setStoredUser,
  decodeToken as decodeJwtToken,
  getUserRoleFromToken,
} from "./tokenService";

export const BASE_URL = import.meta.env.VITE_API_URL;

export const getToken = () => getAccessToken();
export const setToken = (token) => setTokens(token, null);
export const removeToken = () => clearTokens();

export const getUser = () => getStoredUser();
export const setUser = (user) => setStoredUser(user);
export const removeUser = () => clearTokens();

export const apiCall = async (
  endpoint,
  method = "GET",
  body = null,
  requiresAuth = true,
) => {
  const headers = {};
  const isFormData = body instanceof FormData;

  if (!isFormData) {
    headers["Content-Type"] = "application/json";
  }

  if (requiresAuth) {
    const token = getToken();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }
  }

  const options = {
    method,
    headers,
    mode: "cors",
  };

  if (body && (method === "POST" || method === "PUT")) {
    options.body = isFormData ? body : JSON.stringify(body);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);

    if (
      response.status === 401 &&
      requiresAuth &&
      !endpoint.includes("/Auth/login")
    ) {
      removeToken();
      removeUser();
      window.location.href = "/login";
      return null;
    }

    if (!response.ok) {
      if (response.status === 403) {
        throw new Error(
          "Access Denied: Your account may be pending admin approval, or you do not have permission to view this.",
        );
      }

      let errorMessage = `API Error: ${response.status} ${response.statusText}`;
      const responseText = await response.text();
      
      try {
        const errorData = JSON.parse(responseText);
        if (Array.isArray(errorData) && errorData.length > 0) {
          errorMessage = errorData
            .map((item) => item?.description || item?.message || String(item))
            .join(" ");
        } else if (errorData.errors) {
          const firstKey = Object.keys(errorData.errors)[0];
          errorMessage = Array.isArray(errorData.errors[firstKey])
            ? errorData.errors[firstKey][0]
            : errorData.errors[firstKey];
        } else {
          errorMessage =
            errorData.message ||
            errorData.error ||
            errorData.detail ||
            errorData.title ||
            errorMessage;
        }
      } catch {
        if (responseText) {
          errorMessage = responseText;
        }
      }
      throw new Error(errorMessage);
    }

    const textData = await response.text();
    if (!textData) return null;

    try {
      return JSON.parse(textData);
    } catch {
      return textData;
    }
  } catch (error) {
    console.error("API Error:", error.message);
    throw error;
  }
};

export const decodeToken = decodeJwtToken;

export const getUserRole = () => getUserRoleFromToken();
