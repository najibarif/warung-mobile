import { useState } from 'react';
import {
    StyleSheet, TextInput, View, Pressable, Text,
    StatusBar, KeyboardAvoidingView,
    Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Radius, Shadows, Spacing, Typography } from '@/constants/theme';
import { useStore } from '@/store/useStore';
import { useThemeColor } from '@/hooks/use-theme-color';

type FieldKey = 'email' | 'password';

export default function LoginScreen() {
    const router = useRouter();
    const { login, isAuthLoading, authError, themeMode } = useStore();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [focused, setFocused] = useState<FieldKey | null>(null);

    const backgroundColor = useThemeColor({}, 'background');
    const surfaceColor = useThemeColor({}, 'surface');
    const textColor = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'border');
    const inputBackground = useThemeColor({}, 'inputBackground');
    const placeholderColor = useThemeColor({}, 'placeholder');

    const handleLogin = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Perhatian', 'Email dan password harus diisi.');
            return;
        }
        const success = await login(email.trim(), password);
        if (success) {
            router.replace('/(tabs)');
        }
    };

    const isEnabled = email.length > 0 && password.length > 0 && !isAuthLoading;
    const loginBtnBg = isEnabled ? Colors.primary : borderColor;

    return (
        <SafeAreaView style={[styles.safe, { backgroundColor }]}>
            <StatusBar barStyle="light-content" />

            <LinearGradient
                colors={themeMode === 'light' ? [Colors.primary, Colors.primaryDark] : [Colors.dark.surface, Colors.dark.background]}
                style={StyleSheet.absoluteFillObject}
            />

            <KeyboardAvoidingView
                style={styles.kav}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                <ScrollView
                    contentContainerStyle={styles.scroll}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.brand}>
                        <View style={styles.logoOuter}>
                            <MaterialIcons name="storefront" size={40} color={Colors.primary} />
                        </View>
                        <Text style={styles.brandName}>Toko Nabil</Text>
                        <Text style={styles.brandTagline}>Temukan Kebutuhan Harianmu</Text>
                    </View>

                    <View style={[styles.card, { backgroundColor: surfaceColor }, Shadows.lg]}>
                        <Text style={[styles.cardTitle, { color: textColor }]}>Masuk</Text>

                        {authError ? (
                            <View style={styles.errorBanner}>
                                <Text style={styles.errorText}>{authError}</Text>
                            </View>
                        ) : null}

                        <View style={styles.field}>
                            <Text style={[styles.label, { color: textColor }]}>Email</Text>
                            <View style={[
                                styles.inputRow,
                                { borderColor: borderColor, backgroundColor: inputBackground },
                                focused === 'email' && { borderColor: Colors.primary }
                            ]}>
                                <TextInput
                                    style={[styles.input, { color: textColor }]}
                                    value={email}
                                    onChangeText={setEmail}
                                    placeholder="admin@tokonabil.com"
                                    placeholderTextColor={placeholderColor}
                                    autoCapitalize="none"
                                    onFocus={() => setFocused('email')}
                                    onBlur={() => setFocused(null)}
                                />
                            </View>
                        </View>

                        <View style={styles.field}>
                            <Text style={[styles.label, { color: textColor }]}>Password</Text>
                            <View style={[
                                styles.inputRow,
                                { borderColor: borderColor, backgroundColor: inputBackground },
                                focused === 'password' && { borderColor: Colors.primary }
                            ]}>
                                <TextInput
                                    style={[styles.input, { color: textColor }]}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    placeholder="password"
                                    placeholderTextColor={placeholderColor}
                                    onFocus={() => setFocused('password')}
                                    onBlur={() => setFocused(null)}
                                />
                                <Pressable onPress={() => setShowPassword(!showPassword)}>
                                    <MaterialIcons name={showPassword ? "visibility" : "visibility-off"} size={20} color={Colors.primary} />
                                </Pressable>
                            </View>
                        </View>

                        <Pressable
                            onPress={handleLogin}
                            disabled={!isEnabled}
                            style={({ pressed }) => [
                                styles.loginBtn,
                                { backgroundColor: loginBtnBg },
                                pressed && isEnabled && { opacity: 0.8 },
                                isEnabled && Shadows.colored(Colors.primary)
                            ]}
                        >
                            {isAuthLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.loginBtnText}>Masuk Sekarang</Text>
                            )}
                        </Pressable>

                        <Pressable
                            onPress={() => router.back()}
                            style={styles.backBtn}
                        >
                            <Text style={{ color: Colors.primary, fontWeight: Typography.bold }}>Kembali</Text>
                        </Pressable>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1 },
    kav: { flex: 1 },
    scroll: { flexGrow: 1, justifyContent: 'center', padding: Spacing.xl },
    brand: { alignItems: 'center', marginBottom: Spacing.xxl },
    logoOuter: {
        width: 80, height: 80, borderRadius: Radius.card,
        backgroundColor: '#FFF', alignItems: 'center', justifyContent: 'center',
        marginBottom: Spacing.md,
    },
    brandName: { fontSize: Typography.xxl, fontWeight: Typography.bold, color: '#FFF' },
    brandTagline: { fontSize: Typography.sm, color: '#FFF', opacity: 0.8 },
    card: { borderRadius: Radius.card, padding: Spacing.xl },
    cardTitle: { fontSize: Typography.xl, fontWeight: Typography.bold, marginBottom: Spacing.lg },
    errorBanner: { backgroundColor: Colors.dangerLight, padding: 10, borderRadius: 8, marginBottom: 16 },
    errorText: { color: Colors.danger, fontSize: 12, textAlign: 'center' },
    field: { marginBottom: Spacing.base },
    label: { fontSize: Typography.sm, fontWeight: Typography.bold, marginBottom: 8 },
    inputRow: {
        flexDirection: 'row', alignItems: 'center', height: 50,
        borderWidth: 1, borderRadius: Radius.md, paddingHorizontal: 12,
    },
    input: { flex: 1, height: '100%', fontSize: 14 },
    loginBtn: { height: 50, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
    loginBtnText: { color: '#FFF', fontWeight: Typography.bold },
    backBtn: { marginTop: 16, alignItems: 'center' },
});
