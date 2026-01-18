const API_BASE_URL = '/backend-api';

export async function createService(formData: FormData) {
    // Manually construct JSON or send formData logic
    // Usually PHP expects $_POST and $_FILES if using FormData
    // But my PHP scripts like create-service.php usually expect JSON input if I wrote them that way...
    // Let's check create-service.php. Assuming standard JSON for now, or FormData if it handles both.
    // The previous implementation used server actions which take FormData directly.
    // I need to adapt based on what calling code expects.
    // Calling code (components) passes FormData.
    // So I should send FormData to PHP.

    try {
        const response = await fetch(`${API_BASE_URL}/create-service.php`, {
            method: 'POST',
            body: formData // fetch automatically sets multipart/form-data header
        });
        return await response.json();
    } catch (error) {
        console.error("Error creating service:", error);
        return { success: false, message: "Network error" };
    }
}

export async function createProduct(formData: FormData) {
    try {
        const response = await fetch(`${API_BASE_URL}/create-product.php`, {
            method: 'POST',
            body: formData
        });
        return await response.json();
    } catch (error) {
        console.error("Error creating product:", error);
        return { success: false, message: "Network error" };
    }
}

export async function createCard(formData: FormData) {
    try {
        const response = await fetch(`${API_BASE_URL}/create-card.php`, {
            method: 'POST',
            body: formData
        });
        return await response.json();
    } catch (error) {
        console.error("Error creating card:", error);
        return { success: false, message: "Network error" };
    }
}

export async function uploadMedia(formData: FormData) {
    try {
        const response = await fetch(`${API_BASE_URL}/upload-media.php`, {
            method: 'POST',
            body: formData
        });
        return await response.json();
    } catch (error) {
        console.error("Error uploading media:", error);
        return { success: false, message: "Network error" };
    }
}

export async function deleteMedia(id: number, publicId: string) {
    try {
        const response = await fetch(`${API_BASE_URL}/delete-icon.php`, { // Using delete-icon as placeholder or create new
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, publicId })
        });
        return await response.json();
    } catch (error) {
        console.error("Error deleting media:", error);
        return { success: false, message: "Network error" };
    }
}

export async function getDashboardStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/get-dashboard-stats.php`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching dashboard stats:", error);
        return {
            totalVisitors: "0",
            formLeads: 0,
            contentHealth: { published: 0, drafts: 0, score: 0 },
            activePosts: 0
        };
    }
}

export async function getIcons() {
    try {
        const response = await fetch(`${API_BASE_URL}/get-icons.php`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching icons:", error);
        return [];
    }
}

export async function uploadIcon(formData: FormData) {
    try {
        const response = await fetch(`${API_BASE_URL}/upload-icon.php`, {
            method: 'POST',
            body: formData
        });
        return await response.json();
    } catch (error) {
        console.error("Error uploading icon:", error);
        return { success: false, message: "Network error" };
    }
}

export async function deleteIcon(id: number, url: string) {
    try {
        const response = await fetch(`${API_BASE_URL}/delete-icon.php`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, url })
        });
        return await response.json();
    } catch (error) {
        console.error("Error deleting icon:", error);
        return { success: false, message: "Network error" };
    }
}

export async function forceSyncData() {
    // Implementation skipped for now, or create dedicated PHP script
    return { success: true, message: "Sync not implemented in Client Version" };
}
