/**
 * API服务层
 * 封装所有与后端的HTTP请求
 */

// 声明全局函数（用于Web环境）
declare const atob: (data: string) => string;
declare const File: any;

import axios, { AxiosInstance } from 'axios';
import {
  ApiResponse,
  DoodleListResponse,
  TodayStatistics,
  HistoryMoodListResponse,
  Doodle,
  HistoryMoodRecord,
  LoginRequest,
  RegisterRequest,
  AuthResponse,
} from '../types';

// API基础配置
const BASE_URL = 'http://localhost:8080';

// 处理图片URL，将相对路径转换为完整URL
const normalizeImageUrl = (imageUrl: string): string => {
  if (!imageUrl) return '';
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    return imageUrl;
  }
  return `${BASE_URL}${imageUrl}`;
};

// 处理颜色数据，兼容两种格式
const normalizeColors = (colors: string[] | string[][]): string[] => {
  if (!colors || colors.length === 0) return [];
  
  // 检查是否是嵌套数组格式（如 ["[\"#FF0000\"]"]）
  if (colors.length > 0 && typeof colors[0] === 'string' && colors[0].startsWith('[')) {
    try {
      // 解析JSON字符串
      const parsed = JSON.parse(colors[0]);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.error('解析颜色数据失败:', e);
      return [];
    }
  }
  
  // 检查是否是字符串数组的数组（如 [["#FF0000"]]）
  if (Array.isArray(colors[0])) {
    return colors[0] as string[];
  }
  
  // 直接是字符串数组
  return colors as string[];
};

// 创建axios实例
const apiClient: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // 启用Cookie，自动处理Set-Cookie和Cookie
});

// 请求拦截器
apiClient.interceptors.request.use(
  (config) => {
    console.log('API Request:', config.method?.toUpperCase(), config.url);
    return config;
  },
  (error) => {
    console.error('Request Error:', error);
    return Promise.reject(error);
  }
);

// 响应拦截器
apiClient.interceptors.response.use(
  (response) => {
    console.log('API Response:', response.status, response.config.url);
    return response;
  },
  (error) => {
    console.error('Response Error:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

/**
 * 涂鸦管理API
 */
export const doodleApi = {
  /**
   * 创建涂鸦（上传图片）
   */
  createDoodle: async (
    userId: number,
    imageFile: any,
    colors: string[],
    isAnonymous: boolean
  ): Promise<ApiResponse<number>> => {
    const formData = new FormData();
    formData.append('userId', userId.toString());
    formData.append('colors', JSON.stringify(colors));
    formData.append('isAnonymous', isAnonymous.toString());
    
    // 处理图片文件
    if (imageFile && imageFile.uri) {
      // 检查是否是Base64数据
      if (imageFile.uri.startsWith('data:image')) {
        // Web环境：将Base64转换为Blob
        const base64Data = imageFile.uri.split(',')[1];
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray as any], { type: imageFile.type || 'image/png' } as any);
        
        // 创建File对象
        const file = new (File as any)([blob], imageFile.fileName || 'doodle.png', {
          type: imageFile.type || 'image/png',
        });
        
        formData.append('imageFile', file);
      } else {
        // 移动端：使用原始格式
        formData.append('imageFile', {
          uri: imageFile.uri,
          type: imageFile.type || 'image/png',
          name: imageFile.fileName || 'doodle.png',
        } as any);
      }
    }

    const response = await apiClient.post<ApiResponse<number>>(
      '/api/doodle/create',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  /**
   * 获取涂鸦列表
   */
  getDoodleList: async (
    page: number = 1,
    size: number = 20,
    currentUserId?: number
  ): Promise<ApiResponse<DoodleListResponse>> => {
    const params: any = { current: page, size };
    if (currentUserId) {
      params.currentUserId = currentUserId;
    }
    const response = await apiClient.get<ApiResponse<DoodleListResponse>>(
      '/api/doodle/list',
      { params }
    );
    
    // 处理返回的数据，规范化图片URL和颜色数据
    if (response.data.code === 200 && response.data.data) {
      response.data.data.records = response.data.data.records.map((doodle: Doodle) => ({
        ...doodle,
        imageUrl: normalizeImageUrl(doodle.imageUrl),
        colors: normalizeColors(doodle.colors),
      }));
    }
    
    return response.data;
  },

  /**
   * 获取我的涂鸦
   */
  getMyDoodles: async (
    userId: number,
    page: number = 1,
    size: number = 20
  ): Promise<ApiResponse<DoodleListResponse>> => {
    const response = await apiClient.get<ApiResponse<DoodleListResponse>>(
      '/api/doodle/my',
      {
        params: { userId, current: page, size },
      }
    );
    
    // 处理返回的数据，规范化图片URL和颜色数据
    if (response.data.code === 200 && response.data.data) {
      response.data.data.records = response.data.data.records.map((doodle: Doodle) => ({
        ...doodle,
        imageUrl: normalizeImageUrl(doodle.imageUrl),
        colors: normalizeColors(doodle.colors),
      }));
    }
    
    return response.data;
  },

  /**
   * 删除涂鸦
   */
  deleteDoodle: async (
    doodleId: number,
    userId: number
  ): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>(
      `/api/doodle/${doodleId}`,
      {
        params: { userId },
      }
    );
    return response.data;
  },

  /**
   * 点赞涂鸦
   */
  likeDoodle: async (
    doodleId: number,
    userId: number
  ): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(
      `/api/doodle/like/${doodleId}`,
      null,
      {
        params: { userId },
      }
    );
    return response.data;
  },

  /**
   * 取消点赞
   */
  unlikeDoodle: async (
    doodleId: number,
    userId: number
  ): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>(
      `/api/doodle/like/${doodleId}`,
      {
        params: { userId },
      }
    );
    return response.data;
  },

  /**
   * 收藏涂鸦
   */
  collectDoodle: async (
    doodleId: number,
    userId: number
  ): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(
      `/api/doodle/collect/${doodleId}`,
      null,
      {
        params: { userId },
      }
    );
    return response.data;
  },

  /**
   * 取消收藏
   */
  uncollectDoodle: async (
    doodleId: number,
    userId: number
  ): Promise<ApiResponse<void>> => {
    const response = await apiClient.delete<ApiResponse<void>>(
      `/api/doodle/collect/${doodleId}`,
      {
        params: { userId },
      }
    );
    return response.data;
  },
};

