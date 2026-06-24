import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api';

// ── Types ────────────────────────────────────────────────────────────────────

export interface Product {
    id: number;
    category_id: number;
    name: string;
    price: number;
    stock: number;
    description: string;
    image: string;
    is_promo: boolean;
    promo_price: number | null;
    barcode: string | null;
}

export interface Category {
    id: number;
    name: string;
}

export interface AuthUser {
    id: number;
    name: string;
    email: string;
    role: 'admin' | 'user';
}

interface AppState {
    // ── Theme State ──
    themeMode: 'light' | 'dark';
    toggleTheme: () => void;

    // ── Auth ──
    user: AuthUser | null;
    token: string | null;
    isAuthLoading: boolean;
    authError: string | null;
    login: (email: string, password: string) => Promise<boolean>;
    logout: () => Promise<void>;
    loadAuth: () => Promise<void>;

    // ── Products & Categories ──
    products: Product[];
    categories: Category[];
    isLoading: boolean;
    error: string | null;
    fetchProducts: () => Promise<void>;
    fetchCategories: () => Promise<void>;
    addProduct: (data: Partial<Product>) => Promise<boolean>;
    updateProduct: (id: number, data: Partial<Product>) => Promise<boolean>;
    deleteProduct: (id: number) => Promise<boolean>;

    // ── Cart / Cashier ──
    cart: { product: Product; quantity: number }[];
    addToCart: (product: Product) => void;
    removeFromCart: (productId: number) => void;
    updateCartQuantity: (productId: number, quantity: number) => void;
    clearCart: () => void;
    checkout: () => Promise<boolean>;
    syncOfflineData: () => Promise<void>;
    
    // ── Favorites ──
    favorites: number[];
    toggleFavorite: (productId: number) => void;
    loadFavorites: () => Promise<void>;
}

// ── Store ────────────────────────────────────────────────────────────────────

