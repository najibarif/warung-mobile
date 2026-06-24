import { StyleSheet, View, Text } from 'react-native';

export default function ScannerScreen() {
    return (
        <View style={styles.container}>
            <Text>Scanner Screen Placeholder</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
