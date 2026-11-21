
const API_URL = process.env.NEXT_PUBLIC_LARAVEL_API_URL;

export function formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0,
    }).format(Number(value) || 0);
}

export function resolveMenuImage(imagePath) {
    if (!imagePath) return null;

    if (
        imagePath.startsWith("http://") ||
        imagePath.startsWith("https://")
    ) {
        return imagePath;
    }

    if (!API_URL) return null;

    const baseUrl = API_URL.replace(/\/$/, "");

    if (imagePath.startsWith("/")) {
        return `${baseUrl}${imagePath}`;
    }

    if (imagePath.startsWith("storage/")) {
        return `${baseUrl}/${imagePath}`;
    }

    return `${baseUrl}/storage/${imagePath}`;
}

export function getMenuUnitPrice(menu, selectedOptions = []) {
    const basePrice = Number(menu.price) || 0;

    const additionalPrice = selectedOptions.reduce(
        (total, option) =>
            total + (Number(option.additional_price) || 0),
        0
    );

    return basePrice + additionalPrice;
}

export function validateMenuOptions(menu, selectedOptions) {
    const groups = menu.option_groups || [];

    for (const group of groups) {
        const selected = selectedOptions.filter(
            (option) => option.groupId === group.id
        );

        const min = Number(group.min_select) || 0;
        const max = Number(group.max_select) || 0;

        if (selected.length < min) {
            return `Silakan pilih minimal ${min} opsi untuk ${group.name}.`;
        }

        if (max > 0 && selected.length > max) {
            return `Maksimal ${max} opsi untuk ${group.name}.`;
        }
    }

    return null;
}

export function createCartItem(menu, selectedOptions = []) {
    const normalizedOptions = selectedOptions.map((option) => ({
        groupId: option.groupId,
        groupName: option.groupName,
        optionId: option.id,
        name: option.name,
        additional_price: Number(option.additional_price) || 0,
    }));

    const optionSignature = normalizedOptions
        .map((option) => `${option.groupId}:${option.optionId}`)
        .sort()
        .join("|");

    return {
        cart_key: `${menu.id}-${optionSignature || "default"}`,
        menu_id: menu.id,
        name: menu.name,
        image_path: menu.image_path,
        base_price: Number(menu.price) || 0,
        unit_price: getMenuUnitPrice(menu, normalizedOptions),
        quantity: 1,
        selected_options: normalizedOptions,
    };
}

export function calculateCartSubtotal(cart) {
    return cart.reduce(
        (total, item) =>
            total + item.unit_price * item.quantity,
        0
    );
}

export function calculateCartQuantity(cart) {
    return cart.reduce(
        (total, item) => total + item.quantity,
        0
    );
}

export function mapCartToPreorderItems(cart) {
    return cart.map((item) => ({
        menu_id: item.menu_id,
        quantity: item.quantity,
        notes: item.notes || null,
        options: (item.selected_options || []).map((option) => ({
            menu_option_id: option.optionId,
            quantity: 1,
        })),
    }));
}