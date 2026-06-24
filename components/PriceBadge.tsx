/**
 * PriceBadge — Displays price prominently with optional strikethrough
 */
import { StyleSheet, View, Text } from 'react-native';
import { Colors, Typography } from '@/constants/theme';

interface PriceBadgeProps {
    price: number;
    promoPrice?: number | null;
    size?: 'sm' | 'md' | 'lg';
    showLabel?: boolean;
}

export function PriceBadge({ price, promoPrice, size = 'md', showLabel = false }: PriceBadgeProps) {
    const isPromo = promoPrice != null && promoPrice < price;

    const formatIDR = (v: number) =>
        new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
        }).format(v);

    const fontSize = size === 'sm' ? Typography.base : size === 'lg' ? Typography.xxl : Typography.xl;
    const strikeFontSize = size === 'sm' ? Typography.xs : Typography.sm;

    return (
        <View style={styles.wrapper}>
            {showLabel && <Text style={styles.label}>Harga</Text>}
            {isPromo && (
                <Text style={[styles.strike, { fontSize: strikeFontSize }]}>
                    {formatIDR(price)}
                </Text>
            )}
            <Text style={[styles.price, { fontSize, color: Colors.secondary }]}>
                {formatIDR(isPromo ? promoPrice! : price)}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: {
        flexDirection: 'column',
    },
    label: {
        fontSize: Typography.xs,
        color: Colors.light.textTertiary,
        fontWeight: Typography.medium,
        marginBottom: 2,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    price: {
        fontWeight: Typography.bold,
        letterSpacing: -0.3,
    },
    strike: {
        color: Colors.light.textTertiary,
        textDecorationLine: 'line-through',
        marginBottom: 2,
    },
});
