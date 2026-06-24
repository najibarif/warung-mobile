import { useEffect, useState } from 'react';
import {
  StyleSheet, FlatList, View, Text,
} from 'react-native';
import { useRouter } from 'expo-router';

import { ProductCard } from '@/components/ProductCard';
import { CategoryFilter } from '@/components/CategoryFilter';
import { SearchBar } from '@/components/SearchBar';
import { Header } from '@/components/Header';
import { SkeletonGrid } from '@/components/SkeletonCard';
import { useStore } from '@/store/useStore';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { useThemeColor } from '@/hooks/use-theme-color';

export default function HomeScreen() {
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const { products, categories, isLoading, fetchProducts, fetchCategories, syncOfflineData, favorites, toggleFavorite } = useStore();
  const backgroundColor = useThemeColor({}, 'background');
  const textColor = useThemeColor({}, 'text');
  const borderColor = useThemeColor({}, 'border');
  const textSecondary = useThemeColor({}, 'textSecondary');

  useEffect(() => {
    syncOfflineData();
    fetchCategories();
    fetchProducts();
  }, []);

  const filtered = products.filter((p) => {
    const byCategory = selectedCategory === 0 || p.category_id === selectedCategory;
    const bySearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    return byCategory && bySearch;
  });



  return (
    <View style={[styles.root, { backgroundColor }]}>
      <Header />

      <View style={styles.searchSection}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          onScannerPress={() => router.push('/scanner')}
          placeholder="Cari kebutuhan apa saja..."
        />
      </View>

      <View style={[styles.catWrap, { borderBottomColor: borderColor }]}>
        <CategoryFilter
          categories={categories}
          selectedId={selectedCategory}
          onSelect={setSelectedCategory}
        />
      </View>

      <View style={styles.content}>
        <View style={styles.countRow}>
          <Text style={[styles.countText, { color: textSecondary }]}>
            {isLoading ? 'Memuat...' : `${filtered.length} produk pilihan`}
          </Text>
        </View>

        {isLoading ? (
          <SkeletonGrid count={6} />
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => item.id.toString()}
            numColumns={2}
            contentContainerStyle={styles.grid}
            showsVerticalScrollIndicator={false}
            columnWrapperStyle={{ justifyContent: 'space-between' }}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={[styles.emptyTitle, { color: textColor }]}>Tidak ditemukan</Text>
              </View>
            }
            renderItem={({ item }) => (
              <ProductCard
                product={item}
                onPress={() => router.push(`/product/${item.id}`)}
                isFavorite={favorites.includes(item.id)}
                onFavoriteToggle={() => toggleFavorite(item.id)}
              />
            )}
            ListFooterComponent={<View style={{ height: 100 }} />}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  searchSection: {
    marginTop: -25,
    zIndex: 10,
  },
  catWrap: {
    backgroundColor: 'transparent',
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
    borderBottomWidth: 1,
  },
  content: {
    flex: 1,
  },
  countRow: {
    paddingHorizontal: Spacing.base,
    paddingVertical: Spacing.sm,
  },
  countText: {
    fontSize: Typography.xs,
    fontWeight: Typography.bold,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  grid: {
    padding: Spacing.sm,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyTitle: {
    fontSize: Typography.md,
    fontWeight: Typography.bold,
  },
});
