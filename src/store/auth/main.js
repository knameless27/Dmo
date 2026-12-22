import { defineStore } from "pinia";

const defaultValue = {
  user: {
    id: 0,
    name: "",
    lastname: "",
    telephone: "",
    email: "",
    identification: "",
    address: "",
    status: true,
    deleted_at: null,
    created_at: "",
    updated_at: "",
    full_name: "",
    roles: [
      {
        id: 0,
        name: "",
        guard_name: "",
        created_at: "",
        updated_at: "",
        pivot: {
          model_id: 0,
          role_id: 0,
          model_type: "",
        },
      },
    ],
  },
  permissions: [],
  token: "",
  token_type: "Bearer",
};

export const userCreds = defineStore({
  id: "u-cred",
  state: () => ({
    creds: defaultValue,
  }),
  actions: {
    newCreds(newData) {
      this.creds = newData;
    },
    noCreds() {
      this.creds = defaultValue;
    },
  },
});

export function getToken() {
  return Boolean(localStorage.getItem("user_data"));
}
export function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user_data"));
  } catch {
    return null;
  }
}

export function isPlatformSuperadmin() {
  const data = getUser();
  if (!data) return false;
  if (data.is_platform_superadmin === true) return true;
  const roles = data.user?.roles || [];
  return roles.some((role) => (typeof role === "string" ? role : role?.name) === "platform_superadmin");
}

export function setToken(data) {
  const token = data?.token || "";
  const newData = {
    ...data,
    token,
  };
  localStorage.setItem("user_data", JSON.stringify(newData));
}

export function removeCreds() {
  localStorage.removeItem("user_data");
  localStorage.removeItem("active_business_id");
  window.dispatchEvent(new Event("lumii:auth-changed"));
}

export function getActiveBusinessId() {
  return localStorage.getItem("active_business_id");
}

export function setActiveBusinessId(businessId) {
  localStorage.setItem("active_business_id", String(businessId));
}

export function clearActiveBusinessId() {
  localStorage.removeItem("active_business_id");
}
