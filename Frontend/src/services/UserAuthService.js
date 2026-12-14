const BASE_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000"}/api/users`;

export const loginUser = async (credentials) => {
  const response = await fetch(`${BASE_URL}/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(credentials),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Login failed");
  }

  return data;
};

export const signupUser = async (userData) => {
  const response = await fetch(`${BASE_URL}/signup`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(userData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Signup failed");
  }

  return data;
};

export const deleteAccount = async () => {
  const response = await fetch(`${BASE_URL}/delete_profile`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email: JSON.parse(localStorage.getItem("User") || "{}").email }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to delete");
  }

  return data;
};

export const updateProfile = async (userData) => {
  const response = await fetch(`${BASE_URL}/update_profile`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(userData)
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to update");
  }

  return data;
};

export const updatePassword = async (passwordData) => {
  const response = await fetch(`${BASE_URL}/change_password`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify({
      email: passwordData.email,
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.message || "Failed to update");
  }

  return data;
};


