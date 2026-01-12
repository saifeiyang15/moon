/**
 * 类型定义文件
 * 定义应用中使用的所有数据类型
 */

// 涂鸦数据类型
export interface Doodle {
  id: number;
  userId: number;
  nickname?: string;
  imageUrl: string;
  colors: string[] | string[][];
  isAnonymous: boolean;
  likeCount: number;
  collectCount: number;
  isLiked?: boolean;
  isCollected?: boolean;
  createTime: string;
}

// 涂鸦列表响应类型
export interface DoodleListResponse {
  records: Doodle[];
  total: number;
  size: number;
  current: number;
  pages: number;
}

// 今日情绪统计类型
export interface TodayStatistics {
  totalCount: number;
  colorStats: Record<string, number>;
  mostUsedColor: string;
  mostUsedColorCount: number;
  emotionText: string;
  statisticsDate: string;
}

// 心情报告类型
export interface MoodReport {
  date: string;
  colorDistribution: Array<{
    color: string;
    count: number;
    percentage: number;
  }>;
  totalDoodles: number;
  emotionSummary: string;
}

// API响应通用类型
export interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
  timestamp: number;
}

// 颜色选项类型
export interface ColorOption {
  color: string;
  name: string;
}

// 用户信息类型（简化版）
export interface User {
  id: number;
  username?: string;
  nickname?: string;
  email?: string;
}

// 登录请求类型
export interface LoginRequest {
  username: string;
  password: string;
}

// 注册请求类型
export interface RegisterRequest {
  username: string;
  password: string;
  email?: string;
  nickname?: string;
}

// 登录/注册响应类型
export interface AuthResponse {
  token?: string;
  user: User;
}

// 绘画数据类型
export interface DrawingData {
  imageData: string;
  colors: string[];
  isAnonymous: boolean;
}

// 历史心情记录类型
export interface HistoryMoodRecord {
  statisticsDate: string;
  totalCount: number;
  mostUsedColor: string;
  mostUsedColorCount: number;
  emotionText: string;
}

// 历史心情列表响应类型
export interface HistoryMoodListResponse extends Array<HistoryMoodRecord> {}
