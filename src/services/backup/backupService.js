
import api from "../../services/api"

export const downloadDatabaseBackup = async () => {
    const response = await api.get("/backup/download", {
        responseType: "blob",
    });

    // ទាញយកឈ្មោះ file ពី Content-Disposition header
    const disposition = response.headers?.["content-disposition"] || "";
    const match = disposition.match(/filename="?([^"]+)"?/i);
    const fileName =
        match?.[1] || `pos_backup_${new Date().toISOString().slice(0, 10)}.sql`;

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", fileName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    return fileName;
};

export const restoreDatabaseBackup = async (file, password) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("password", password);

    const response = await api.post("/backup/restore", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });

    return response.data;
};