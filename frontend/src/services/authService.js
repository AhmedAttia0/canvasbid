import { apiCall, setToken, setUser, removeToken, removeUser } from "./api";
import { getAccessToken } from "./tokenService";

export const authService = {
  register: async (email, password, fullName, role) => {
    const response = await apiCall(
      "/Auth/register",
      "POST",
      {
        Email: email,
        password: password,
        fullName: fullName,
        role: role,
      },
      false
    );
    return response;
  },

  login: async (email, password) => {
    try {
      authService.logout();

      const response = await apiCall(
        "/Auth/login",
        "POST",
        {
          Email: email,
          password: password,
        },
        false
      );

      if (response && response.token) {
        setToken(response.token);

        const savedToken = getAccessToken();
        if (!savedToken) {
          console.error("Token was NOT saved to storage!");
        }

        setUser({ email, role: "user" });
      } else {
        console.error("No token in response:", response);
      }

      return response;
    } catch (error) {
      console.error(" Login failed with error:", {
        message: error.message,
        stack: error.stack,
        error: error,
      });
      throw error;
    }
  },

  adminOnly: async () => {
    return await apiCall("/Auth/admin-only", "GET", null, true);
  },

  getPendingArtists: async () => {
    return await apiCall("/Auth/pending-artists", "GET", null, true);
  },

  approveArtist: async (id) => {
    return await apiCall(`/Auth/accept/${id}`, "POST", {}, true);
  },

  rejectArtist: async (id) => {
    return await apiCall(`/Auth/reject/${id}`, "POST", {}, true);
  },

  logout: () => {
    removeToken();
    removeUser();
  },
};
