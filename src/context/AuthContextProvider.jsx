import React, { createContext, useState, useEffect } from "react";

export let authContext = createContext();

export default function AuthContextProvider({ children }) {

  const [token, setToken] = useState(localStorage.getItem("token"));
  const [userPhoto, setUserPhoto] = useState(null);

  useEffect(() => {
    if (token) {
      const userData = JSON.parse(atob(token.split(".")[1]));
      setUserPhoto(userData?.photo || null);
    }
  }, [token]);

  return (
    <authContext.Provider value={{ token, setToken, userPhoto, setUserPhoto }}>
      {children}
    </authContext.Provider>
  );
}