/**
 * 用户认证API
 */
export const authApi = {
  /**
   * 用户注册
   */
  register: async (data: RegisterRequest): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      '/api/v1/users/register',
      data
    );
    return response.data;
  },

  /**
   * 用户登录
   */
  login: async (data: LoginRequest): Promise<ApiResponse<AuthResponse>> => {
    const response = await apiClient.post<ApiResponse<AuthResponse>>(
      '/api/v1/users/login',
      data,
      {
        withCredentials: true, // 启用Cookie
      }
    );
    return response.data;
  },

  /**
   * 用户登出
   */
  logout: async (): Promise<ApiResponse<void>> => {
    const response = await apiClient.post<ApiResponse<void>>(
      '/api/v1/users/logout',
      null,
      {
        withCredentials: true, // 启用Cookie
      }
    );
    return response.data;
  },
};

/**
 * 统计API
 */
export const statisticsApi = {
  /**
   * 获取今日情绪统计
   */
  getTodayStatistics: async (): Promise<ApiResponse<TodayStatistics>> => {
    const response = await apiClient.get<ApiResponse<TodayStatistics>>(
      '/api/statistics/today'
    );
    return response.data;
  },

  /**
   * 获取心情报告
   */
  getMoodReport: async (): Promise<ApiResponse<TodayStatistics>> => {
    const response = await apiClient.get<ApiResponse<TodayStatistics>>(
      '/api/statistics/report'
    );
    return response.data;
  },

  /**
   * 获取历史心情记录
   */
  getHistoryMoods: async (): Promise<ApiResponse<HistoryMoodListResponse>> => {
    const response = await apiClient.get<ApiResponse<HistoryMoodListResponse>>(
      '/api/statistics/history'
    );
    
    // 处理返回的数据，规范化 mostUsedColor 字段
    if (response.data.code === 200 && response.data.data) {
      response.data.data = response.data.data.map((record: HistoryMoodRecord) => {
        // 如果 mostUsedColor 是 JSON 字符串格式，解析它
        if (typeof record.mostUsedColor === 'string' && record.mostUsedColor.startsWith('[')) {
          try {
            const parsed = JSON.parse(record.mostUsedColor);
            // 取第一个颜色作为主要颜色
            return {
              ...record,
              mostUsedColor: Array.isArray(parsed) && parsed.length > 0 ? parsed[0] : record.mostUsedColor,
            };
          } catch (e) {
            console.error('解析 mostUsedColor 失败:', e);
            return record;
          }
        }
        return record;
      });
    }
    
    return response.data;
  },
};

export default apiClient;
