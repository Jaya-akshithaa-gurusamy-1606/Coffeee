const BASE_URL = "/api";

function getUser() {
    try {
        return JSON.parse(localStorage.getItem("coffee_user") || "null");
    } catch {
        return null;
    }
}

function saveUser(user) {
    localStorage.setItem("coffee_user", JSON.stringify(user));
}

function clearUser() {
    localStorage.removeItem("coffee_user");
}

async function request(path, options = {}) {
    try {
        // Only set Content-Type: application/json when there is actually a JSON body.
        // GET / DELETE with @RequestParam must NOT have this header.
        const hasBody = options.body !== undefined && options.body !== null;
        const headers = hasBody
            ? { "Content-Type": "application/json", ...options.headers }
            : { ...options.headers };
        const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });
        const text = await res.text();
        let data;
        try { data = JSON.parse(text); } catch { data = text; }
        return { ok: res.ok, status: res.status, data };
    } catch (err) {
        return { ok: false, status: 0, data: null, networkError: true, err };
    }
}

// Auth
async function login(email, password) {
    const res = await request("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
    });

    // Log the FULL raw backend response so we can see its exact structure
    console.log("[Login] raw response →", { status: res.status, ok: res.ok, data: res.data });

    // Case 1: Backend returned a proper user object (successful login)
    if (res.ok && res.data && typeof res.data === "object") {
        // Try every common field name the backend might use for numeric user ID
        const rawId = res.data.id ?? res.data.userId ?? res.data.user_id ??
            res.data.user?.id ?? res.data.data?.id ?? null;
        const numericId = rawId !== null ? Number(rawId) : null;
        const user = {
            id: !isNaN(numericId) && numericId !== null ? numericId : rawId,
            name: res.data.name ?? res.data.username ?? res.data.user?.name ?? email.split("@")[0],
            email: res.data.email ?? email,
        };
        console.log("[Login] user stored:", user);
        saveUser(user);
        return { ok: true, user };
    }

    // Case 2: Backend returned a string response (e.g. "Login Successful")
    if (res.ok && typeof res.data === "string") {
        const lower = res.data.toLowerCase();
        const isError = lower.includes("invalid") || lower.includes("incorrect") ||
            lower.includes("wrong") || lower.includes("failed") ||
            lower.includes("not found") || lower.includes("unauthorized") ||
            lower.includes("error");
        if (isError) {
            return { ok: false, message: res.data };
        }

        // Login succeeded but no user object returned.
        // Try to fetch the user record separately to get the numeric ID.
        console.log("[Login] Success string received. Fetching user record by email...");
        const userRecord = await fetchUserByEmail(email);
        if (userRecord) {
            const user = {
                id: userRecord.id ?? userRecord.userId,
                name: userRecord.name ?? userRecord.username ?? email.split("@")[0],
                email: userRecord.email ?? email,
            };
            console.log("[Login] user fetched by email:", user);
            saveUser(user);
            return { ok: true, user };
        }

        // Couldn't get user record — use email as the id so cart URLs are valid
        const user = { id: email, name: email.split("@")[0], email, noId: true };
        saveUser(user);
        console.warn("[Login] Could not fetch userId. Using email as id — cart may not work if backend needs numeric userId.");
        return { ok: true, user };
    }

    // Case 3: Non-200 with an error body
    if (!res.networkError && res.status !== 404 && res.status !== 405 && res.status !== 0) {
        const msg = res.data?.message ?? res.data ?? "Invalid email or password.";
        return { ok: false, message: typeof msg === "string" ? msg : "Invalid credentials." };
    }

    // Case 4: Endpoint not found — use email as fallback id so cart calls are valid
    const fallbackUser = { id: email, name: email.split("@")[0], email, noId: true };
    saveUser(fallbackUser);
    return { ok: true, user: fallbackUser, fallback: true };
}

