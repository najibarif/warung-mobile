import {
    StyleSheet, Image, View, ScrollView, Pressable,
    Text, StatusBar, Alert
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { useStore } from '@/store/useStore';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { PriceBadge } from '@/components/PriceBadge';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function ProductDetailScreen() {
    const { id } = useLocalSearchParams();
    const router = useRouter();
    const { products, themeMode, addToCart, favorites, toggleFavorite } = useStore();
    const insets = useSafeAreaInsets();

    const backgroundColor = useThemeColor({}, 'background');
    const surfaceColor = useThemeColor({}, 'surface');
    const textColor = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'border');
    const inputBackground = useThemeColor({}, 'inputBackground');
    const textTertiary = useThemeColor({}, 'textTertiary');
    const textSecondary = useThemeColor({}, 'textSecondary');

    const product = products.find((p) => p.id === Number(id));
    const isFavorite = product ? favorites.includes(product.id) : false;

    if (!product) {
        return (
            <SafeAreaView style={[styles.centered, { backgroundColor }]}>
                <StatusBar barStyle={themeMode === 'light' ? 'dark-content' : 'light-content'} />
                <MaterialIcons name="inventory" size={64} color={borderColor} />
                <Text style={[styles.notFoundTitle, { color: textColor }]}>Produk tidak ditemukan</Text>
                <Pressable
                    onPress={() => router.back()}
                    style={[styles.backPillBtn, { backgroundColor: Colors.primary }]}
                >
                    <Text style={styles.backPillBtnText}>Kembali</Text>
                </Pressable>
            </SafeAreaView>
        );
    }

    const isOutOfStock = product.stock === 0;

    return (
        <View style={[styles.container, { backgroundColor }]}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />

            <ScrollView style={styles.scroll} bounces={false} showsVerticalScrollIndicator={false}>
                {/* Hero Image */}
                <View style={styles.heroContainer}>
                    <Image 
                        source={{ uri: product.image?.startsWith('http') ? product.image : `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=random&size=400` }} 
                        style={styles.heroImage} 
                        resizeMode="cover" 
                    />
                    <LinearGradient
                        colors={['rgba(0,0,0,0.5)', 'transparent']}
                        style={styles.heroGradient}
                    />

                    {/* Back & Favorite */}
                    <View style={styles.heroActions}>
                        <Pressable onPress={() => router.back()} style={styles.heroBtn}>
                            <MaterialIcons name="arrow-back" size={24} color="#fff" />
                        </Pressable>
                        <Pressable onPress={() => toggleFavorite(product.id)} style={styles.heroBtn}>
                            <MaterialIcons
                                name={isFavorite ? 'favorite' : 'favorite-border'}
                                size={22}
                                color={isFavorite ? Colors.danger : '#fff'}
                            />
                        </Pressable>
                    </View>

                    {product.is_promo && (
                        <View style={styles.heroBadge}>
                            <Text style={styles.heroBadgeText}>PROMO</Text>
                        </View>
                    )}
                </View>

                {/* Detail Card */}
                <View style={[styles.detailCard, { backgroundColor: surfaceColor }]}>
                    {/* Category pill */}
                    <View style={[styles.categoryPill, { backgroundColor: Colors.primaryLight + '40' }]}>
                        <Text style={[styles.categoryPillText, { color: Colors.primary }]}>
                            {product.barcode || 'Produk Umum'}
                        </Text>
                    </View>

                    <Text style={[styles.productName, { color: textColor }]}>{product.name}</Text>

                    <View style={[styles.priceCard, { backgroundColor: inputBackground, borderColor }]}>
                        <View>
                            <Text style={[styles.priceLabel, { color: textTertiary }]}>Harga</Text>
                            <PriceBadge
                                price={product.price}
                                promoPrice={product.is_promo ? product.promo_price : null}
                                size="lg"
                            />
                        </View>
                        <View style={[styles.stockBadge, {
                            backgroundColor: isOutOfStock ? Colors.dangerLight + '40' : Colors.successLight + '40',
                        }]}>
                            <Text style={[styles.stockText, {
                                color: isOutOfStock ? Colors.danger : Colors.primary,
                            }]}>
                                {isOutOfStock ? 'Stok Habis' : `${product.stock} Tersedia`}
                            </Text>
                        </View>
                    </View>

                    <View style={[styles.divider, { backgroundColor: borderColor }]} />

                    <Text style={[styles.sectionTitle, { color: textColor }]}>Informasi Produk</Text>
                    <View style={styles.infoGrid}>
                        {[
                            { label: 'Stok', value: `${product.stock} unit` },
                            { label: 'Barkode', value: product.barcode || '-' },
                            { label: 'Status', value: isOutOfStock ? 'Kosong' : 'Tersedia', color: isOutOfStock ? Colors.danger : Colors.primary },
                            { label: 'Promo', value: product.is_promo ? 'Ya' : 'Tidak', color: product.is_promo ? Colors.primary : undefined },
                        ].map((item, i) => (
                            <View key={i} style={[styles.infoItem, { backgroundColor: inputBackground }]}>
                                <Text style={[styles.infoLabel, { color: textTertiary }]}>{item.label}</Text>
                                <Text style={[styles.infoValue, { color: item.color || textColor }]}>{item.value}</Text>
                            </View>
                        ))}
                    </View>

                    <View style={[styles.divider, { backgroundColor: borderColor }]} />
                    <Text style={[styles.sectionTitle, { color: textColor }]}>Deskripsi</Text>
                    <Text style={[styles.descText, { color: textSecondary }]}>
                        {product.description || 'Barang berkualitas di Toko Nabil. Silakan hubungi pembeli untuk info lebih lanjut.'}
                    </Text>

                    <View style={{ height: 120 }} />
                </View>
            </ScrollView>

            {/* Bottom CTA */}
            {!isOutOfStock && (
                <View style={[styles.bottomBar, { 
                    backgroundColor: surfaceColor, 
                    borderTopColor: borderColor,
                    paddingBottom: Math.max(insets.bottom, Spacing.md) 
                }]}>
                    <View style={styles.bottomPrice}>
                        <Text style={[styles.bottomPriceLabel, { color: textTertiary }]}>Harga</Text>
                        <PriceBadge
                            price={product.price}
                            promoPrice={product.is_promo ? product.promo_price : null}
                            size="md"
                        />
                    </View>
                    <Pressable
                        onPress={() => {
                            addToCart(product);
                            Alert.alert("Berhasil", `${product.name} ditambahkan ke keranjang!`, [
                                { text: "Lanjut Belanja", style: "cancel" },
                                { text: "Ke Keranjang", onPress: () => router.push('/cart') }
                            ]);
                        }}
                        style={({ pressed }) => [
                            styles.ctaBtn,
                            { backgroundColor: Colors.primary },
                            pressed && { opacity: 0.8 },
                            Shadows.colored(Colors.primary),
                        ]}
                    >
                        <MaterialIcons name="add-shopping-cart" size={20} color="#fff" />
                        <Text style={styles.ctaBtnText}>Tambah</Text>
                    </Pressable>
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scroll: { flex: 1 },
    centered: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
    notFoundTitle: { fontSize: Typography.xl, fontWeight: Typography.bold },
    backPillBtn: { paddingHorizontal: 28, paddingVertical: 12, borderRadius: Radius.pill },
    backPillBtnText: { color: '#fff', fontWeight: Typography.bold },
    heroContainer: { height: 350, position: 'relative' },
    heroImage: { width: '100%', height: '100%' },
    heroGradient: { position: 'absolute', top: 0, left: 0, right: 0, height: 120 },
    heroActions: {
        position: 'absolute', top: 50, left: Spacing.base, right: Spacing.base,
        flexDirection: 'row', justifyContent: 'space-between',
    },
    heroBtn: {
        width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(0,0,0,0.3)',
        alignItems: 'center', justifyContent: 'center',
    },
    heroBadge: {
        position: 'absolute', bottom: 40, left: Spacing.base,
        backgroundColor: Colors.danger, paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radius.pill,
    },
    heroBadgeText: { color: '#fff', fontWeight: Typography.bold, fontSize: Typography.xs },
    detailCard: {
        marginTop: -30, borderTopLeftRadius: 30, borderTopRightRadius: 30,
        padding: Spacing.base, paddingTop: Spacing.xl, ...Shadows.lg,
    },
    categoryPill: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: Radius.pill, marginBottom: Spacing.md },
    categoryPillText: { fontSize: Typography.xs, fontWeight: Typography.bold },
    productName: { fontSize: Typography.xxl, fontWeight: Typography.extrabold, marginBottom: Spacing.md, letterSpacing: -0.5 },
    priceCard: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderRadius: Radius.card, padding: Spacing.md, marginBottom: Spacing.base, borderWidth: 1 },
    priceLabel: { fontSize: 10, fontWeight: Typography.bold, textTransform: 'uppercase', marginBottom: 2 },
    stockBadge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: Radius.pill },
    stockText: { fontSize: Typography.sm, fontWeight: Typography.bold },
    divider: { height: 1.5, marginVertical: Spacing.base },
    sectionTitle: { fontSize: Typography.md, fontWeight: Typography.bold, marginBottom: Spacing.md },
    infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    infoItem: { width: '48%', padding: Spacing.md, borderRadius: Radius.md, gap: 4 },
    infoLabel: { fontSize: 10, fontWeight: Typography.bold, textTransform: 'uppercase' },
    infoValue: { fontSize: Typography.sm, fontWeight: Typography.bold },
    descText: { fontSize: Typography.sm, lineHeight: 22 },
    bottomBar: {
        position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center',
        paddingHorizontal: Spacing.base, paddingTop: Spacing.md,
        borderTopWidth: 1.5, gap: Spacing.md,
    },
    bottomPrice: { flex: 1 },
    bottomPriceLabel: { fontSize: 10, fontWeight: Typography.bold, textTransform: 'uppercase' },
    ctaBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: 24, paddingVertical: 14, borderRadius: Radius.button },
    ctaBtnText: { color: '#fff', fontSize: Typography.base, fontWeight: Typography.bold },
});
