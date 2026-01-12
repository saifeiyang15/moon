/**
 * 心情报告页
 * 功能：饼图显示今日颜色统计、情绪文案
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import { statisticsApi } from '../services/api';
import { TodayStatistics } from '../types';

const ReportScreen: React.FC = () => {
  const [statistics, setStatistics] = useState<TodayStatistics | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);

  // 加载统计数据
  const loadStatistics = async () => {
    try {
      setLoading(true);
      const response = await statisticsApi.getMoodReport();
      if (response.code === 200 && response.data) {
        setStatistics(response.data);
      }
    } catch (error) {
      console.error('加载心情报告失败:', error);
      Alert.alert('错误', '加载失败，请稍后重试');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // 初始加载
  useEffect(() => {
    loadStatistics();
  }, []);

  // 下拉刷新
  const onRefresh = () => {
    setRefreshing(true);
    loadStatistics();
  };

  // 准备饼图数据
  const getPieData = () => {
    if (!statistics || !statistics.colorStats) return [];

    const total = statistics.totalCount || 1;
    let currentAngle = 0;
    
    return Object.entries(statistics.colorStats).map(([color, count]) => {
      const percentage = (count / total) * 100;
      const angle = (count / total) * 360;
      const startAngle = currentAngle;
      currentAngle += angle;
      
      return {
        color,
        count,
        percentage: percentage.toFixed(1),
        startAngle,
        endAngle: currentAngle,
      };
    });
  };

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

  if (loading && !statistics) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }

  const pieData = getPieData();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      {/* 标题卡片 */}
      <View style={styles.headerCard}>
        <Text style={styles.headerTitle}>今日心情报告</Text>
        <Text style={styles.headerDate}>
          {statistics?.statisticsDate || new Date().toLocaleDateString()}
        </Text>
      </View>

      {/* 情绪文案 */}
      {statistics && (
        <View style={styles.emotionCard}>
          <Text style={styles.emotionIcon}>💭</Text>
          <Text style={styles.emotionText}>{statistics.emotionText}</Text>
        </View>
      )}

      {/* 颜色分布图 */}
      {pieData.length > 0 && (
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>颜色分布</Text>
          <View style={styles.chartContainer}>
            {pieData.map((item) => (
              <View key={item.color} style={styles.chartItem}>
                <View
                  style={[
                    styles.chartColorDot,
                    { backgroundColor: item.color },
                  ]}
                />
                <View style={styles.chartInfo}>
                  <Text style={styles.chartColorName}>
                    {getColorName(item.color)}
                  </Text>
                  <View style={styles.chartBar}>
                    <View
                      style={[
                        styles.chartBarFill,
                        {
                          width: `${parseFloat(item.percentage)}%`,
                          backgroundColor: item.color,
                        },
                      ]}
                    />
                  </View>
                </View>
                <View style={styles.chartStats}>
                  <Text style={styles.chartCount}>{item.count}</Text>
                  <Text style={styles.chartPercentage}>{item.percentage}%</Text>
                </View>
              </View>
            ))}
          </View>
          <View style={styles.totalCount}>
            <Text style={styles.totalCountNumber}>
              {statistics?.totalCount || 0}
            </Text>
            <Text style={styles.totalCountText}>今日涂鸦总数</Text>
          </View>
        </View>
      )}

      {/* 颜色详情列表 */}
      {statistics && statistics.colorStats && (
        <View style={styles.detailsCard}>
          <Text style={styles.detailsTitle}>颜色详情</Text>
          {Object.entries(statistics.colorStats)
            .sort(([, a], [, b]) => b - a)
            .map(([color, count]) => {
              const percentage = statistics.totalCount
                ? ((count / statistics.totalCount) * 100).toFixed(1)
                : '0';
              return (
                <View key={color} style={styles.detailItem}>
                  <View style={styles.detailLeft}>
                    <View
                      style={[styles.colorDot, { backgroundColor: color }]}
                    />
                    <View style={styles.detailInfo}>
                      <Text style={styles.detailColorName}>
                        {getColorName(color)}
                      </Text>
                      <Text style={styles.detailEmotion}>
                        {getColorEmotion(color)}
                      </Text>
                    </View>
                  </View>
                  <View style={styles.detailRight}>
                    <Text style={styles.detailCount}>{count}次</Text>
                    <Text style={styles.detailPercentage}>{percentage}%</Text>
                  </View>
                </View>
              );
            })}
        </View>
      )}

      {/* 最受欢迎颜色 */}
      {statistics && statistics.mostUsedColor && (
        <View style={styles.popularCard}>
          <Text style={styles.popularTitle}>🏆 今日最受欢迎</Text>
          <View
            style={[
              styles.popularColor,
              { backgroundColor: statistics.mostUsedColor },
            ]}
          />
          <Text style={styles.popularName}>
            {getColorName(statistics.mostUsedColor)}
          </Text>
          <Text style={styles.popularCount}>
            被使用了 {statistics.mostUsedColorCount} 次
          </Text>
          <Text style={styles.popularEmotion}>
            代表着：{getColorEmotion(statistics.mostUsedColor)}
          </Text>
        </View>
      )}

      {/* 温馨提示 */}
      <View style={styles.tipCard}>
        <Text style={styles.tipIcon}>💡</Text>
        <Text style={styles.tipText}>
          每种颜色都代表着不同的情绪，通过涂鸦表达你的心情，让我们一起记录生活的色彩！
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  headerCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  headerDate: {
    fontSize: 14,
    color: '#999',
  },
  emotionCard: {
    backgroundColor: '#FFF3E0',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
  },
  emotionIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emotionText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
    textAlign: 'center',
  },
  chartContainer: {
    marginTop: 8,
  },
  chartItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartColorDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  chartInfo: {
    flex: 1,
    marginRight: 12,
  },
  chartColorName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
    marginBottom: 4,
  },
  chartBar: {
    height: 8,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  chartBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  chartStats: {
    alignItems: 'flex-end',
    minWidth: 60,
  },
  chartCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  chartPercentage: {
    fontSize: 12,
    color: '#999',
  },
  totalCount: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    alignItems: 'center',
  },
  totalCountNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
  },
  totalCountText: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  detailsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  colorDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#e0e0e0',
  },
  detailInfo: {
    flex: 1,
  },
  detailColorName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  detailEmotion: {
    fontSize: 12,
    color: '#999',
  },
  detailRight: {
    alignItems: 'flex-end',
  },
  detailCount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 2,
  },
  detailPercentage: {
    fontSize: 12,
    color: '#999',
  },
  popularCard: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    padding: 24,
    marginBottom: 16,
    alignItems: 'center',
  },
  popularTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  popularColor: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
    borderWidth: 4,
    borderColor: '#fff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  popularName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  popularCount: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  popularEmotion: {
    fontSize: 14,
    color: '#999',
    fontStyle: 'italic',
  },
  tipCard: {
    backgroundColor: '#E8F5E9',
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  tipIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
});

export default ReportScreen;
