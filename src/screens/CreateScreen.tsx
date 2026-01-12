/**
 * 创作页 - 开始绘画
 * 功能：全屏画布、多种颜色可选、匿名发布选项、提交到后端
 */

// 声明全局对象（用于Web环境）
declare const window: any;
declare const document: any;
declare const Image: any;
declare const Blob: any;
declare const URL: any;

import React, { useState, useRef } from 'react';
import { Platform } from 'react-native';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { doodleApi } from '../services/api';

const { width, height } = Dimensions.get('window');

// 预设颜色选项
const COLOR_OPTIONS = [
  { color: '#FF0000', name: '红色' },
  { color: '#FF6B6B', name: '粉红' },
  { color: '#FFA500', name: '橙色' },
  { color: '#FFFF00', name: '黄色' },
  { color: '#00FF00', name: '绿色' },
  { color: '#00FFFF', name: '青色' },
  { color: '#0000FF', name: '蓝色' },
  { color: '#800080', name: '紫色' },
  { color: '#FFC0CB', name: '粉色' },
  { color: '#000000', name: '黑色' },
  { color: '#FFFFFF', name: '白色' },
  { color: '#808080', name: '灰色' },
];

// 模拟当前用户ID
const CURRENT_USER_ID = 1;

interface PathData {
  path: string;
  color: string;
  strokeWidth: number;
}

