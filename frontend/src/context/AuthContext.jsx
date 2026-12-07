import { createContext, useContext, useState, useCallback } from "react";
import { authService } from "../services/authService";
import {
  getAccessToken,
  getUser,
  getUserRoleFromToken,
} from "../services/tokenService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => getAccessToken());
  const [user, setUser] = useState(() => (getAccessToken() ? getUser() : null));

  const role = token ? getUserRoleFromToken(token) : null;
  const isAuthenticated = Boolean(token);
  const isAdmin = role === "Admin";
  const isArtist = role === "Artist";
  const isBuyer = role === "Buyer";

  const login = useCallback(async (email, password) => {
    const response = await authService.login(email, password);
    const savedToken = getAccessToken();

    if (!savedToken) {
      throw new Error("Token was not saved to storage. Cannot proceed.");
    }

    const savedUser = getUser();
    const resolvedRole = getUserRoleFromToken(savedToken);

    setToken(savedToken);
    setUser(savedUser);

    return { response, token: savedToken, user: savedUser, role: resolvedRole };
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        isAuthenticated,
        isAdmin,
        isArtist,
        isBuyer,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
