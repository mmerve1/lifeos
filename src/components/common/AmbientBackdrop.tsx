import React, { useEffect, useRef } from 'react';
import { View, Animated, Easing, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface AmbientBackdropProps {
  accentColor?: string;
}

export const AmbientBackdrop: React.FC<AmbientBackdropProps> = ({ accentColor }) => {
  const { isDark } = useTheme();
  const driftA = useRef(new Animated.Value(0)).current;
  const driftB = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const useNativeDriver = Platform.OS !== 'web';
    const loopA = Animated.loop(
      Animated.sequence([
        Animated.timing(driftA, {
          toValue: 1,
          duration: 6500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver,
        }),
        Animated.timing(driftA, {
          toValue: 0,
          duration: 6500,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver,
        }),
      ])
    );

    const loopB = Animated.loop(
      Animated.sequence([
        Animated.timing(driftB, {
          toValue: 1,
          duration: 8200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver,
        }),
        Animated.timing(driftB, {
          toValue: 0,
          duration: 8200,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver,
        }),
      ])
    );

    loopA.start();
    loopB.start();
    return () => {
      loopA.stop();
      loopB.stop();
    };
  }, [driftA, driftB]);

  const translateXA = driftA.interpolate({ inputRange: [0, 1], outputRange: [0, 24] });
  const translateYA = driftA.interpolate({ inputRange: [0, 1], outputRange: [0, -16] });
  const scaleA = driftA.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });

  const translateXB = driftB.interpolate({ inputRange: [0, 1], outputRange: [0, -22] });
  const translateYB = driftB.interpolate({ inputRange: [0, 1], outputRange: [0, 18] });

  const primaryOrbColor = accentColor
    ? accentColor
    : isDark
    ? '#8FA2FF'
    : '#818CF8';
  const secondaryOrbColor = isDark ? '#C9A6FF' : '#C084FC';

  return (
    <View pointerEvents="none" style={styles.container}>
      <Animated.View
        style={[
          styles.orbTopLeft,
          {
            backgroundColor: primaryOrbColor,
            opacity: isDark ? 0.14 : 0.10,
            transform: [
              { translateX: translateXA },
              { translateY: translateYA },
              { scale: scaleA },
            ],
          },
          Platform.OS === 'web' ? ({ filter: 'blur(90px)' } as any) : null,
        ]}
      />
      <Animated.View
        style={[
          styles.orbBottomRight,
          {
            backgroundColor: secondaryOrbColor,
            opacity: isDark ? 0.12 : 0.09,
            transform: [{ translateX: translateXB }, { translateY: translateYB }],
          },
          Platform.OS === 'web' ? ({ filter: 'blur(100px)' } as any) : null,
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    overflow: 'hidden',
    zIndex: 0,
  },
  orbTopLeft: {
    position: 'absolute',
    top: -110,
    left: -80,
    width: 340,
    height: 340,
    borderRadius: 170,
  },
  orbBottomRight: {
    position: 'absolute',
    bottom: -120,
    right: -70,
    width: 380,
    height: 380,
    borderRadius: 190,
  },
});
