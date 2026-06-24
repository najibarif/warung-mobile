import { StyleSheet, View, Text, FlatList, Pressable, Image, ActivityIndicator, Alert } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';

import { useStore } from '@/store/useStore';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { Header } from '@/components/Header';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function CartScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { cart, user, checkout, updateCartQuantity, removeFromCart } = useStore();
    const [isCheckingOut, setIsCheckingOut] = useState(false);

    const backgroundColor = useThemeColor({}, 'background');
    const surfaceColor = useThemeColor({}, 'surface');
    const textColor = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'border');
    const textSecondary = useThemeColor({}, 'textSecondary');
    const borderLight = useThemeColor({}, 'borderLight');

    const total = cart.reduce((sum, item) => {
        const price = item.product.is_promo && item.product.promo_price ? item.product.promo_price : item.product.price;
        return sum + price * item.quantity;
    }, 0);

    const formatPrice = (value: number) => {
        return 'Rp ' + value.toLocaleString('id-ID');
    };

    const handleCheckout = async () => {
        if (!user) {
            Alert.alert('Perlu Masuk', 'Silakan masuk ke akun Anda terlebih dahulu untuk membuat pesanan.', [
                { text: 'Batal', style: 'cancel' },
                { text: 'Masuk', onPress: () => router.push('/login') }
            ]);
            return;
        }

        setIsCheckingOut(true);
        try {
            const success = await checkout();
            if (success) {
                Alert.alert('Pesanan Dibuat!', 'Transaksi Anda berhasil diproses. Terima kasih telah belanja!', [
                    { text: 'OK', onPress: () => router.replace('/') }
                ]);
            } else {
                Alert.alert('Gagal', 'Terjadi kesalahan saat memproses pesanan Anda.');
            }
        } catch (err: any) {
            Alert.alert('Gagal', err.response?.data?.message || 'Gagal memproses pesanan.');
        } finally {
            setIsCheckingOut(false);
        }
    };

    return (
        <View style={[styles.root, { backgroundColor }]}>
            {/* Header */}
            <Header title="Keranjang" subtitle={`${cart.length} jenis barang siap beli`} />

            {cart.length === 0 ? (
                <View style={styles.emptyState}>
                    <View style={[styles.emptyIconWrap, { backgroundColor: borderLight }]}>
                        <MaterialIcons name="shopping-basket" size={48} color={textSecondary} />
                    </View>
                    <Text style={[styles.emptyTitle, { color: textColor }]}>Keranjang Kosong</Text>
                    <Text style={[styles.emptySubtitle, { color: textSecondary }]}>Ayo pilih barang kebutuhanmu dan masukkan keranjang</Text>
                    <Pressable
                        onPress={() => router.push('/')}
                        style={[styles.shopBtn, Shadows.sm, { backgroundColor: Colors.primary }]}
                    >
                        <Text style={styles.shopBtnText}>Mulai Belanja</Text>
                    </Pressable>
                </View>
            ) : (
                <View style={styles.container}>
                    <FlatList
                        data={cart}
                        keyExtractor={(item) => item.product.id.toString()}
                        contentContainerStyle={styles.list}
                        showsVerticalScrollIndicator={false}
                        renderItem={({ item }) => {
                            const price = item.product.is_promo && item.product.promo_price ? item.product.promo_price : item.product.price;
                            return (
                                <View style={[styles.cartCard, { backgroundColor: surfaceColor, borderColor }, Shadows.sm]}>
                                    <Image 
                                        source={{ uri: item.product.image?.startsWith('http') ? item.product.image : `https://ui-avatars.com/api/?name=${encodeURIComponent(item.product.name)}&background=random` }} 
                                        style={styles.cartImage} 
                                    />
                                    <View style={styles.cartContent}>
                                        <Text style={[styles.cartName, { color: textColor }]} numberOfLines={1}>{item.product.name}</Text>
                                        <Text style={styles.cartPrice}>{formatPrice(price)}</Text>
                                        
                                        <View style={styles.qtyRow}>
                                            <Pressable 
                                                onPress={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                                                style={styles.qtyBtn}
                                            >
                                                <MaterialIcons name="remove" size={16} color={textColor} />
                                            </Pressable>
                                            <Text style={[styles.qtyText, { color: textColor }]}>{item.quantity}</Text>
                                            <Pressable 
                                                onPress={() => {
                                                    if (item.quantity >= item.product.stock) {
                                                        Alert.alert('Stok Terbatas', `Stok maksimal produk ini adalah ${item.product.stock} unit.`);
                                                        return;
                                                    }
                                                    updateCartQuantity(item.product.id, item.quantity + 1);
                                                }}
                                                style={styles.qtyBtn}
                                            >
                                                <MaterialIcons name="add" size={16} color={textColor} />
                                            </Pressable>
                                        </View>
                                    </View>

                                    <Pressable 
                                        onPress={() => removeFromCart(item.product.id)}
                                        style={styles.deleteBtn}
                                    >
                                        <MaterialIcons name="delete-outline" size={22} color={Colors.danger} />
                                    </Pressable>
                                </View>
                            );
                        }}
                        ListFooterComponent={<View style={{ height: 160 }} />}
                    />

                    {/* Checkout Panel */}
                    <View style={[styles.bottomBar, { 
                        backgroundColor: surfaceColor, 
                        borderTopColor: borderColor,
                        bottom: insets.bottom + 64 + 10,
                    }, Shadows.lg]}>
                        <View style={styles.totalRow}>
                            <View>
                                <Text style={[styles.totalLabel, { color: textSecondary }]}>Total Pembayaran</Text>
                                <Text style={styles.totalValue}>{formatPrice(total)}</Text>
                            </View>
                            <Pressable
                                onPress={handleCheckout}
                                disabled={isCheckingOut}
                                style={[styles.checkoutBtn, { backgroundColor: Colors.primary }, isCheckingOut && { opacity: 0.8 }]}
                            >
                                {isCheckingOut ? (
                                    <ActivityIndicator color="#fff" />
                                ) : (
                                    <>
                                        <Text style={styles.checkoutBtnText}>Checkout</Text>
                                        <MaterialIcons name="chevron-right" size={20} color="#fff" />
                                    </>
                                )}
                            </Pressable>
                        </View>
                    </View>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    root: { flex: 1 },
    container: { flex: 1 },
    list: {
        padding: Spacing.base,
        gap: Spacing.md,
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
        padding: Spacing.xl,
    },
    emptyIconWrap: {
        width: 80,
        height: 80,
        borderRadius: 40,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.sm,
    },
    emptyTitle: {
        fontSize: Typography.xl,
        fontWeight: 'bold',
    },
    emptySubtitle: {
        fontSize: Typography.base,
        textAlign: 'center',
        lineHeight: 22,
        paddingHorizontal: Spacing.md,
    },
    shopBtn: {
        marginTop: Spacing.md,
        paddingVertical: 12,
        paddingHorizontal: 28,
        borderRadius: Radius.pill,
    },
    shopBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: Typography.sm,
    },
    cartCard: {
        flexDirection: 'row',
        borderRadius: Radius.card,
        borderWidth: 1.5,
        overflow: 'hidden',
        alignItems: 'center',
        padding: Spacing.md,
    },
    cartImage: {
        width: 70,
        height: 70,
        borderRadius: Radius.sm,
        backgroundColor: '#F3F4F6',
    },
    cartContent: {
        flex: 1,
        paddingHorizontal: Spacing.md,
        justifyContent: 'center',
    },
    cartName: {
        fontSize: Typography.sm,
        fontWeight: 'bold',
        marginBottom: 2,
    },
    cartPrice: {
        fontSize: Typography.sm,
        color: Colors.primaryLight,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    qtyRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    qtyBtn: {
        width: 28,
        height: 28,
        borderRadius: Radius.xs,
        borderWidth: 1,
        borderColor: '#9CA3AF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    qtyText: {
        fontSize: Typography.base,
        fontWeight: 'bold',
    },
    deleteBtn: {
        padding: Spacing.sm,
    },
    bottomBar: {
        position: 'absolute',
        left: '5%',
        right: '5%',
        borderRadius: Radius.lg,
        padding: Spacing.base,
        borderWidth: 1,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: Typography.xs,
        fontWeight: 'bold',
        textTransform: 'uppercase',
    },
    totalValue: {
        fontSize: Typography.lg,
        fontWeight: '800',
        color: Colors.primary,
        marginTop: 2,
    },
    checkoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: Radius.md,
        gap: 4,
    },
    checkoutBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: Typography.sm,
    },
});
