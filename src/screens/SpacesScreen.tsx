import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
  Platform,
} from 'react-native';
import {
  ArrowRight,
  Check,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Layers,
  Plus,
} from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';
import { useI18n } from '../i18n';
import { Typography } from '../theme/typography';
import { Spacing, Radius } from '../theme/spacing';
import { useResponsive } from '../hooks/useResponsive';
import { WebSidebar } from '../components/web/WebSidebar';
import { BottomNavigation } from '../components/dashboard/BottomNavigation';
import { FadeRiseView } from '../components/common/FadeRiseView';
import { AmbientBackdrop } from '../components/common/AmbientBackdrop';
import { SpaceIcon } from '../components/common/SpaceIcon';
import {
  LIFE_SPACES_CATALOG,
  LifeSpaceDefinition,
} from '../data/lifeSpacesCatalog';
import { useLifeProfileStore } from '../store/useLifeProfileStore';
import { useTaskStore } from '../store/useTaskStore';
import { useHabitStore } from '../store/useHabitStore';
import { ModuleCategory, NavTabType } from '../types';

interface SpacesScreenProps {
  userName?: string;
  onNavigateToHome: () => void;
  onNavigateToTasks: () => void;
  onNavigateToCalendar: () => void;
  onNavigateToHabits: () => void;
  onNavigateToMentor: () => void;
  onNavigateToProfile: () => void;
  onOpenSpaceDetail: (category: string) => void;
  onLogout: () => void;
}

