import {
    StyleSheet, View, Text, FlatList,
    StatusBar, Image, Pressable
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';

import { useStore } from '@/store/useStore';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { PriceBadge } from '@/components/PriceBadge';
import { Header } from '@/components/Header';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function FavoritesScreen() {
    const router = useRouter();
    const { products, themeMode, favorites, toggleFavorite } = useStore();

    const backgroundColor = useThemeColor({}, 'background');
    const surfaceColor = useThemeColor({}, 'surface');
    const textColor = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'border');
    const textTertiary = useThemeColor({}, 'textTertiary');
    const textSecondary = useThemeColor({}, 'textSecondary');
    const borderLight = useThemeColor({}, 'borderLight');

    const favoriteProducts = products.filter((p) => favorites.includes(p.id));



    return (
        <SafeAreaView style={[styles.safe, { backgroundColor }]}>
            <StatusBar barStyle={themeMode === 'light' ? 'dark-content' : 'light-content'} />

            {/* Header */}
            <Header title="Favorit" subtitle={`${favoriteProducts.length} barang disimpan`} />

            {favoriteProducts.length === 0 ? (
                <View style={styles.emptyState}>
                    <View style={[styles.emptyIconWrap, { backgroundColor: borderLight }]}>
                        <MaterialIcons name="favorite-border" size={48} color={textTertiary} />
                    </View>
                    <Text style={[styles.emptyTitle, { color: textColor }]}>Kosong</Text>
                    <Text style={[styles.emptySubtitle, { color: textSecondary }]}>Belum ada barang yang kamu sukai</Text>
                </View>
            ) : (
                <FlatList
                    data={favoriteProducts}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    renderItem={({ item }) => (
                        <Pressable
                            onPress={() => router.push(`/product/${item.id}`)}
                            style={[styles.favCard, { backgroundColor: surfaceColor, borderColor }, Shadows.sm]}
                        >
                            <Image source={{ uri: item.image }} style={styles.favImage} />
                            <View style={styles.favContent}>
                                <Text style={[styles.favName, { color: textColor }]} numberOfLines={1}>{item.name}</Text>
                                <PriceBadge
                                    price={item.price}
                                    promoPrice={item.is_promo ? item.promo_price : null}
                                    size="sm"
                                />
                            </View>
                            <Pressable onPress={() => toggleFavorite(item.id)} style={styles.favHeartBtn}>
                                <MaterialIcons name="favorite" size={22} color={Colors.danger} />
                            </Pressable>
                        </Pressable>
                    )}
                    ListFooterComponent={<View style={{ height: 100 }} />}
                />
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1 },
    header: {
        paddingHorizontal: Spacing.base,
        paddingVertical: Spacing.base,
        borderBottomWidth: 1,
    },
    headerTitle: {
        fontSize: Typography.xxl,
        fontWeight: Typography.extrabold,
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: Typography.xs,
        fontWeight: Typography.bold,
        marginTop: 2,
        textTransform: 'uppercase',
    },
    list: {
        padding: Spacing.base,
        gap: Spacing.md,
    },
    emptyState: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.sm,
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
        fontWeight: Typography.bold,
    },
    emptySubtitle: {
        fontSize: Typography.base,
    },
    favCard: {
        flexDirection: 'row',
        borderRadius: Radius.card,
        borderWidth: 1.5,
        overflow: 'hidden',
        alignItems: 'center',
    },
    favImage: {
        width: 70,
        height: 70,
        backgroundColor: '#F3F4F6',
    },
    favContent: {
        flex: 1,
        padding: Spacing.md,
    },
    favName: {
        fontSize: Typography.sm,
        fontWeight: Typography.bold,
        marginBottom: 4,
    },
    favHeartBtn: {
        padding: Spacing.md,
    },
});
