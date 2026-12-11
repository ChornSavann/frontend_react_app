// src/services/profileService.js
import api, { resolveProductImage } from "./api";

const STORAGE_USER_KEYS = ["user", "auth_user", "user_info", "profile"];

export function extractUserObject(res) {
    const root = res?.data;
    if (!root || typeof root !== "object") return null;

    const candidates = [
        root.user,
        root.data?.user,
        root.data?.data,
        root.data,
        root.profile,
        root,
    ];

    return (
        candidates.find(
            (item) =>
                item &&
                typeof item === "object" &&
                !Array.isArray(item) &&
                ("email" in item || "name" in item || "phone" in item || "id" in item),
        ) || null
    );
}

export function loadStoredUser() {
    for (const key of STORAGE_USER_KEYS) {
        try {
            const raw = localStorage.getItem(key);
            if (!raw) continue;
            const parsed = JSON.parse(raw);
            const found =
                parsed?.user || parsed?.data?.user || parsed?.data || parsed;
            if (found && typeof found === "object" && !Array.isArray(found)) {
                return {
                    ...found,
                    phone:
                        found.phone ??
                        found.phone_number ??
                        localStorage.getItem("user_phone") ??
                        "",
                };
            }
        } catch {
            /* ignore malformed JSON */
        }
    }

    return {
        id: localStorage.getItem("user_id") || "",
        name: localStorage.getItem("user_name") || "User",
        email: localStorage.getItem("user_email") || "",
        phone: localStorage.getItem("user_phone") || "",
        role_id: localStorage.getItem("role_id") || "",
        role: localStorage.getItem("user_role") || "",
        image: localStorage.getItem("user_image") || "",
    };
}

export function cacheUserProfile(data, prevPhone = "") {
    const normalizedPhone = data?.phone ?? data?.phone_number ?? "";
    const mergedPhone = normalizedPhone || prevPhone || "";

    if (data?.name) localStorage.setItem("user_name", String(data.name));
    if (data?.email) localStorage.setItem("user_email", String(data.email));
    if (mergedPhone) localStorage.setItem("user_phone", String(mergedPhone));

    return {
        ...data,
        phone: mergedPhone,
    };
}

export function resolveUserAvatar(user) {
    if (!user) return "";
    if (user.image_url) return user.image_url;
    if (user.image) return resolveProductImage(user);
    return "";
}

export async function getCurrentProfile(prevPhone = "") {
    const endpoints = ["/me", "/profile", "/user-profile"];
    let data = null;

    for (const url of endpoints) {
        try {
            const res = await api.get(url);
            const found = extractUserObject(res);
            if (found) {
                data = found;
                break;
            }
        } catch (err) {
            if (err?.response?.status === 401) break;
        }
    }

    if (!data) return null;
    return cacheUserProfile(data, prevPhone);
}

export async function changeUserPassword({
    currentPassword,
    newPassword,
    confirmPassword,
}) {
    const res = await api.put("/profile/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
    });
    return res?.data;
}