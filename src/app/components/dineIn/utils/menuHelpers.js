export function getImageUrl(path) {
    if (!path) return null;

    if (path.startsWith("http://") || path.startsWith("https://")) {
        return path;
    }

    const apiUrl = process.env.NEXT_PUBLIC_LARAVEL_API_URL;

    if (!apiUrl) return null;

    return `${apiUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`;
}

export function getList(response) {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.data)) return response.data;

    return [];
}