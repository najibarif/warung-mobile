import React from 'react';
import { View, Text, StyleSheet, Pressable, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useStore } from '@/store/useStore';
import { Colors, Spacing, Typography, Radius } from '@/constants/theme';
import { Header } from '@/components/Header';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function ProfileScreen() {
    const router = useRouter();
    const { user, logout } = useStore();
    
    const backgroundColor = useThemeColor({}, 'background');
    const surfaceColor = useThemeColor({}, 'surface');
    const textColor = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'border');

    const handleAuthAction = async () => {
        if (user) {
            Alert.alert('Keluar', 'Yakin ingin keluar?', [
                { text: 'Batal', style: 'cancel' },
                { text: 'Keluar', style: 'destructive', onPress: async () => { await logout(); router.replace('/(tabs)'); } }
            ]);
        } else {
            router.push('/login');
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor }]}>
            <Header title="Profil Pelanggan" subtitle="Pengaturan Akun" />

            <View style={styles.content}>
                <View style={[styles.card, { backgroundColor: surfaceColor, borderColor }]}>
                    <View style={styles.avatar}>
                        <MaterialIcons name="person" size={48} color={Colors.primary} />
                    </View>
                    <Text style={[styles.name, { color: textColor }]}>
                        {user ? user.name : 'Tamu'}
                    </Text>
                    <Text style={[styles.email, { color: textColor }]}>
                        {user ? user.email : 'Silakan login untuk menyimpan pesanan'}
                    </Text>

                    <Pressable
                        onPress={handleAuthAction}
                        style={[
                            styles.button,
                            { backgroundColor: user ? Colors.dangerLight : Colors.primaryLight }
                        ]}
                    >
                        <MaterialIcons
                            name={user ? "logout" : "login"}
                            size={20}
                            color={user ? Colors.danger : Colors.primary}
                        />
                        <Text style={[styles.buttonText, { color: user ? Colors.danger : Colors.primary }]}>
                            {user ? 'Keluar' : 'Masuk / Daftar'}
                        </Text>
                    </Pressable>
                </View>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: {
        padding: Spacing.base,
        borderBottomWidth: 1,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: Typography.lg,
        fontWeight: Typography.bold,
    },
    content: {
        padding: Spacing.base,
    },
    card: {
        padding: Spacing.xl,
        borderRadius: Radius.card,
        borderWidth: 1,
        alignItems: 'center',
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: Colors.primaryLight + '40',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    name: {
        fontSize: Typography.xl,
        fontWeight: Typography.bold,
        marginBottom: 4,
    },
    email: {
        fontSize: Typography.sm,
        opacity: 0.7,
        marginBottom: Spacing.lg,
    },
    button: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: Radius.md,
        gap: 8,
    },
    buttonText: {
        fontWeight: Typography.bold,
        fontSize: Typography.sm,
    },
});
