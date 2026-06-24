import React from 'react';
import { StyleSheet, View, Text, Image, Pressable, Animated } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Colors, Radius, Spacing, Typography, Shadows } from '@/constants/theme';
import { PriceBadge } from './PriceBadge';
import { useThemeColor } from '@/hooks/use-theme-color';

interface ProductCardProps {
    product: any;
    onPress: () => void;
    isFavorite?: boolean;
    onFavoriteToggle?: () => void;
}

export function ProductCard({ product, onPress, isFavorite, onFavoriteToggle }: ProductCardProps) {
    const scaleAnim = React.useRef(new Animated.Value(1)).current;

    const backgroundColor = useThemeColor({}, 'surface');
    const textColor = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'border');

    const handlePressIn = () => {
        Animated.spring(scaleAnim, { toValue: 0.97, useNativeDriver: true }).start();
    };

    const handlePressOut = () => {
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }).start();
    };

    const isLowStock = product.stock > 0 && product.stock < 10;
    const isOutOfStock = product.stock === 0;

    return (
        <Animated.View style={[styles.container, { transform: [{ scale: scaleAnim }] }]}>
            <Pressable
                onPress={onPress}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                style={[styles.card, { backgroundColor, borderColor }, Shadows.sm]}
            >
                {/* Image Section */}
                <View style={styles.imageContainer}>
                    <Image 
                        source={{ uri: product.image?.startsWith('http') ? product.image : `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name)}&background=random&size=200` }} 
                        style={styles.image} 
                        resizeMode="cover" 
                    />

                    {/* Promo Tag */}
                    {product.is_promo && (
                        <View style={styles.promoTag}>
                            <Text style={styles.promoText}>Promo</Text>
                        </View>
                    )}

                    {/* Favorite Button */}
                    <Pressable
                        style={styles.favBtn}
                        onPress={onFavoriteToggle}
                        hitSlop={10}
                    >
                        <MaterialIcons
                            name={isFavorite ? 'favorite' : 'favorite-border'}
                            size={20}
                            color={isFavorite ? Colors.danger : '#FFF'}
                        />
                    </Pressable>

                    {/* Out of stock overlay */}
                    {isOutOfStock && (
                        <View style={styles.outOfStockOverlay}>
                            <Text style={styles.outOfStockText}>Habis</Text>
                        </View>
                    )}
                </View>

                {/* Content Section */}
                <View style={styles.content}>
                    <Text style={[styles.name, { color: textColor }]} numberOfLines={1}>
                        {product.name}
                    </Text>

                    <PriceBadge
                        price={product.price}
                        promoPrice={product.is_promo ? product.promo_price : null}
                        size="sm"
                    />

                    <View style={styles.footer}>
                        <View style={[
                            styles.stockBadge,
                            { backgroundColor: isOutOfStock ? Colors.dangerLight : isLowStock ? Colors.warningLight : Colors.successLight }
                        ]}>
                            <Text style={[
                                styles.stockText,
                                { color: isOutOfStock ? Colors.danger : isLowStock ? Colors.warning : Colors.success }
                            ]}>
                                Stok: {product.stock}
                            </Text>
                        </View>
                    </View>
                </View>
            </Pressable>
        </Animated.View>
    );
}

const styles = StyleSheet.create({
    container: {
        width: '48%',
        marginBottom: Spacing.md,
    },
    card: {
        borderRadius: Radius.card,
        borderWidth: 1,
        overflow: 'hidden',
    },
    imageContainer: {
        height: 120,
        backgroundColor: '#F3F4F6',
        position: 'relative',
    },
    image: {
        width: '100%',
        height: '100%',
    },
    promoTag: {
        position: 'absolute',
        top: 8,
        left: 8,
        backgroundColor: Colors.danger,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: Radius.sm,
    },
    promoText: {
        color: '#FFF',
        fontSize: 10,
        fontWeight: Typography.bold,
    },
    favBtn: {
        position: 'absolute',
        top: 8,
        right: 8,
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: 'rgba(0,0,0,0.3)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    outOfStockOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0,0,0,0.4)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    outOfStockText: {
        color: '#FFF',
        fontWeight: Typography.bold,
        fontSize: Typography.sm,
    },
    content: {
        padding: Spacing.sm,
        gap: 4,
    },
    name: {
        fontSize: Typography.sm,
        fontWeight: Typography.semibold,
    },
    footer: {
        marginTop: 4,
    },
    stockBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: Radius.xs,
    },
    stockText: {
        fontSize: 10,
        fontWeight: Typography.bold,
    },
});
