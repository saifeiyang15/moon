/**
 * 情绪涂鸦墙应用主入口
 * 配置底部导航栏，整合所有功能页面
 */

import React from 'react';
import { StatusBar, useColorScheme, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// 导入页面组件
import HomeScreen from './src/screens/HomeScreen';
import CreateScreen from './src/screens/CreateScreen';
import MyWorksScreen from './src/screens/MyWorksScreen';
import ReportScreen from './src/screens/ReportScreen';
import HistoryMoodScreen from './src/screens/HistoryMoodScreen';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';

// 导入认证上下文
import { AuthProvider, useAuth } from './src/context/AuthContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

// 主应用内容（受认证保护）
function MainApp() {
  const { logout } = useAuth();

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#2196F3',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          backgroundColor: '#fff',
          borderTopWidth: 1,
          borderTopColor: '#e0e0e0',
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerStyle: {
          backgroundColor: '#fff',
          elevation: 0,
          shadowOpacity: 0,
          borderBottomWidth: 1,
          borderBottomColor: '#e0e0e0',
        },
        headerTitleStyle: {
          fontSize: 18,
          fontWeight: 'bold',
          color: '#333',
        },
        headerRight: () => (
          <TouchableOpacity onPress={logout} style={styles.headerButton}>
            <Text style={styles.headerButtonText}>退出</Text>
          </TouchableOpacity>
        ),
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: '情绪墙',
          tabBarLabel: '首页',
          tabBarIcon: ({ color, size }) => (
            <TabIcon icon="🏠" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Create"
        component={CreateScreen}
        options={{
          title: '开始绘画',
          tabBarLabel: '创作',
          tabBarIcon: ({ color, size }) => (
            <TabIcon icon="🎨" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="MyWorks"
        component={MyWorksScreen}
        options={{
          title: '我的作品',
          tabBarLabel: '作品',
          tabBarIcon: ({ color, size }) => (
            <TabIcon icon="📁" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Report"
        component={ReportScreen}
        options={{
          title: '心情报告',
          tabBarLabel: '报告',
          tabBarIcon: ({ color, size }) => (
            <TabIcon icon="📊" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="HistoryMood"
        component={HistoryMoodScreen}
        options={{
          title: '历史心情',
          tabBarLabel: '历史',
          tabBarIcon: ({ color, size }) => (
            <TabIcon icon="📅" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

// 认证流程
function AuthFlow() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>加载中...</Text>
      </View>
    );
  }
  console.log(isAuthenticated,'isAuthenticated132')
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Screen name="MainApp" component={MainApp} />
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <SafeAreaProvider>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <AuthProvider>
        <NavigationContainer>
          <AuthFlow />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

// 简单的图标组件（使用emoji）
const TabIcon: React.FC<{ icon: string; color: string; size: number }> = ({
  icon,
  color,
  size,
}) => {
  return (
    <Text
      style={{
        fontSize: size,
        opacity: color === '#2196F3' ? 1 : 0.6,
      }}
    >
      {icon}
    </Text>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  headerButton: {
    marginRight: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  headerButtonText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
  },
});

export default App;