// Try multiple common Spring Boot patterns for fetching a user by email
async function fetchUserByEmail(email) {
    const encoded = encodeURIComponent(email);
    const patterns = [
        `/users/email/${encoded}`,
        `/users/email?email=${encoded}`,
        `/users?email=${encoded}`,
        `/users/${encoded}`,
        `/auth/user?email=${encoded}`,
        `/auth/me?email=${encoded}`,
        `/users`,                          // get all users, filter client-side
    ];
    for (const path of patterns) {
        try {
            const r = await request(path);
            console.log(`[fetchUserByEmail] tried ${path} →`, r.status, r.data);
            if (!r.ok) continue;
            if (r.data && typeof r.data === "object" && !Array.isArray(r.data)) {
                const id = r.data.id ?? r.data.userId;
                if (id !== undefined && id !== null) return r.data;
            }
            if (Array.isArray(r.data)) {
                const found = r.data.find(u => u.email === email || u.EMAIL === email);
                if (found) return found;
            }
        } catch { /* try next */ }
    }
    return null;
}

async function register(name, email, password) {
    const res = await request("/auth/register", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
    });

    // Case 1: Backend registered successfully
    if (res.ok && res.data && typeof res.data === "object") {
        const user = {
            id: res.data.id ?? res.data.userId ?? res.data.user?.id ?? email,
            name: res.data.name ?? name,
            email: res.data.email ?? email,
        };
        saveUser(user);
        return { ok: true, user };
    }

    // Case 2: Explicit backend error (e.g., email already in use)
    if (!res.networkError && res.status !== 404 && res.status !== 405 && res.status !== 0) {
        const msg = res.data?.message ?? res.data ?? "Registration failed.";
        return { ok: false, message: typeof msg === "string" ? msg : "Registration failed." };
    }

    // Case 3: Endpoint doesn't exist yet — local fallback
    const fallbackUser = { id: email, name, email };
    saveUser(fallbackUser);
    return { ok: true, user: fallbackUser, fallback: true };
}

// Products
async function getProducts() {
    return request("/products");
}

// Cart
// GET /api/cart/{userId} — fetch the cart for a user (returns { id, items: [...] })
async function getCart(userId) {
    return request(`/cart/${userId}`);
}

// POST /api/cart/{userId}/items — add item with JSON body { productId, quantity }
async function addToCart(userId, product, quantity = 1) {
    const productId = product.id ?? product.productId;
    console.log("[addToCart] POST", `/cart/${userId}/items`, { productId, quantity });
    return request(`/cart/${userId}/items`, {
        method: "POST",
        body: JSON.stringify({ productId, quantity }),
    });
}

// PUT /api/cart/items/{itemId} — update the quantity of an existing cart item
async function updateCartItem(itemId, quantity) {
    console.log("[updateCartItem] PUT", `/cart/items/${itemId}`, { quantity });
    return request(`/cart/items/${itemId}`, {
        method: "PUT",
        body: JSON.stringify({ quantity }),
    });
}


// DELETE /api/cart/items/{itemId} — remove one specific cart item
async function removeFromCart(itemId) {
    return request(`/cart/items/${itemId}`, { method: "DELETE" });
}

// DELETE /api/cart/{userId}/items — wipe all items in the cart (uses userId, NOT cartId)
async function clearCart(userId) {
    console.log("[clearCart] DELETE", `/cart/${userId}/items`);
    return request(`/cart/${userId}/items`, { method: "DELETE" });
}

// Orders
// POST /api/orders — body: { userId, items: [{ productId, quantity, price }] }
async function placeOrder(userId, cartItems) {
    console.log("[placeOrder] POST /orders", { userId, items: cartItems });
    return request("/orders", {
        method: "POST",
        body: JSON.stringify({ userId, items: cartItems }),
    });
}

async function getOrders(userId) {
    return request(`/orders/${userId}`);
}

export const api = {
    login, register,
    getProducts,
    getCart, addToCart, updateCartItem, removeFromCart, clearCart,
    placeOrder, getOrders,
    getUser, saveUser, clearUser,
};
