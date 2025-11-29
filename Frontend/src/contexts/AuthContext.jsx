// import React, { createContext, useContext } from 'react';

// // Create Authentication Context
// export const AuthContext = createContext();

// // Custom hook to use auth context
// export const useAuth = () => {
//   const context = useContext(AuthContext);
//   if (!context) {
//     throw new Error('useAuth must be used within an AuthProvider');
//   }
//   return context;
// };

import React, { createContext, useContext, useState } from "react";
import AuthService from "../services/authService";

// Create Authentication Context
export const AuthContext = createContext();

// Auth Provider
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

  // const login = async (email, password) => {
  //   setLoading(true);
  //   try {
  //     const data = await AuthService.login(email, password);

  //     // ✅ TOKEN MUST EXIST HERE
  //     if (data.token) {
  //       localStorage.setItem("token", data.token);
  //     }

  //     setUser(data.user || null);
  //     return { success: true };
  //   } catch (error) {
  //     return { success: false, message: error.message };
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const login = async (email, password) => {
  try {
    const data = await AuthService.login(email, password);

    console.log("✅ AuthContext received:", data);

    // ✅ STORE TOKEN
    if (data.token) {
      localStorage.setItem("token", data.token);
    } else {
      console.error("❌ Token missing in AuthContext");
    }

    setUser(data.user || null);

    // ✅ RETURN TOKEN TO Login.jsx
    return {
      success: true,
      message: data.message,
      token: data.token
    };
  } catch (error) {
    return {
      success: false,
      message: error.message
    };
  }
};



  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
