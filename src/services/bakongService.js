// src/services/bakongService.js
import api from "./api"; // axios instance (មាន baseURL & Bearer Token)

/**
 * 1. រក្សាទុក MD5 របស់ KHQR ចូលទៅកាន់ Payment របស់ Order
 * POST /api/orders/{orderId}/bakong-md5
 */
export const saveBakongMd5 = async (
    orderId,
    { md5, amount, currency = "USD" }
        ) => {
    const normalizedMd5 = String(md5 || "").trim().toLowerCase();
    const response = await api.post(`/orders/${orderId}/bakong-md5`, {
        md5: normalizedMd5,
        amount,
        currency,
    });
    return response.data;
};

/**
 * 2. ឆែកស្ថានភាពការបង់ប្រាក់ជាមួយ Bakong Open API តាម MD5
 * POST /api/bakong/check-status
 */
export const checkBakongStatus = async (md5) => {
    const normalizedMd5 = String(md5 || "").trim().toLowerCase();
    const response = await api.post("/bakong/check-status", {
        md5: normalizedMd5,
    });
    return response.data;
};

export const generateAbaQr = async (payload) => {
    const res = await api.post("/bakong/generate-aba-qr", payload);
    return res.data;
};
export const generateWingQr = async (payload) => {
    const res = await api.post("/bakong/generate-wing-qr", payload);
    return res.data;
};
/**
 * បង្កើត KHQR តាមធនាគារដែលបានជ្រើស (បើមាន)
 * POST /api/bakong/generate-qr
 */
export const generateBakongQr = async ({
    amount,
    currency = "USD",
    bill_no,
    bank_id = null,
    bank_code = null,
    bank_name = null,
    account_number = null,
    account_name = null,
}) => {
    const payload = {
        amount,
        currency,
        ...(bill_no ? { bill_no } : {}),
        ...(bank_id !== null && bank_id !== undefined ? { bank_id } : {}),
        ...(bank_code ? { bank_code } : {}),
        ...(bank_name ? { bank_name } : {}),
        ...(account_number ? { account_number } : {}),
        ...(account_name ? { account_name } : {}),
    };

    const response = await api.post("/bakong/generate-qr", payload);
    return response.data; // { success: true, qr: "...", md5: "..." }
};

/**
 * 3. Helper សម្រាប់ Auto-Poll ឆែកស្ថានភាពបង់ប្រាក់
 * រហូតដល់បង់រួច (paid === true) ឬផុតកំណត់ពេល (timeout)
 */
export const pollBakongPayment = (
    md5,
    {
        intervalMs = 3000,
        maxAttempts = 60, // 60 * 3s = 3 នាទី
        onPaid,
        onTimeout,
        onError,
    } = {}
) => {
    const normalizedMd5 = String(md5 || "").trim().toLowerCase();
    let attempts = 0;
    let stopped = false;
    let inFlight = false;

    const stop = () => {
        stopped = true;
        clearInterval(timer);
    };

    const tick = async () => {
        if (stopped || inFlight) return;
        inFlight = true;
        attempts += 1;

        try {
            const res = await checkBakongStatus(normalizedMd5);
            if (stopped) return;

            if (res?.paid) {
                stop();
                if (onPaid) onPaid(res.data);
                return;
            }

            if (attempts >= maxAttempts) {
                stop();
                if (onTimeout) onTimeout();
            }
        } catch (err) {
            if (stopped) return;
            if (onError) onError(err);

            const status = err?.response?.status;
            if (status === 401 || status === 403) {
                stop();
                return;
            }

            if (attempts >= maxAttempts) {
                stop();
                if (onTimeout) onTimeout();
            }
        } finally {
            inFlight = false;
        }
    };

    // ឆែកលើកទី 1 ភ្លាម មិនបាច់រង់ចាំ 3 វិនាទី
    tick();
    const timer = setInterval(tick, intervalMs);

    return stop;
};