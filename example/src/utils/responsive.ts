import { Dimensions, PixelRatio, Platform } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Standard design baseline sizes (e.g., iPhone 14/15 dimensions)
const BASELINE_WIDTH = 390;
const BASELINE_HEIGHT = 844;

const scaleWidth = SCREEN_WIDTH / BASELINE_WIDTH;
const scaleHeight = SCREEN_HEIGHT / BASELINE_HEIGHT;

export const metrics = {
  width: SCREEN_WIDTH,
  height: SCREEN_HEIGHT,
  isSmallDevice: SCREEN_WIDTH < 375,
  isTablet: SCREEN_WIDTH >= 768,
  
  /**
   * Scale size based on screen width
   */
  scale: (size: number) => {
    const newSize = size * scaleWidth;
    if (Platform.OS === 'ios') {
      return Math.round(PixelRatio.roundToNearestPixel(newSize));
    }
    return Math.round(PixelRatio.roundToNearestPixel(newSize)) - 1;
  },
  
  /**
   * Scale size based on screen height
   */
  verticalScale: (size: number) => {
    const newSize = size * scaleHeight;
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  },
  
  /**
   * Scale font size keeping pixel density in mind
   */
  font: (size: number) => {
    const newSize = size * scaleWidth;
    return Math.round(PixelRatio.roundToNearestPixel(newSize));
  },
};
