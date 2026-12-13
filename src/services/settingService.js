// src/services/settingService.js
import {
  DEFAULT_POS_SETTINGS,
  STORAGE_KEY,
  getPosSettings,
  normalizePosSettings,
  savePosSettingsLocal,
} from "../utils/posSettings";
import api from "./api";

/**
 * ទាញ Settings៖ ប្រើ localStorage ជាគោល ហើយអាច sync ពី API បើបើក useRemote = true
 */
export async function fetchSettings({ useRemote = false } = {}) {
    const local = getPosSettings();
    if (!useRemote) return local;

    try {
        const res = await api.get("/settings");
        const remote = res?.data?.data ?? res?.data;
        if (!remote || typeof remote !== "object") return local;

        return savePosSettingsLocal({ ...local, ...remote });
    } catch {
        return local;
    }
}


export async function saveSettings(nextSettings, { useRemote = false } = {}) {
    const normalized = savePosSettingsLocal(nextSettings);

    if (!useRemote) {
        return { data: normalized, synced: false };
    }

    try {
        const res = await api.put("/settings", normalized);
        const remoteData = res?.data?.data ?? normalized;
        return {
            data: normalizePosSettings(remoteData),
            synced: true,
        };
    } catch (err) {
        return {
            data: normalized,
            synced: false,
            status: err?.response?.status,
        };
    }
}

/**
 * Reset ទៅ DEFAULT_POS_SETTINGS
 */
export async function resetSettings({ useRemote = false } = {}) {
    return saveSettings(DEFAULT_POS_SETTINGS, { useRemote });
}

export { STORAGE_KEY, DEFAULT_POS_SETTINGS };