const CreateScreen: React.FC = () => {
  const [selectedColor, setSelectedColor] = useState('#FF0000');
  const [strokeWidth, setStrokeWidth] = useState(5);
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [paths, setPaths] = useState<PathData[]>([]);
  const [currentPath, setCurrentPath] = useState<string>('');
  const [usedColors, setUsedColors] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDrawing, setIsDrawing] = useState(false);
  const svgRef = useRef<any>(null);

  // 开始绘制
  const handleTouchStart = (event: any) => {
    const { locationX, locationY } = event.nativeEvent;
    const newPath = `M ${locationX} ${locationY}`;
    setCurrentPath(newPath);
    setIsDrawing(true);
    
    // 记录使用的颜色
    setUsedColors(prev => new Set(prev).add(selectedColor));
    
    console.log('开始绘制:', { x: locationX, y: locationY });
  };

  // 绘制中
  const handleTouchMove = (event: any) => {
    if (!isDrawing) return;
    const { locationX, locationY } = event.nativeEvent;
    setCurrentPath(prev => `${prev} L ${locationX} ${locationY}`);
  };

  // 结束绘制
  const handleTouchEnd = () => {
    if (currentPath && isDrawing) {
      setPaths(prev => [
        ...prev,
        {
          path: currentPath,
          color: selectedColor,
          strokeWidth,
        },
      ]);
      console.log('完成绘制，路径数量:', paths.length + 1);
      setCurrentPath('');
      setIsDrawing(false);
    }
  };

  // 清空画布
  const handleClear = () => {
    // Web环境使用window.confirm
    if (Platform.OS === 'web') {
      const confirmed = window.confirm('确定要清空画布吗？');
      if (confirmed) {
        setPaths([]);
        setCurrentPath('');
        setUsedColors(new Set());
      }
    } else {
      // 移动端使用Alert.alert
      Alert.alert('确认', '确定要清空画布吗？', [
        { text: '取消', style: 'cancel' },
        {
          text: '确定',
          onPress: () => {
            setPaths([]);
            setCurrentPath('');
            setUsedColors(new Set());
          },
        },
      ]);
    }
  };

  // 将SVG转换为图片
  const convertSvgToImage = async (): Promise<any> => {
    return new Promise((resolve) => {
      try {
        // 创建SVG字符串
        const svgWidth = width;
        const svgHeight = height - 300;
        
        let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${svgWidth}" height="${svgHeight}">`;
        svgContent += `<rect width="100%" height="100%" fill="white"/>`;
        
        // 添加所有路径
        paths.forEach((pathData) => {
          svgContent += `<path d="${pathData.path}" stroke="${pathData.color}" stroke-width="${pathData.strokeWidth}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
        });
        
        svgContent += '</svg>';
        
        // 创建Blob
        const blob = new (Blob as any)([svgContent], { type: 'image/svg+xml' });
        const url = (URL as any).createObjectURL(blob);
        
        // 创建Image对象
        const img = new (Image as any)();
        img.onload = () => {
          // 创建Canvas
          const canvas = (document as any).createElement('canvas');
          canvas.width = svgWidth;
          canvas.height = svgHeight;
          const ctx = canvas.getContext('2d');
          
          if (ctx) {
            // 绘制白色背景
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, svgWidth, svgHeight);
            
            // 绘制SVG图像
            ctx.drawImage(img, 0, 0);
            
            // 转换为Base64
            const dataUrl = canvas.toDataURL('image/png');
            
            // 清理URL
            (URL as any).revokeObjectURL(url);
            
            resolve({
              uri: dataUrl,
              type: 'image/png',
              fileName: 'doodle.png',
            });
          } else {
            resolve({
              uri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
              type: 'image/png',
              fileName: 'doodle.png',
            });
          }
        };
        
        img.onerror = () => {
          (URL as any).revokeObjectURL(url);
          resolve({
            uri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
            type: 'image/png',
            fileName: 'doodle.png',
          });
        };
        
        img.src = url;
      } catch (error) {
        console.error('转换SVG为图片失败:', error);
        resolve({
          uri: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
          type: 'image/png',
          fileName: 'doodle.png',
        });
      }
    });
  };

  // 撤销上一步
  const handleUndo = () => {
    if (paths.length > 0) {
      const newPaths = [...paths];
      newPaths.pop();
      setPaths(newPaths);
      
      // 重新计算使用的颜色
      const colors = new Set<string>();
      newPaths.forEach(p => colors.add(p.color));
      setUsedColors(colors);
    }
  };

  // 提交涂鸦
  const handleSubmit = async () => {
    if (paths.length === 0) {
      if (Platform.OS === 'web') {
        window.alert('请先绘制一些内容');
      } else {
        Alert.alert('提示', '请先绘制一些内容');
      }
      return;
    }

    // Web环境使用window.confirm，移动端使用Alert.alert
    let confirmed = false;
    if (Platform.OS === 'web') {
      confirmed = window.confirm('确定要提交这幅作品吗？');
    } else {
      confirmed = await new Promise<boolean>((resolve) => {
        Alert.alert('提交涂鸦', '确定要提交这幅作品吗？', [
          { text: '取消', style: 'cancel', onPress: () => resolve(false) },
          { text: '确定', onPress: () => resolve(true) },
        ]);
      });
    }

    if (!confirmed) return;

    try {
      setIsSubmitting(true);

      // 将SVG画布转换为图片
      const imageFile = await convertSvgToImage();
      const colorsArray = Array.from(usedColors);

      const response = await doodleApi.createDoodle(
        CURRENT_USER_ID,
        imageFile,
        colorsArray,
        isAnonymous
      );

      if (response.code === 200) {
        if (Platform.OS === 'web') {
          window.alert('涂鸦已提交！');
        } else {
          Alert.alert('成功', '涂鸦已提交！');
        }
        
        // 清空画布
        setPaths([]);
        setCurrentPath('');
        setUsedColors(new Set());
        setIsAnonymous(false);
      } else {
        if (Platform.OS === 'web') {
          window.alert(response.message || '提交失败，请重试');
        } else {
          Alert.alert('失败', response.message || '提交失败，请重试');
        }
      }
    } catch (error) {
      console.error('提交涂鸦失败:', error);
      if (Platform.OS === 'web') {
        window.alert('提交失败，请检查网络连接');
      } else {
        Alert.alert('错误', '提交失败，请检查网络连接');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* 画布区域 */}
      <View
        style={styles.canvasContainer}
        onStartShouldSetResponder={() => true}
        onMoveShouldSetResponder={() => true}
        onResponderGrant={handleTouchStart}
        onResponderMove={handleTouchMove}
        onResponderRelease={handleTouchEnd}
      >
        <Svg
          ref={svgRef}
          width={width}
          height={height - 300}
          style={styles.canvas}
        >
          {/* 渲染已完成的路径 */}
          {paths.map((pathData, index) => (
            <Path
              key={index}
              d={pathData.path}
              stroke={pathData.color}
              strokeWidth={pathData.strokeWidth}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
          
          {/* 渲染当前正在绘制的路径 */}
          {currentPath && (
            <Path
              d={currentPath}
              stroke={selectedColor}
              strokeWidth={strokeWidth}
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </Svg>
      </View>

      {/* 工具栏 */}
      <View style={styles.toolbar}>
        {/* 颜色选择器 */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.colorPicker}
        >
          {COLOR_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option.color}
              style={[
                styles.colorButton,
                {
                  backgroundColor: option.color,
                  borderWidth: selectedColor === option.color ? 3 : 1,
                  borderColor:
                    selectedColor === option.color ? '#333' : '#ccc',
                },
              ]}
              onPress={() => setSelectedColor(option.color)}
            />
          ))}
        </ScrollView>

        {/* 笔刷大小 */}
        <View style={styles.toolRow}>
          <Text style={styles.toolLabel}>笔刷大小：</Text>
          <View style={styles.sizeButtons}>
            {[3, 5, 8, 12].map((size) => (
              <TouchableOpacity
                key={size}
                style={[
                  styles.sizeButton,
                  strokeWidth === size && styles.sizeButtonActive,
                ]}
                onPress={() => setStrokeWidth(size)}
              >
                <Text
                  style={[
                    styles.sizeButtonText,
                    strokeWidth === size && styles.sizeButtonTextActive,
                  ]}
                >
                  {size}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* 匿名发布开关 */}
        <View style={styles.toolRow}>
          <Text style={styles.toolLabel}>匿名发布</Text>
          <Switch
            value={isAnonymous}
            onValueChange={setIsAnonymous}
            trackColor={{ false: '#ccc', true: '#4CAF50' }}
          />
        </View>

        {/* 操作按钮 */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={[styles.actionButton, styles.undoButton]}
            onPress={handleUndo}
            disabled={paths.length === 0}
          >
            <Text style={styles.actionButtonText}>撤销</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.clearButton]}
            onPress={handleClear}
            disabled={paths.length === 0}
          >
            <Text style={styles.actionButtonText}>清空</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.submitButton]}
            onPress={handleSubmit}
            disabled={isSubmitting || paths.length === 0}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.submitButtonText}>提交</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* 使用的颜色提示 */}
        {usedColors.size > 0 && (
          <View style={styles.usedColorsContainer}>
            <Text style={styles.usedColorsLabel}>使用的颜色：</Text>
            <View style={styles.usedColors}>
              {Array.from(usedColors).map((color, index) => (
                <View
                  key={index}
                  style={[styles.usedColorDot, { backgroundColor: color }]}
                />
              ))}
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  canvasContainer: {
    flex: 1,
    backgroundColor: '#fff',
  },
  canvas: {
    flex: 1,
    backgroundColor: '#fff',
  },
  toolbar: {
    backgroundColor: '#fff',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  colorPicker: {
    marginBottom: 12,
  },
  colorButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 8,
  },
  toolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  toolLabel: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  sizeButtons: {
    flexDirection: 'row',
  },
  sizeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#ccc',
    marginLeft: 8,
  },
  sizeButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  sizeButtonText: {
    fontSize: 14,
    color: '#666',
  },
  sizeButtonTextActive: {
    color: '#fff',
    fontWeight: 'bold',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  undoButton: {
    backgroundColor: '#FF9800',
  },
  clearButton: {
    backgroundColor: '#F44336',
  },
  submitButton: {
    backgroundColor: '#4CAF50',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  usedColorsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  usedColorsLabel: {
    fontSize: 12,
    color: '#666',
    marginRight: 8,
  },
  usedColors: {
    flexDirection: 'row',
  },
  usedColorDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 4,
    borderWidth: 1,
    borderColor: '#ccc',
  },
});

export default CreateScreen;