export const useStore = create<AppState>((set, get) => ({

    // ── Theme Management ──────────────────────────────────────────────────
    themeMode: 'light',
    toggleTheme: () => {
        const next = get().themeMode === 'light' ? 'dark' : 'light';
        set({ themeMode: next });
        AsyncStorage.setItem('theme_mode', next);
    },

    // ── Auth State ──────────────────────────────────────────────────────────
    user: null,
    token: null,
    isAuthLoading: false,
    authError: null,

    /** Restore persisted session + theme on app start */
    loadAuth: async () => {
        const token = await AsyncStorage.getItem('auth_token');
        const userRaw = await AsyncStorage.getItem('auth_user');
        const theme = await AsyncStorage.getItem('theme_mode');

        if (token && userRaw) {
            try {
                set({ token, user: JSON.parse(userRaw) });
            } catch {
                set({ token, user: null });
            }
        }
        if (theme === 'light' || theme === 'dark') {
            set({ themeMode: theme });
        }
        await get().loadFavorites();
    },

    /** Call POST /api/login → save token + user */
    login: async (email: string, password: string): Promise<boolean> => {
        set({ isAuthLoading: true, authError: null });
        try {
            const response = await api.post('/login', { email, password });
            const { token, user } = response.data;

            await AsyncStorage.setItem('auth_token', token);
            await AsyncStorage.setItem('auth_user', JSON.stringify(user));

            set({ token, user, isAuthLoading: false });
            await get().loadFavorites();
            return true;
        } catch (error: any) {
            const msg = error.response?.data?.message ?? 'Email atau password salah.';
            set({ authError: msg, isAuthLoading: false });
            return false;
        }
    },

    /** Call POST /api/logout → clear token + user */
    logout: async () => {
        try {
            await api.post('/logout');
        } catch {
            // ignore — network may be down
        }
        await AsyncStorage.removeItem('auth_token');
        await AsyncStorage.removeItem('auth_user');
        set({ token: null, user: null, authError: null });
    },

    // ── Products & Categories ────────────────────────────────────────────────
    products: [],
    categories: [{ id: 0, name: 'Semua' }],
    isLoading: false,
    error: null,

    fetchCategories: async () => {
        try {
            const response = await api.get('/categories');
            if (response.data?.data) {
                set({ categories: [{ id: 0, name: 'Semua' }, ...response.data.data] });
                await AsyncStorage.setItem('offline_categories', JSON.stringify(response.data.data));
            }
        } catch {
            const cached = await AsyncStorage.getItem('offline_categories');
            if (cached) {
                try {
                    set({ categories: [{ id: 0, name: 'Semua' }, ...JSON.parse(cached)] });
                } catch {}
            }
        }
    },

    fetchProducts: async () => {
        set({ isLoading: true, error: null });
        try {
            const response = await api.get('/products');
            if (response.data?.data) {
                set({ products: response.data.data, isLoading: false });
                await AsyncStorage.setItem('offline_products', JSON.stringify(response.data.data));
            }
        } catch (error: any) {
            const cached = await AsyncStorage.getItem('offline_products');
            if (cached) {
                try {
                    set({ products: JSON.parse(cached), error: 'Menampilkan data offline' });
                } catch {}
            } else {
                set({ error: 'Gagal memuat data produk.' });
            }
            set({ isLoading: false });
        }
    },

    addProduct: async (data: Partial<Product>) => {
        set({ isLoading: true });
        try {
            const response = await api.post('/products', data);
            if (response.data?.data) {
                const newProduct = response.data.data;
                set(state => ({
                    products: [...state.products, newProduct],
                    isLoading: false
                }));
                return true;
            }
            return false;
        } catch (error) {
            set({ error: 'Gagal menambah produk.', isLoading: false });
            return false;
        }
    },

    updateProduct: async (id: number, data: Partial<Product>) => {
        set({ isLoading: true });
        try {
            const response = await api.put(`/products/${id}`, data);
            if (response.data?.data) {
                const updated = response.data.data;
                set(state => ({
                    products: state.products.map(p => p.id === id ? updated : p),
                    isLoading: false
                }));
                return true;
            }
            return false;
        } catch (error) {
            set({ error: 'Gagal memperbarui produk.', isLoading: false });
            return false;
        }
    },

    deleteProduct: async (id: number) => {
        set({ isLoading: true });
        try {
            await api.delete(`/products/${id}`);
            set(state => ({
                products: state.products.filter(p => p.id !== id),
                isLoading: false
            }));
            return true;
        } catch (error) {
            set({ error: 'Gagal menghapus produk.', isLoading: false });
            return false;
        }
    },

    // ── Cart / Cashier ──────────────────────────────────────────────────────
    cart: [],

    addToCart: (product: Product) => {
        const { cart } = get();
        const existing = cart.find(item => item.product.id === product.id);

        if (existing) {
            set({
                cart: cart.map(item =>
                    item.product.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                )
            });
        } else {
            set({ cart: [...cart, { product, quantity: 1 }] });
        }
    },

    removeFromCart: (productId: number) => {
        set({ cart: get().cart.filter(item => item.product.id !== productId) });
    },

    updateCartQuantity: (productId: number, quantity: number) => {
        if (quantity <= 0) {
            get().removeFromCart(productId);
            return;
        }
        set({
            cart: get().cart.map(item =>
                item.product.id === productId ? { ...item, quantity } : item
            )
        });
    },

    clearCart: () => set({ cart: [] }),

    checkout: async () => {
        set({ isLoading: true });
        try {
            const { cart } = get();
            const items = cart.map(c => ({
                product_id: c.product.id,
                quantity: c.quantity
            }));
            const response = await api.post('/orders', { items });
            if (response.status === 201) {
                set({ cart: [], isLoading: false });
                get().fetchProducts(); // Refresh stok
                return true;
            }
            set({ isLoading: false });
            return false;
        } catch (error) {
            set({ isLoading: false, error: 'Gagal memproses transaksi.' });
            return false;
        }
    },

    syncOfflineData: async () => {
        const pCache = await AsyncStorage.getItem('offline_products');
        const cCache = await AsyncStorage.getItem('offline_categories');
        if (pCache) {
            try {
                set({ products: JSON.parse(pCache) });
            } catch {}
        }
        if (cCache) {
            try {
                set({ categories: [{ id: 0, name: 'Semua' }, ...JSON.parse(cCache)] });
            } catch {}
        }
    },

    // ── Favorites ───────────────────────────────────────────────────────────
    favorites: [],
    loadFavorites: async () => {
        const token = get().token;
        if (token) {
            try {
                const response = await api.get('/favorites');
                const list = response.data?.data || response.data || [];
                const ids = list.map((fav: any) => fav.product?.id || fav.product_id);
                set({ favorites: ids });
                await AsyncStorage.setItem('user_favorites', JSON.stringify(ids));
                return;
            } catch (err) {
            }
        }
        
        const stored = await AsyncStorage.getItem('user_favorites');
        if (stored) {
            set({ favorites: JSON.parse(stored) });
        }
    },
    toggleFavorite: async (productId: number) => {
        const { favorites, token } = get();
        const isFav = favorites.includes(productId);
        const next = isFav
            ? favorites.filter(id => id !== productId)
            : [...favorites, productId];
        
        // Optimistic UI update
        set({ favorites: next });
        await AsyncStorage.setItem('user_favorites', JSON.stringify(next));

        if (token) {
            try {
                if (isFav) {
                    await api.delete(`/favorites/${productId}`);
                } else {
                    await api.post('/favorites', { product_id: productId });
                }
            } catch (err) {
                // Rollback if needed, or just let it sync next time
            }
        }
    },
}));
