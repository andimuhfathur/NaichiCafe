
import { apiRequest } from "../services/api";

export async function getMenuCategories() {
    const response = await apiRequest("/api/menu-categories");

    return Array.isArray(response.data) ? response.data : [];
}

export async function getMenus() {
    const firstResponse = await apiRequest("/api/menus");

    let menus = Array.isArray(firstResponse.data)
        ? firstResponse.data
        : [];

    const lastPage = Number(firstResponse.meta?.last_page || 1);

    // Ambil seluruh halaman berikutnya.
    for (let page = 2; page <= lastPage; page++) {
        const response = await apiRequest(`/api/menus?page=${page}`);

        if (Array.isArray(response.data)) {
            menus = [...menus, ...response.data];
        }
    }

    return menus;
}
