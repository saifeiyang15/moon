/**
 * 历史心情页
 * 功能：按时间轴展示历史心情记录、每日颜色统计、情绪描述
 */

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { statisticsApi } from '../services/api';
import { HistoryMoodRecord } from '../types';

const HistoryMoodScreen: React.FC = () => {
  const [records, setRecords] = useState<HistoryMoodRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // 加载历史心情记录
  const loadHistoryMoods = useCallback(async () => {
    try {
      setLoading(true);
      const response = await statisticsApi.getHistoryMoods();

      if (response.code === 200 && response.data) {
        setRecords(response.data);
      }
    } catch (error) {
      console.error('加载历史心情失败:', error);
      Alert.alert('错误', '加载失败，请稍后重试');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // 初始加载
  useEffect(() => {
    loadHistoryMoods();
  }, []);

  // 下拉刷新
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadHistoryMoods();
  }, [loadHistoryMoods]);

  // 获取颜色名称
  const getColorName = (color: string): string => {
    const colorNames: Record<string, string> = {
      '#FF0000': '红色',
      '#FF6B6B': '粉红',
      '#FFA500': '橙色',
      '#FFFF00': '黄色',
      '#00FF00': '绿色',
      '#00FFFF': '青色',
      '#0000FF': '蓝色',
      '#800080': '紫色',
      '#FFC0CB': '粉色',
      '#000000': '黑色',
      '#FFFFFF': '白色',
      '#808080': '灰色',
    };
    return colorNames[color] || color;
  };

  // 获取颜色情绪描述
  const getColorEmotion = (color: string): string => {
    const emotions: Record<string, string> = {
      '#FF0000': '热情、活力',
      '#FF6B6B': '温暖、浪漫',
      '#FFA500': '快乐、阳光',
      '#FFFF00': '明亮、希望',
      '#00FF00': '平静、自然',
      '#00FFFF': '清新、自由',
      '#0000FF': '沉稳、理性',
      '#800080': '神秘、优雅',
      '#FFC0CB': '温柔、甜美',
      '#000000': '深沉、严肃',
      '#FFFFFF': '纯净、简约',
      '#808080': '中性、平和',
    };
    return emotions[color] || '独特的情绪';
  };

  // 格式化日期显示
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return '今天';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return '昨天';
    } else {
      return date.toLocaleDateString('zh-CN', {
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      });
    }
  };

  // 渲染历史记录卡片
  const renderHistoryCard = (record: HistoryMoodRecord, index: number) => {
    return (
      <View key={record.statisticsDate} style={styles.historyCard}>
        {/* 时间轴节点 */}
        <View style={styles.timelineContainer}>
          <View style={styles.timelineDot} />
          {index < records.length - 1 && <View style={styles.timelineLine} />}
        </View>

        {/* 卡片内容 */}
        <View style={styles.cardContent}>
          {/* 日期标题 */}
          <View style={styles.cardHeader}>
            <Text style={styles.cardDate}>{formatDate(record.statisticsDate)}</Text>
            <Text style={styles.cardFullDate}>{record.statisticsDate}</Text>
          </View>

          {/* 情绪描述 */}
          <View style={styles.emotionSection}>
            <Text style={styles.emotionIcon}>💭</Text>
            <Text style={styles.emotionText}>{record.emotionText}</Text>
          </View>

          {/* 统计信息 */}
          <View style={styles.statsSection}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>{record.totalCount}</Text>
              <Text style={styles.statLabel}>涂鸦数</Text>
            </View>
            <View style={styles.statItem}>
              <View
                style={[
                  styles.colorIndicator,
                  { backgroundColor: record.mostUsedColor },
                ]}
              />
              <Text style={styles.statLabel}>最多使用</Text>
            </View>
          </View>

          {/* 最受欢迎颜色 */}
          <View style={styles.popularSection}>
            <Text style={styles.popularTitle}>🏆 当日最受欢迎</Text>
            <View
              style={[
                styles.popularColor,
                { backgroundColor: record.mostUsedColor },
              ]}
            />
            <Text style={styles.popularName}>
              {getColorName(record.mostUsedColor)}
            </Text>
            <Text style={styles.popularCount}>
              被使用了 {record.mostUsedColorCount} 次
            </Text>
            <Text style={styles.popularEmotion}>
              代表着：{getColorEmotion(record.mostUsedColor)}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // 渲染空状态
  const renderEmpty = () => {
    if (loading) return null;
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>📅</Text>
        <Text style={styles.emptyText}>还没有历史记录</Text>
        <Text style={styles.emptySubtext}>开始创作，记录你的心情吧！</Text>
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
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {records.length > 0 ? (
          <View style={styles.timeline}>
            {records.map((record, index) => renderHistoryCard(record, index))}
          </View>
        ) : (
          renderEmpty()
        )}
        {renderFooter()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  timeline: {
    paddingLeft: 20,
  },
  historyCard: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  timelineContainer: {
    width: 20,
    alignItems: 'center',
    marginRight: 12,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#2196F3',
    borderWidth: 3,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  timelineLine: {
    flex: 1,
    width: 2,
    backgroundColor: '#e0e0e0',
    marginTop: 4,
  },
  cardContent: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  cardDate: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cardFullDate: {
    fontSize: 12,
    color: '#999',
  },
  emotionSection: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  emotionIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  emotionText: {
    flex: 1,
    fontSize: 14,
    color: '#555',
    lineHeight: 20,
  },
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
    paddingVertical: 12,
    backgroundColor: '#fafafa',
    borderRadius: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  colorIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginTop: 4,
  },
  colorsSection: {
    marginBottom: 12,
  },
  colorsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  colorsList: {
    backgroundColor: '#fafafa',
    borderRadius: 8,
    padding: 8,
  },
  colorItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  colorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 8,
  },
  colorInfo: {
    flex: 1,
  },
  colorName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  colorEmotion: {
    fontSize: 12,
    color: '#999',
  },
  colorStats: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  colorCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginRight: 4,
  },
  colorPercentage: {
    fontSize: 12,
    color: '#999',
  },
  popularSection: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff8e1',
    borderRadius: 8,
    marginTop: 8,
  },
  popularTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  popularColor: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  popularName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  popularCount: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  popularEmotion: {
    fontSize: 12,
    color: '#999',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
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

export default HistoryMoodScreen;