export const SpacesScreen: React.FC<SpacesScreenProps> = ({
  userName = 'Merve',
  onNavigateToHome,
  onNavigateToTasks,
  onNavigateToCalendar,
  onNavigateToHabits,
  onNavigateToMentor,
  onNavigateToProfile,
  onOpenSpaceDetail,
  onLogout,
}) => {
  const { colors, isDark } = useTheme();
  const { language } = useI18n();
  const { isWideScreen } = useResponsive();
  const isTr = language === 'tr';

  const { profile, loadProfile, updateSpaces } = useLifeProfileStore();
  const { tasks, loadTasks } = useTaskStore();
  const { goals, habits, loadAll: loadHabits } = useHabitStore();

  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const [savingKey, setSavingKey] = useState<string | null>(null);

  useEffect(() => {
    loadProfile();
    loadTasks();
    loadHabits();
  }, [loadProfile, loadTasks, loadHabits]);

  const activeSet = useMemo(
    () => new Set<string>(profile?.focusAreas || []),
    [profile?.focusAreas]
  );

  const enabledToolsMap = useMemo(
    () => profile?.enabledTools || {},
    [profile?.enabledTools]
  );

  const activeSpaces = useMemo(
    () => LIFE_SPACES_CATALOG.filter((s) => activeSet.has(s.key)),
    [activeSet]
  );

  const passiveSpaces = useMemo(
    () => LIFE_SPACES_CATALOG.filter((s) => !activeSet.has(s.key)),
    [activeSet]
  );

  const getSpaceCounts = (key: string) => {
    const activeTasks = tasks.filter(
      (t) => t.category === key && t.status !== 'completed'
    ).length;
    const spaceGoals = goals.filter((g) => g.category === key).length;
    const spaceHabits = habits.filter((h) => h.category === key).length;
    return { activeTasks, spaceGoals, spaceHabits };
  };

  const getEnabledToolsForSpace = (space: LifeSpaceDefinition): string[] => {
    if (enabledToolsMap[space.key]) return enabledToolsMap[space.key];
    return space.tools.filter((t) => t.defaultEnabled).map((t) => t.key);
  };

  const handleToggleSpace = async (space: LifeSpaceDefinition) => {
    const isCurrentlyActive = activeSet.has(space.key);
    const currentAreas = (profile?.focusAreas || []) as ModuleCategory[];
    const nextAreas: ModuleCategory[] = isCurrentlyActive
      ? currentAreas.filter((a) => a !== space.key)
      : [...currentAreas, space.key];

    const nextTools: Record<string, string[]> = { ...enabledToolsMap };
    if (!isCurrentlyActive && !nextTools[space.key]) {
      nextTools[space.key] = space.tools
        .filter((t) => t.defaultEnabled)
        .map((t) => t.key);
    }

    setSavingKey(space.key);
    try {
      await updateSpaces({
        focusAreas: nextAreas,
        enabledTools: nextTools,
      });
      if (!isCurrentlyActive) {
        setExpandedKey(space.key);
      }
    } finally {
      setSavingKey(null);
    }
  };

  const handleToggleTool = async (space: LifeSpaceDefinition, toolKey: string) => {
    const currentTools = getEnabledToolsForSpace(space);
    const nextSpaceTools = currentTools.includes(toolKey)
      ? currentTools.filter((k) => k !== toolKey)
      : [...currentTools, toolKey];

    const nextToolsMap: Record<string, string[]> = {
      ...enabledToolsMap,
      [space.key]: nextSpaceTools,
    };

    const currentAreas = (profile?.focusAreas || []) as ModuleCategory[];
    const nextAreas = activeSet.has(space.key)
      ? currentAreas
      : ([...currentAreas, space.key] as ModuleCategory[]);

    setSavingKey(`${space.key}:${toolKey}`);
    try {
      await updateSpaces({
        focusAreas: nextAreas,
        enabledTools: nextToolsMap,
      });
    } finally {
      setSavingKey(null);
    }
  };

  const handleNavTab = (tab: NavTabType) => {
    if (tab === 'home') onNavigateToHome();
    else if (tab === 'tasks') onNavigateToTasks();
    else if (tab === 'calendar') onNavigateToCalendar();
    else if (tab === 'habits') onNavigateToHabits();
    else if (tab === 'ai') onNavigateToMentor();
    else if (tab === 'profile') onNavigateToProfile();
  };

  const renderSpaceCard = (space: LifeSpaceDefinition, isActive: boolean) => {
    const isExpanded = expandedKey === space.key;
    const counts = getSpaceCounts(space.key);
    const enabledTools = getEnabledToolsForSpace(space);

    return (
      <View
        key={space.key}
        style={[
          styles.spaceCard,
          {
            backgroundColor: colors.surface,
            borderColor: isActive ? space.color + '66' : colors.border,
          },
        ]}
      >
        <View style={styles.cardTopRow}>
          <View
            style={[
              styles.emojiCircle,
              {
                backgroundColor: space.color + (isDark ? '24' : '22'),
                borderColor: space.color + '55',
              },
            ]}
          >
            <SpaceIcon category={space.key} size={22} color={space.color} />
          </View>

          <View style={styles.cardHeaderText}>
            <View style={styles.titleBadgeRow}>
              <Text style={[Typography.h3, { color: colors.textPrimary, fontSize: 17 }]}>
                {isTr ? space.trName : space.enName}
              </Text>
              <View
                style={[
                  styles.statusPill,
                  {
                    backgroundColor: isActive
                      ? 'rgba(123, 227, 161, 0.16)'
                      : colors.surfaceElevated,
                  },
                ]}
              >
                <Text
                  style={[
                    Typography.captionBold,
                    {
                      color: isActive ? '#7BE3A1' : colors.textSecondary,
                      fontSize: 11,
                    },
                  ]}
                >
                  {isActive
                    ? isTr
                      ? 'Aktif'
                      : 'Active'
                    : isTr
                    ? 'Pasif'
                    : 'Inactive'}
                </Text>
              </View>
            </View>
            <Text style={[Typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
              {isTr ? space.trTagline : space.enTagline}
            </Text>
          </View>
        </View>

        {isActive && (
          <View style={styles.countsRow}>
            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
              {counts.activeTasks} {isTr ? 'aktif görev' : 'active tasks'} · {counts.spaceGoals}{' '}
              {isTr ? 'hedef' : 'goals'} · {counts.spaceHabits}{' '}
              {isTr ? 'alışkanlık' : 'habits'}
            </Text>
          </View>
        )}

        {/* Expandable "Bu alanla neler yapabilirsin?" + Model B Progressive Tools */}
        {isExpanded && (
          <View
            style={[
              styles.expandedBox,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
          >
            <Text style={[Typography.captionBold, { color: colors.textPrimary, fontSize: 13 }]}>
              {isTr ? 'Bu alanla neler yapabilirsin?' : 'What can you do in this space?'}
            </Text>
            <View style={{ gap: 6, marginTop: 8 }}>
              {(isTr ? space.trCapabilities : space.enCapabilities).map((cap, idx) => (
                <View key={idx} style={styles.bulletRow}>
                  <Check size={13} color={space.color} />
                  <Text style={[Typography.caption, { color: colors.textSecondary, flex: 1 }]}>
                    {cap}
                  </Text>
                </View>
              ))}
            </View>

            {/* Model B Progressive Tool Toggles */}
            <Text
              style={[
                Typography.captionBold,
                { color: colors.textPrimary, fontSize: 13, marginTop: 14, marginBottom: 6 },
              ]}
            >
              {isTr
                ? 'Kademeli Araçlar (İhtiyacın oldukça aç)'
                : 'Progressive Tools (Enable as needed)'}
            </Text>
            <View style={{ gap: 8 }}>
              {space.tools.map((tool) => {
                const toolOn = enabledTools.includes(tool.key);
                return (
                  <View
                    key={tool.key}
                    style={[
                      styles.toolRow,
                      { backgroundColor: colors.surface, borderColor: colors.border },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[Typography.bodyBold, { color: colors.textPrimary, fontSize: 13 }]}
                      >
                        {isTr ? tool.trLabel : tool.enLabel}
                      </Text>
                      <Text style={[Typography.caption, { color: colors.textSecondary, fontSize: 11 }]}>
                        {isTr ? tool.trDesc : tool.enDesc}
                      </Text>
                    </View>
                    <Switch
                      value={toolOn}
                      onValueChange={() => handleToggleTool(space, tool.key)}
                      disabled={savingKey === `${space.key}:${tool.key}`}
                      trackColor={{ false: colors.border, true: space.color }}
                      thumbColor="#FFFFFF"
                    />
                  </View>
                );
              })}
            </View>

            <Text style={[Typography.caption, { color: colors.textSecondary, marginTop: 10, fontSize: 11 }]}>
              {isTr
                ? 'Bu alan etkinleştirildiğinde ilgili ekranlar açılır; istediğin zaman kapatabilirsin.'
                : 'Enabling this space unlocks its dedicated view; you can disable it anytime.'}
            </Text>
          </View>
        )}

        {/* Footer Actions */}
        <View style={styles.cardFooter}>
          <Pressable
            onPress={() => setExpandedKey(isExpanded ? null : space.key)}
            style={[
              styles.secondaryActionBtn,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
          >
            <Text style={[Typography.captionBold, { color: colors.textPrimary, fontSize: 12 }]}>
              {isExpanded
                ? isTr
                  ? 'Detayları gizle'
                  : 'Hide details'
                : isTr
                ? 'Neler yapabilirim?'
                : 'What does it include?'}
            </Text>
            {isExpanded ? (
              <ChevronUp size={14} color={colors.textSecondary} />
            ) : (
              <ChevronDown size={14} color={colors.textSecondary} />
            )}
          </Pressable>

          <View style={styles.rightActions}>
            {isActive ? (
              <>
                <Pressable
                  onPress={() => handleToggleSpace(space)}
                  disabled={savingKey === space.key}
                  style={[
                    styles.ghostBtn,
                    { borderColor: colors.border },
                  ]}
                >
                  <Text style={[Typography.captionBold, { color: colors.textSecondary, fontSize: 12 }]}>
                    {isTr ? 'Pasifleştir' : 'Disable'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => onOpenSpaceDetail(space.key)}
                  style={[styles.primaryActionBtn, { backgroundColor: space.color }]}
                >
                  <Text style={[Typography.captionBold, { color: '#0E1029', fontSize: 12 }]}>
                    {isTr ? 'Alanı yönet' : 'Open space'}
                  </Text>
                  <ArrowRight size={14} color="#0E1029" />
                </Pressable>
              </>
            ) : (
              <Pressable
                onPress={() => handleToggleSpace(space)}
                disabled={savingKey === space.key}
                style={[styles.primaryActionBtn, { backgroundColor: colors.primary }]}
              >
                <Plus size={14} color={colors.primaryText} />
                <Text style={[Typography.captionBold, { color: colors.primaryText, fontSize: 12 }]}>
                  {isTr ? 'Alanı etkinleştir' : 'Enable space'}
                </Text>
              </Pressable>
            )}
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.root, isWideScreen && styles.rootWide, { backgroundColor: colors.background }]}>
      {isWideScreen && (
        <WebSidebar
          activeTab="spaces"
          onTabChange={handleNavTab}
          onLogout={onLogout}
          userName={userName}
        />
      )}

      <View style={styles.mainArea}>
        <AmbientBackdrop />
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            isWideScreen && styles.scrollContentWide,
            !isWideScreen && { paddingTop: Platform.OS === 'ios' ? 54 : Spacing.lg, paddingBottom: 100 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <FadeRiseView delay={0} style={styles.headerRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.eyebrowRow}>
                <Layers size={14} color={colors.primary} />
                <Text style={[Typography.captionBold, { color: colors.primary, letterSpacing: 0.5 }]}>
                  {activeSpaces.length} {isTr ? 'AKTİF ALAN' : 'ACTIVE SPACES'}
                </Text>
              </View>
              <Text style={[Typography.h1, { color: colors.textPrimary, fontSize: 28, marginTop: 2 }]}>
                {isTr ? 'Alanlarım' : 'My Life Spaces'}
              </Text>
              <Text style={[Typography.body, { color: colors.textSecondary, marginTop: 4 }]}>
                {isTr
                  ? 'LifeOS’ta yönetmek istediğin yaşam alanlarını seç, her alanın araçlarını ihtiyacına göre açıp kapat.'
                  : 'Choose which life areas to manage in LifeOS and toggle progressive tools as you need them.'}
              </Text>
            </View>

            <Pressable
              onPress={onNavigateToMentor}
              style={[
                styles.mentorPill,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Sparkles size={15} color={colors.primary} />
              <Text style={[Typography.captionBold, { color: colors.textPrimary, fontSize: 12 }]}>
                {isTr ? 'AI Mentor’a danış' : 'Ask AI Mentor'}
              </Text>
            </Pressable>
          </FadeRiseView>

          {/* Active Spaces Section */}
          <FadeRiseView delay={80} style={{ gap: 12 }}>
            <Text style={[Typography.h3, { color: colors.textPrimary, fontSize: 16 }]}>
              {isTr ? 'Aktif Yaşam Alanların' : 'Active Spaces'} ({activeSpaces.length})
            </Text>

            {activeSpaces.length === 0 ? (
              <View
                style={[
                  styles.emptyBox,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[Typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
                  {isTr
                    ? 'Henüz etkin bir yaşam alanın yok. Aşağıdan yönetmek istediğin alanları etkinleştirebilirsin.'
                    : 'No active spaces yet. Enable any space below to tailor your LifeOS.'}
                </Text>
              </View>
            ) : (
              <View style={styles.cardsGrid}>
                {activeSpaces.map((space) => renderSpaceCard(space, true))}
              </View>
            )}
          </FadeRiseView>

          {/* Passive Spaces Section */}
          {passiveSpaces.length > 0 && (
            <FadeRiseView delay={160} style={{ gap: 12 }}>
              <Text style={[Typography.h3, { color: colors.textPrimary, fontSize: 16 }]}>
                {isTr ? 'Keşfedebileceğin Diğer Alanlar' : 'Available Spaces'} ({passiveSpaces.length})
              </Text>
              <View style={styles.cardsGrid}>
                {passiveSpaces.map((space) => renderSpaceCard(space, false))}
              </View>
            </FadeRiseView>
          )}

          <View style={{ height: Spacing.xxxl }} />
        </ScrollView>

        {!isWideScreen && (
          <BottomNavigation activeTab="spaces" onTabChange={handleNavTab} />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  rootWide: {
    flexDirection: 'row',
  },
  mainArea: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.lg,
    gap: Spacing.xl,
  },
  scrollContentWide: {
    paddingHorizontal: 32,
    paddingTop: 28,
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
  },
  headerRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 14,
  },
  eyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  mentorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  cardsGrid: {
    gap: 14,
  },
  spaceCard: {
    padding: 18,
    borderRadius: 22,
    borderWidth: 1,
    gap: 12,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  emojiCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardHeaderText: {
    flex: 1,
  },
  titleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusPill: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  countsRow: {
    paddingLeft: 62,
  },
  expandedBox: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
  },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 10,
  },
  cardFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingTop: 4,
  },
  secondaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  ghostBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  primaryActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: Radius.pill,
  },
  emptyBox: {
    padding: 24,
    borderRadius: 18,
    borderWidth: 1,
  },
});
