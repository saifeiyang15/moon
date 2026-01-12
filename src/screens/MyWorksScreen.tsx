/**
 * 我的作品页
 * 功能：查看自己发布的涂鸦、点赞数、被收藏数
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Image,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
  Alert,
} from 'react-native';
import { doodleApi } from '../services/api';
import { Doodle } from '../types';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const ITEM_MARGIN = 10;
const ITEM_WIDTH = (width - ITEM_MARGIN * (COLUMN_COUNT + 1)) / COLUMN_COUNT;

// 模拟当前用户ID
const CURRENT_USER_ID = 1;

const MyWorksScreen: React.FC = () => {
  const [doodles, setDoodles] = useState<Doodle[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // 加载我的涂鸦列表
  const loadMyDoodles = useCallback(
    async (pageNum: number, isRefresh: boolean = false) => {
      if (loading || (!hasMore && !isRefresh)) return;

      try {
        setLoading(true);
        const response = await doodleApi.getMyDoodles(
          CURRENT_USER_ID,
          pageNum,
          20
        );

        if (response.code === 200 && response.data) {
          const newDoodles = response.data.records;

          if (isRefresh) {
            setDoodles(newDoodles);
          } else {
            setDoodles((prev) => [...prev, ...newDoodles]);
          }

          setHasMore(pageNum < response.data.pages);
          setPage(pageNum);
        }
      } catch (error) {
        console.error('加载我的涂鸦失败:', error);
        Alert.alert('错误', '加载失败，请稍后重试');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [loading, hasMore]
  );

  // 初始加载
  useEffect(() => {
    loadMyDoodles(1, true);
  }, []);

  // 下拉刷新
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setHasMore(true);
    loadMyDoodles(1, true);
  }, [loadMyDoodles]);

  // 加载更多
  const onLoadMore = useCallback(() => {
    if (!loading && hasMore) {
      loadMyDoodles(page + 1);
    }
  }, [loading, hasMore, page, loadMyDoodles]);

  // 删除涂鸦
  const handleDelete = useCallback((doodle: Doodle) => {
    Alert.alert('确认删除', '确定要删除这幅作品吗？', [
      { text: '取消', style: 'cancel' },
      {
        text: '删除',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await doodleApi.deleteDoodle(
              doodle.id,
              CURRENT_USER_ID
            );

            if (response.code === 200) {
              // 从列表中移除
              setDoodles((prev) => prev.filter((item) => item.id !== doodle.id));
              Alert.alert('成功', '作品已删除');
            } else {
              Alert.alert('失败', response.message || '删除失败');
            }
          } catch (error) {
            console.error('删除涂鸦失败:', error);
            Alert.alert('错误', '删除失败，请稍后重试');
          }
        },
      },
    ]);
  }, []);

  // 渲染统计信息
  const renderHeader = () => {
    const totalLikes = doodles.reduce((sum, item) => sum + item.likeCount, 0);
    const totalCollects = doodles.reduce(
      (sum, item) => sum + item.collectCount,
      0
    );

    return (
      <View style={styles.statsCard}>
        <Text style={styles.statsTitle}>我的创作统计</Text>
        <View style={styles.statsContent}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{doodles.length}</Text>
            <Text style={styles.statLabel}>作品数</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalLikes}</Text>
            <Text style={styles.statLabel}>获赞数</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{totalCollects}</Text>
            <Text style={styles.statLabel}>被收藏</Text>
          </View>
        </View>
      </View>
    );
  };

  // 渲染涂鸦卡片
  const renderDoodleItem = ({ item }: { item: Doodle }) => {
    return (
      <View style={styles.doodleCard}>
        <Image
          source={{ uri: item.imageUrl }}
          style={styles.doodleImage}
          resizeMode="cover"
        />
        <View style={styles.doodleInfo}>
          <View style={styles.colorTags}>
            {item.colors.slice(0, 3).map((color, index) => (
              <View
                key={index}
                style={[styles.colorTag, { backgroundColor: color }]}
              />
            ))}
          </View>
          <View style={styles.stats}>
            <View style={styles.statRow}>
              <Text style={styles.statIcon}>❤️</Text>
              <Text style={styles.statText}>{item.likeCount}</Text>
            </View>
            <View style={styles.statRow}>
              <Text style={styles.statIcon}>⭐</Text>
              <Text style={styles.statText}>{item.collectCount}</Text>
            </View>
          </View>
          {item.isAnonymous && (
            <View style={styles.anonymousBadge}>
              <Text style={styles.anonymousText}>匿名</Text>
            </View>
          )}
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDelete(item)}
          >
            <Text style={styles.deleteButtonText}>删除</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // 渲染空状态
  const renderEmpty = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🎨</Text>
        <Text style={styles.emptyText}>还没有作品</Text>
        <Text style={styles.emptySubtext}>去创作页面画一幅吧！</Text>
      </View>
    );
  };

  // 渲染底部加载指示器
  const renderFooter = () => {
    if (!loading) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#666" />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={doodles}
        renderItem={renderDoodleItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={COLUMN_COUNT}
        ListHeaderComponent={doodles?.length ? renderHeader : null}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.5}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={doodles?.length ? styles.columnWrapper : undefined}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  listContent: {
    padding: ITEM_MARGIN,
  },
  columnWrapper: {
    justifyContent: 'space-between',
  },
  statsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  statsContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  doodleCard: {
    width: ITEM_WIDTH,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: ITEM_MARGIN,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  doodleImage: {
    width: '100%',
    height: ITEM_WIDTH * 1.2,
  },
  doodleInfo: {
    padding: 8,
  },
  colorTags: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  colorTag: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 4,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 8,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statIcon: {
    fontSize: 16,
    marginRight: 4,
  },
  statText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  anonymousBadge: {
    backgroundColor: '#FF9800',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  anonymousText: {
    fontSize: 10,
    color: '#fff',
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#F44336',
    paddingVertical: 6,
    borderRadius: 4,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    fontWeight: '500',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

export default MyWorksScreen;
