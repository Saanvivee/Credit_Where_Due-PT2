// Email validation
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Password strength validation
export interface PasswordStrength {
  score: number; // 0-5
  strength: "weak" | "fair" | "good" | "strong" | "very-strong";
  feedback: string[];
  isStrong: boolean;
}

export const validatePasswordStrength = (password: string): PasswordStrength => {
  const feedback: string[] = [];
  let score = 0;

  // Length check
  if (password.length >= 8) {
    score += 1;
  } else {
    feedback.push("At least 8 characters required");
  }

  if (password.length >= 12) {
    score += 1;
  }

  // Uppercase check
  if (/[A-Z]/.test(password)) {
    score += 1;
  } else {
    feedback.push("Add uppercase letters (A-Z)");
  }

  // Lowercase check
  if (/[a-z]/.test(password)) {
    score += 1;
  } else {
    feedback.push("Add lowercase letters (a-z)");
  }

  // Numbers check
  if (/\d/.test(password)) {
    score += 1;
  } else {
    feedback.push("Add numbers (0-9)");
  }

  // Special characters check
  if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    score += 1;
  } else {
    feedback.push("Add special characters (!@#$%^&*)");
  }

  // Determine strength level
  let strength: "weak" | "fair" | "good" | "strong" | "very-strong";
  if (score <= 1) strength = "weak";
  else if (score <= 2) strength = "fair";
  else if (score <= 3) strength = "good";
  else if (score <= 4) strength = "strong";
  else strength = "very-strong";

  return {
    score: Math.min(score, 5),
    strength,
    feedback,
    isStrong: score >= 4, // Requires strong or very-strong
  };
};

// Mock authentication - stores in localStorage
export interface AuthUser {
  id: string;
  email: string;
  role?: "msme" | "lender" | "policymaker";
}

export const signUp = async (
  email: string,
  password: string,
  role?: string,
  rememberMe: boolean = false,
): Promise<{ success: boolean; user?: AuthUser; error?: string }> => {
  // Validate email
  if (!validateEmail(email)) {
    return { success: false, error: "Invalid email address" };
  }

  // Validate password strength
  const passwordStrength = validatePasswordStrength(password);
  if (!passwordStrength.isStrong) {
    return {
      success: false,
      error: `Password is too weak. ${passwordStrength.feedback.join(", ")}`,
    };
  }

  // Check if user already exists
  const users = JSON.parse(localStorage.getItem("authUsers") || "[]");
  if (users.some((u: AuthUser) => u.email === email)) {
    return { success: false, error: "Email already registered" };
  }

  // Create new user
  const newUser: AuthUser = {
    id: Math.random().toString(36).substr(2, 9),
    email,
    role: role as any,
  };

  // Store hashed password (for demo - in production use proper hashing)
  const userCredentials = {
    userId: newUser.id,
    email,
    passwordHash: btoa(password), // Simple encoding for demo
  };

  users.push(newUser);
  const credentials = JSON.parse(
    localStorage.getItem("authCredentials") || "[]",
  );
  credentials.push(userCredentials);

  localStorage.setItem("authUsers", JSON.stringify(users));
  localStorage.setItem("authCredentials", JSON.stringify(credentials));
  localStorage.setItem("currentAuthUser", JSON.stringify(newUser));
  
  // Set remember me flag
  if (rememberMe) {
    localStorage.setItem("rememberMe", "true");
    localStorage.setItem("rememberMeEmail", email);
  }

  return { success: true, user: newUser };
};

export const logIn = async (
  email: string,
  password: string,
  rememberMe: boolean = false,
): Promise<{ success: boolean; user?: AuthUser; error?: string }> => {
  // Validate email format
  if (!validateEmail(email)) {
    return { success: false, error: "Invalid email address" };
  }

  // Find user
  const credentials = JSON.parse(
    localStorage.getItem("authCredentials") || "[]",
  );
  const userCredential = credentials.find(
    (c: any) => c.email === email && c.passwordHash === btoa(password),
  );

  if (!userCredential) {
    return { success: false, error: "Invalid email or password" };
  }

  // Get user details
  const users = JSON.parse(localStorage.getItem("authUsers") || "[]");
  const user = users.find((u: AuthUser) => u.id === userCredential.userId);

  if (!user) {
    return { success: false, error: "User not found" };
  }

  localStorage.setItem("currentAuthUser", JSON.stringify(user));
  
  // Set remember me flag
  if (rememberMe) {
    localStorage.setItem("rememberMe", "true");
    localStorage.setItem("rememberMeEmail", email);
  }
  
  return { success: true, user };
};

export const logOut = (): void => {
  localStorage.removeItem("currentAuthUser");
};

export const getCurrentUser = (): AuthUser | null => {
  const userStr = localStorage.getItem("currentAuthUser");
  return userStr ? JSON.parse(userStr) : null;
};

export const isAuthenticated = (): boolean => {
  return getCurrentUser() !== null;
};

export const getRememberedEmail = (): string | null => {
  return localStorage.getItem("rememberMeEmail");
};

export const isRememberMeEnabled = (): boolean => {
  return localStorage.getItem("rememberMe") === "true";
};

export const clearRememberMe = (): void => {
  localStorage.removeItem("rememberMe");
  localStorage.removeItem("rememberMeEmail");
};
