/**
 * 首页 - 情绪墙
 * 功能：瀑布流展示他人涂鸦 + 今日整体情绪统计图表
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
import { doodleApi, statisticsApi } from '../services/api';
import { Doodle, TodayStatistics } from '../types';

const { width } = Dimensions.get('window');
const COLUMN_COUNT = 2;
const ITEM_MARGIN = 10;
const ITEM_WIDTH = (width - ITEM_MARGIN * (COLUMN_COUNT + 1)) / COLUMN_COUNT;

// 模拟当前用户ID（实际应用中应从用户登录状态获取）
const CURRENT_USER_ID = 1;

const HomeScreen: React.FC = () => {
  const [doodles, setDoodles] = useState<Doodle[]>([]);
  const [statistics, setStatistics] = useState<TodayStatistics | null>(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // 加载涂鸦列表
  const loadDoodles = useCallback(async (pageNum: number, isRefresh: boolean = false) => {
    if (loading || (!hasMore && !isRefresh)) return;
    try {
      setLoading(true);
      const response = await doodleApi.getDoodleList(pageNum, 20, CURRENT_USER_ID);
      
        if (response.code === 200 && response.data) {
          const newDoodles = response.data.records;
          
          if (isRefresh) {
            setDoodles(newDoodles);
          } else {
            setDoodles(prev => [...prev, ...newDoodles]);
          }
          
          setHasMore(pageNum < response.data.pages);
          setPage(pageNum);
        }
    } catch (error) {
      console.error('加载涂鸦列表失败:', error);
      Alert.alert('错误', '加载涂鸦列表失败，请稍后重试');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [loading, hasMore]);

  // 加载今日情绪统计
  const loadStatistics = useCallback(async () => {
    try {
      const response = await statisticsApi.getTodayStatistics();
      if (response.code === 200 && response.data) {
        setStatistics(response.data);
      }
    } catch (error) {
      console.error('加载统计数据失败:', error);
    }
  }, []);

  // 初始加载
  useEffect(() => {
    loadDoodles(1, true);
    loadStatistics();
  }, []);

  // 下拉刷新
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setHasMore(true);
    // loadDoodles(1, true);
    loadStatistics();
  }, [loadDoodles, loadStatistics]);

  // 加载更多
  const onLoadMore = useCallback(() => {
    if (!loading && hasMore) {
    //   loadDoodles(page + 1);
    }
  }, [loading, hasMore, page, loadDoodles]);

  // 点赞/取消点赞
  const handleLike = useCallback(async (doodle: Doodle) => {
    try {
      if (doodle.isLiked) {
        await doodleApi.unlikeDoodle(doodle.id, CURRENT_USER_ID);
      } else {
        await doodleApi.likeDoodle(doodle.id, CURRENT_USER_ID);
      }
      
      // 更新本地状态
      setDoodles(prev =>
        prev.map(item =>
          item.id === doodle.id
            ? {
                ...item,
                isLiked: !item.isLiked,
                likeCount: item.isLiked ? item.likeCount - 1 : item.likeCount + 1,
              }
            : item
        )
      );
    } catch (error) {
      console.error('点赞操作失败:', error);
      Alert.alert('提示', '操作失败，请稍后重试');
    }
  }, []);

  // 收藏/取消收藏
  const handleCollect = useCallback(async (doodle: Doodle) => {
    try {
      if (doodle.isCollected) {
        await doodleApi.uncollectDoodle(doodle.id, CURRENT_USER_ID);
      } else {
        await doodleApi.collectDoodle(doodle.id, CURRENT_USER_ID);
      }
      
      // 更新本地状态
      setDoodles(prev =>
        prev.map(item =>
          item.id === doodle.id
            ? {
                ...item,
                isCollected: !item.isCollected,
                collectCount: item.isCollected
                  ? item.collectCount - 1
                  : item.collectCount + 1,
              }
            : item
        )
      );
    } catch (error) {
      console.error('收藏操作失败:', error);
      Alert.alert('提示', '操作失败，请稍后重试');
    }
  }, []);

  // 渲染统计卡片
  const renderStatistics = () => {
    if (!statistics) return null;

    return (
      <View style={styles.statisticsCard}>
        <Text style={styles.statisticsTitle}>今日整体情绪</Text>
        <View style={styles.statisticsContent}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{statistics.totalCount}</Text>
            <Text style={styles.statLabel}>今日涂鸦</Text>
          </View>
          <View style={styles.statItem}>
            <View
              style={[
                styles.colorIndicator,
                { backgroundColor: statistics.mostUsedColor },
              ]}
            />
            <Text style={styles.statLabel}>最多使用</Text>
          </View>
        </View>
        <Text style={styles.emotionText}>{statistics.emotionText}</Text>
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
          <View style={styles.actions}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleLike(item)}
            >
              <Text style={styles.actionIcon}>{item.isLiked ? '❤️' : '🤍'}</Text>
              <Text style={styles.actionText}>{item.likeCount}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => handleCollect(item)}
            >
              <Text style={styles.actionIcon}>{item.isCollected ? '⭐' : '☆'}</Text>
              <Text style={styles.actionText}>{item.collectCount}</Text>
            </TouchableOpacity>
          </View>
        </View>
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
        ListHeaderComponent={renderStatistics}
        ListFooterComponent={renderFooter}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        onEndReached={onLoadMore}
        onEndReachedThreshold={0.5}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.columnWrapper}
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
  statisticsCard: {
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
  statisticsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  statisticsContent: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  colorIndicator: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginBottom: 4,
  },
  emotionText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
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
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionIcon: {
    fontSize: 18,
    marginRight: 4,
  },
  actionText: {
    fontSize: 14,
    color: '#666',
  },
  footer: {
    paddingVertical: 20,
    alignItems: 'center',
  },
});

export default HomeScreen;
