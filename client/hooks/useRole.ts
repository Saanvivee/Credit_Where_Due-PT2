import { useState, useCallback, useEffect } from "react";
import type { UserRole } from "@shared/types";

export function useRole() {
  const [role, setRole] = useState<UserRole | null>(null);

  // Load role from localStorage on mount
  useEffect(() => {
    const savedRole = localStorage.getItem("userRole") as UserRole | null;
    if (savedRole) {
      setRole(savedRole);
    }
  }, []);

  const switchRole = useCallback((newRole: UserRole) => {
    setRole(newRole);
    localStorage.setItem("userRole", newRole);
  }, []);

  const clearRole = useCallback(() => {
    setRole(null);
    localStorage.removeItem("userRole");
  }, []);

  return {
    role,
    switchRole,
    clearRole,
    isSet: role !== null,
  };
}
