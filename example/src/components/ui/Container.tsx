import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';
import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type ContainerProps = {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
  contentContainerStyle?: ViewStyle;
  disableSafeArea?: boolean;
  disableKeyboardAvoiding?: boolean;
  bg?: 'background' | 'backgroundElement' | 'card';
  headerComponent?: React.ReactNode;
  footerComponent?: React.ReactNode;
};

export function Container({
  children,
  scrollable = false,
  style,
  contentContainerStyle,
  disableSafeArea = false,
  disableKeyboardAvoiding = false,
  bg = 'background',
  headerComponent,
  footerComponent,
}: ContainerProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const scheme = useColorScheme();

  const backgroundColor = theme[bg];

  const safeAreaInsets = disableSafeArea
    ? { top: 0, bottom: 0, left: 0, right: 0 }
    : {
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
      };

  const containerStyle = [
    styles.container,
    { backgroundColor },
    style,
  ];

  const contentStyles = [
    styles.content,
    safeAreaInsets,
    contentContainerStyle,
  ];

  const renderContent = () => {
    if (scrollable) {
      return (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={contentStyles}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      );
    }
    return <View style={contentStyles}>{children}</View>;
  };

  return (
    <View style={containerStyle}>
      <StatusBar
        barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor="transparent"
        translucent
      />
      {headerComponent}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
        enabled={!disableKeyboardAvoiding}
      >
        <View style={styles.webMaxWidthWrapper}>
          {renderContent()}
        </View>
      </KeyboardAvoidingView>
      {footerComponent}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: Spacing.three,
  },
  webMaxWidthWrapper: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
  },
});
