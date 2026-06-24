import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing, Typography, Shadows } from '@/constants/theme';
import { useStore } from '@/store/useStore';

type HeaderProps = {
    title?: string;
    subtitle?: string;
};

export function Header({ title = 'Toko Nabil', subtitle = 'Belanja Mudah & Cepat' }: HeaderProps) {
    const { themeMode, toggleTheme } = useStore();
    const titleColor = themeMode === 'light' ? '#FFFFFF' : Colors.dark.text;
    const subTitleColor = themeMode === 'light' ? 'rgba(255,255,255,0.85)' : Colors.dark.textSecondary;

    return (
        <View style={styles.container}>
            <LinearGradient
                colors={themeMode === 'light' ? [Colors.primary, Colors.primaryDark] : [Colors.dark.surface, Colors.dark.background]}
                style={[styles.gradient, Shadows.md]}
            >
                <SafeAreaView edges={['top']} style={styles.safe}>
                    <View style={styles.topRow}>
                        <View style={styles.logoArea}>
                            <View style={styles.logoIcon}>
                                <MaterialIcons name="storefront" size={24} color={Colors.primary} />
                            </View>
                            <View>
                                <Text style={[styles.title, { color: titleColor }]}>{title}</Text>
                                <Text style={[styles.subtitle, { color: subTitleColor }]}>{subtitle}</Text>
                            </View>
                        </View>

                        <Pressable
                            onPress={toggleTheme}
                            style={({ pressed }) => [
                                styles.toggleBtn,
                                { backgroundColor: themeMode === 'light' ? 'rgba(255,255,255,0.2)' : Colors.dark.border },
                                pressed && { opacity: 0.7 }
                            ]}
                        >
                            <MaterialIcons
                                name={themeMode === 'light' ? 'wb-sunny' : 'nightlight-round'}
                                size={22}
                                color={themeMode === 'light' ? '#FFFFFF' : Colors.primaryLight}
                            />
                        </Pressable>
                    </View>
                </SafeAreaView>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        overflow: 'hidden',
        paddingBottom: 4, // for shadow
    },
    gradient: {
        borderBottomLeftRadius: 24,
        borderBottomRightRadius: 24,
        paddingBottom: Spacing.xl,
    },
    safe: {
        paddingHorizontal: Spacing.base,
    },
    topRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingTop: Spacing.md,
    },
    logoArea: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.md,
    },
    logoIcon: {
        width: 44,
        height: 44,
        borderRadius: Radius.md,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        ...Shadows.sm,
    },
    title: {
        fontSize: Typography.xl,
        fontWeight: Typography.bold,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: Typography.xs,
        fontWeight: Typography.medium,
        marginTop: 2,
    },
    toggleBtn: {
        width: 42,
        height: 42,
        borderRadius: Radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
});
