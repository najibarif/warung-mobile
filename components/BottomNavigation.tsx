import React from 'react';
import { StyleSheet, View, Text, Pressable, Platform } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Radius, Spacing, Typography, Shadows } from '@/constants/theme';
import { useStore } from '@/store/useStore';

export function BottomNavigation({ state, descriptors, navigation }: BottomTabBarProps) {
    const insets = useSafeAreaInsets();
    const themeMode = useStore((state) => state.themeMode);

    const backgroundColor = themeMode === 'light' ? Colors.light.surface : Colors.dark.surface;
    const borderColor = themeMode === 'light' ? Colors.light.border : Colors.dark.border;

    return (
        <View style={[
            styles.container,
            {
                bottom: Platform.OS === 'ios' ? insets.bottom + 10 : 20,
                backgroundColor,
                borderColor,
            },
            Shadows.lg
        ]}>
            {state.routes.map((route, index) => {
                const { options } = descriptors[route.key];
                const label = options.title !== undefined ? options.title : route.name;
                const isFocused = state.index === index;

                const onPress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate(route.name);
                    }
                };

                let iconName: React.ComponentProps<typeof MaterialIcons>['name'] = 'help-outline';
                if (route.name === 'index') iconName = isFocused ? 'home' : 'home-outline';
                if (route.name === 'search') iconName = 'search';
                if (route.name === 'favorites') iconName = isFocused ? 'favorite' : 'favorite-border';
                if (route.name === 'cart') iconName = isFocused ? 'shopping-cart' : 'shopping-cart';
                if (route.name === 'profile') iconName = 'person';

                return (
                    <Pressable
                        key={route.key}
                        onPress={onPress}
                        style={[
                            styles.tabItem,
                            isFocused && { backgroundColor: Colors.primaryLight + '40' }
                        ]}
                    >
                        <MaterialIcons
                            name={iconName}
                            size={24}
                            color={isFocused ? Colors.primary : Colors[themeMode].tabIconDefault}
                        />
                        {isFocused && <Text style={[styles.label, { color: Colors.primary }]}>{label}</Text>}
                    </Pressable>
                );
            })}


        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        flexDirection: 'row',
        alignSelf: 'center',
        width: '90%',
        height: 64,
        borderRadius: 32,
        borderWidth: 1,
        paddingHorizontal: Spacing.sm,
        alignItems: 'center',
        justifyContent: 'space-around',
        zIndex: 100,
    },
    tabItem: {
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
        gap: 4,
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 20,
    },
    iconWrapper: {
        width: 40,
        height: 40,
        borderRadius: 999,
        alignItems: 'center',
        justifyContent: 'center',
    },
    label: {
        fontSize: Typography.xs,
        fontWeight: Typography.bold,
    },
});
