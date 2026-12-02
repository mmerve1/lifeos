import React, { useRef, useState } from 'react';
import { View, Text, StyleSheet, Pressable, Animated, Platform } from 'react-native';
import { ChevronRight } from 'lucide-react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Typography } from '../../theme/typography';
import { Spacing, Radius } from '../../theme/spacing';
import { ModuleItemType } from '../../types';
import { SpaceIcon } from '../common/SpaceIcon';

interface ModuleCardProps {
  module: ModuleItemType;
  onPress: (id: string) => void;
}

export const ModuleCard: React.FC<ModuleCardProps> = ({ module, onPress }) => {
  const { colors, isDark } = useTheme();
  const moduleColor = colors.modules[module.category] || colors.primary;
  const [hovered, setHovered] = useState(false);

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const liftAnim = useRef(new Animated.Value(0)).current;
  const useNativeDriver = Platform.OS !== 'web';

  const handleHoverIn = () => {
    setHovered(true);
    Animated.timing(liftAnim, {
      toValue: -3,
      duration: 160,
      useNativeDriver,
    }).start();
  };

  const handleHoverOut = () => {
    setHovered(false);
    Animated.timing(liftAnim, {
      toValue: 0,
      duration: 180,
      useNativeDriver,
    }).start();
  };

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver,
      speed: 40,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver,
      speed: 32,
      bounciness: 6,
    }).start();
  };

  return (
    <Animated.View
      style={{
        transform: [{ translateY: liftAnim }, { scale: scaleAnim }],
      }}
    >
      <Pressable
        onPress={() => onPress(module.id)}
        onHoverIn={handleHoverIn}
        onHoverOut={handleHoverOut}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        accessibilityRole="button"
        accessibilityLabel={`Open ${module.name} module`}
        style={[
          styles.card,
          {
            backgroundColor: hovered
              ? colors.surfaceElevated
              : colors.surface,
            borderColor: hovered ? `${moduleColor}77` : colors.border,
          },
          Platform.OS === 'web' && hovered
            ? ({
                boxShadow: isDark
                  ? `0 10px 26px -8px ${moduleColor}38, inset 0 1px 0 rgba(255,255,255,0.10)`
                  : `0 10px 24px -8px ${moduleColor}30`,
              } as any)
            : null,
        ]}
      >
        <View style={styles.leftCol}>
          <View
            style={[
              styles.iconWrapper,
              {
                backgroundColor: `${moduleColor}${hovered ? '26' : '18'}`,
                borderColor: `${moduleColor}${hovered ? '66' : '38'}`,
              },
            ]}
          >
            <SpaceIcon category={module.category} size={20} color={moduleColor} />
          </View>

          <View style={styles.textContainer}>
            <View style={styles.titleRow}>
              <Text style={[Typography.cardTitle, styles.titleText, { color: colors.textPrimary }]}>
                {module.name}
              </Text>
              {module.badge && (
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: `${moduleColor}1F`, borderColor: `${moduleColor}44` },
                  ]}
                >
                  <Text style={[Typography.captionBold, styles.badgeText, { color: moduleColor }]}>
                    {module.badge}
                  </Text>
                </View>
              )}
            </View>
            <Text style={[Typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
              {module.description}
            </Text>
          </View>
        </View>

        <View style={{ transform: [{ translateX: hovered ? 3 : 0 }] }}>
          <ChevronRight
            size={18}
            color={hovered ? moduleColor : colors.textSecondary}
            strokeWidth={2.2}
          />
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 18,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftCol: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: Spacing.sm,
  },
  iconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs + 2,
    marginBottom: 2,
  },
  titleText: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '600',
  },
  badge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 10,
  },
});
