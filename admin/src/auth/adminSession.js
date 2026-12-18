import { createContext, useContext } from "react";

export const sessionExpiredMessage = "Session Expired";

export const AdminSessionContext = createContext(null);
export const useAdminSession = () => useContext(AdminSessionContext);
