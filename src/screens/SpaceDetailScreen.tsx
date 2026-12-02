import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Switch,
  Platform,
} from 'react-native';
import {
  ArrowLeft,
  Plus,
  CheckCircle2,
  Circle,
  Target,
  Flame,
  Sparkles,
  Wrench,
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
import { getLifeSpaceByKey, LIFE_SPACES_CATALOG } from '../data/lifeSpacesCatalog';
import { useLifeProfileStore } from '../store/useLifeProfileStore';
import { useTaskStore } from '../store/useTaskStore';
import { useHabitStore } from '../store/useHabitStore';
import { ModuleCategory, NavTabType } from '../types';

interface SpaceDetailScreenProps {
  category: string;
  userName?: string;
  onBack: () => void;
  onNavigateToHome: () => void;
  onNavigateToSpaces: () => void;
  onNavigateToTasks: () => void;
  onNavigateToCalendar: () => void;
  onNavigateToHabits: () => void;
  onNavigateToMentor: () => void;
  onNavigateToProfile: () => void;
  onLogout: () => void;
}

export const SpaceDetailScreen: React.FC<SpaceDetailScreenProps> = ({
  category,
  userName = 'Merve',
  onBack,
  onNavigateToHome,
  onNavigateToSpaces,
  onNavigateToTasks,
  onNavigateToCalendar,
  onNavigateToHabits,
  onNavigateToMentor,
  onNavigateToProfile,
  onLogout,
}) => {
  const { colors, isDark } = useTheme();
  const { language } = useI18n();
  const { isWideScreen } = useResponsive();
  const isTr = language === 'tr';

  const space = getLifeSpaceByKey(category) || LIFE_SPACES_CATALOG[0];

  const { profile, loadProfile, updateSpaces } = useLifeProfileStore();
  const { tasks, loadTasks, createTask, toggleTask } = useTaskStore();
  const { habits, goals, loadAll: loadHabits, stepGoal } = useHabitStore();

  const [quickTaskTitle, setQuickTaskTitle] = useState('');
  const [addingTask, setAddingTask] = useState(false);

  useEffect(() => {
    loadProfile();
    loadTasks();
    loadHabits();
  }, [loadProfile, loadTasks, loadHabits]);

  const spaceTasks = useMemo(
    () => tasks.filter((t) => t.category === space.key),
    [tasks, space.key]
  );

  const spaceGoals = useMemo(
    () => goals.filter((g) => g.category === space.key),
    [goals, space.key]
  );

  const spaceHabits = useMemo(
    () => habits.filter((h) => h.category === space.key),
    [habits, space.key]
  );

  const enabledTools = useMemo(() => {
    const map = profile?.enabledTools || {};
    if (map[space.key]) return map[space.key];
    return space.tools.filter((t) => t.defaultEnabled).map((t) => t.key);
  }, [profile?.enabledTools, space]);

  const handleToggleTool = async (toolKey: string) => {
    const nextSpaceTools = enabledTools.includes(toolKey)
      ? enabledTools.filter((k) => k !== toolKey)
      : [...enabledTools, toolKey];

    const currentAreas = (profile?.focusAreas || []) as ModuleCategory[];
    const nextAreas = currentAreas.includes(space.key)
      ? currentAreas
      : ([...currentAreas, space.key] as ModuleCategory[]);

    await updateSpaces({
      focusAreas: nextAreas,
      enabledTools: {
        ...(profile?.enabledTools || {}),
        [space.key]: nextSpaceTools,
      },
    });
  };

  const handleQuickAddTask = async () => {
    const title = quickTaskTitle.trim();
    if (!title || addingTask) return;
    setAddingTask(true);
    try {
      await createTask({
        title,
        category: space.key,
        priority: 'medium',
        dueDate: new Date().toISOString().split('T')[0],
      });
      setQuickTaskTitle('');
    } finally {
      setAddingTask(false);
    }
  };

  const handleNavTab = (tab: NavTabType) => {
    if (tab === 'home') onNavigateToHome();
    else if (tab === 'spaces') onNavigateToSpaces();
    else if (tab === 'tasks') onNavigateToTasks();
    else if (tab === 'calendar') onNavigateToCalendar();
    else if (tab === 'habits') onNavigateToHabits();
    else if (tab === 'ai') onNavigateToMentor();
    else if (tab === 'profile') onNavigateToProfile();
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
        <AmbientBackdrop accentColor={space.color} />
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            isWideScreen && styles.scrollContentWide,
            !isWideScreen && { paddingTop: Platform.OS === 'ios' ? 54 : Spacing.lg, paddingBottom: 100 },
          ]}
          showsVerticalScrollIndicator={false}
        >
          {/* Back + Space Hero */}
          <FadeRiseView delay={0}>
            <Pressable onPress={onBack} style={styles.backRow}>
              <ArrowLeft size={16} color={colors.textSecondary} />
              <Text style={[Typography.captionBold, { color: colors.textSecondary }]}>
                {isTr ? 'Alanlarım’a dön' : 'Back to Spaces'}
              </Text>
            </Pressable>

            <View
              style={[
                styles.heroCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: space.color + '66',
                },
              ]}
            >
              <View
                style={[
                  styles.heroEmojiBox,
                  { backgroundColor: space.color + (isDark ? '24' : '22') },
                ]}
              >
                <SpaceIcon category={space.key} size={28} color={space.color} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[Typography.h1, { color: colors.textPrimary, fontSize: 26 }]}>
                  {isTr ? space.trName : space.enName}
                </Text>
                <Text style={[Typography.body, { color: colors.textSecondary, marginTop: 2 }]}>
                  {isTr ? space.trTagline : space.enTagline}
                </Text>
              </View>
              <Pressable
                onPress={onNavigateToMentor}
                style={[styles.mentorBtn, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
              >
                <Sparkles size={14} color={colors.primary} />
                <Text style={[Typography.captionBold, { color: colors.textPrimary, fontSize: 12 }]}>
                  {isTr ? 'AI Mentor’a sor' : 'Ask Mentor'}
                </Text>
              </Pressable>
            </View>
          </FadeRiseView>

          <View style={[styles.twoCol, isWideScreen && styles.twoColWide]}>
            {/* Left: Tasks & Quick Add for this Space */}
            <FadeRiseView delay={80} style={{ flex: 1.4, gap: 14 }}>
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[Typography.h3, { color: colors.textPrimary, marginBottom: 10 }]}>
                  {isTr ? `${space.trName} Görevleri` : `${space.enName} Tasks`} ({spaceTasks.length})
                </Text>

                {/* Quick inline add task in this space */}
                <View style={styles.quickAddRow}>
                  <TextInput
                    value={quickTaskTitle}
                    onChangeText={setQuickTaskTitle}
                    placeholder={
                      isTr
                        ? `${space.trName} alanına yeni görev ekle...`
                        : `Add a task to ${space.enName}...`
                    }
                    placeholderTextColor={colors.textSecondary}
                    style={[
                      styles.quickInput,
                      {
                        backgroundColor: colors.surfaceElevated,
                        borderColor: colors.border,
                        color: colors.textPrimary,
                      },
                    ]}
                    onSubmitEditing={handleQuickAddTask}
                  />
                  <Pressable
                    onPress={handleQuickAddTask}
                    disabled={!quickTaskTitle.trim() || addingTask}
                    style={[styles.quickAddBtn, { backgroundColor: space.color }]}
                  >
                    <Plus size={18} color="#0E1029" />
                  </Pressable>
                </View>

                {spaceTasks.length === 0 ? (
                  <Text
                    style={[
                      Typography.caption,
                      { color: colors.textSecondary, marginTop: 14, textAlign: 'center' },
                    ]}
                  >
                    {isTr
                      ? 'Bu alanda henüz görev yok. Yukarıdan hemen ekleyebilirsin.'
                      : 'No tasks in this space yet. Add one above.'}
                  </Text>
                ) : (
                  <View style={{ gap: 8, marginTop: 12 }}>
                    {spaceTasks.map((t) => {
                      const done = t.status === 'completed';
                      return (
                        <Pressable
                          key={t.id}
                          onPress={() => toggleTask(t.id)}
                          style={[
                            styles.taskRow,
                            { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
                          ]}
                        >
                          {done ? (
                            <CheckCircle2 size={18} color="#7BE3A1" />
                          ) : (
                            <Circle size={18} color={space.color} />
                          )}
                          <Text
                            style={[
                              Typography.body,
                              {
                                color: done ? colors.textSecondary : colors.textPrimary,
                                textDecorationLine: done ? 'line-through' : 'none',
                                flex: 1,
                              },
                            ]}
                          >
                            {t.title}
                          </Text>
                          {t.dueDate && (
                            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                              {t.dueDate}
                            </Text>
                          )}
                        </Pressable>
                      );
                    })}
                  </View>
                )}
              </View>

              {/* Goals & Habits in this Space */}
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.sectionTitleRow}>
                  <Target size={16} color={space.color} />
                  <Text style={[Typography.h3, { color: colors.textPrimary }]}>
                    {isTr ? 'Bu Alandaki Hedefler & Alışkanlıklar' : 'Goals & Habits in this Space'}
                  </Text>
                </View>

                {spaceGoals.length === 0 && spaceHabits.length === 0 ? (
                  <View style={{ marginTop: 10, gap: 10 }}>
                    <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                      {isTr
                        ? 'Henüz bu alana bağlı bir hedef veya alışkanlık eklenmemiş.'
                        : 'No goals or habits linked to this space yet.'}
                    </Text>
                    <Pressable
                      onPress={onNavigateToHabits}
                      style={[
                        styles.linkPill,
                        { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
                      ]}
                    >
                      <Flame size={14} color={space.color} />
                      <Text style={[Typography.captionBold, { color: colors.textPrimary, fontSize: 12 }]}>
                        {isTr ? 'Alışkanlıklar & Hedefler’e git' : 'Go to Habits & Goals'}
                      </Text>
                    </Pressable>
                  </View>
                ) : (
                  <View style={{ gap: 10, marginTop: 12 }}>
                    {spaceGoals.map((g) => {
                      const pct = Math.min(
                        100,
                        Math.round((g.currentCount / Math.max(1, g.targetCount)) * 100)
                      );
                      return (
                        <View
                          key={g.id}
                          style={[
                            styles.goalRow,
                            { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
                          ]}
                        >
                          <View style={{ flex: 1 }}>
                            <Text style={[Typography.bodyBold, { color: colors.textPrimary, fontSize: 14 }]}>
                              {g.title}
                            </Text>
                            <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                              {g.currentCount}/{g.targetCount} · %{pct}
                            </Text>
                          </View>
                          <Pressable
                            onPress={() => stepGoal(g.id, 1)}
                            style={[styles.stepBtn, { backgroundColor: space.color }]}
                          >
                            <Plus size={14} color="#0E1029" />
                          </Pressable>
                        </View>
                      );
                    })}
                    {spaceHabits.map((h) => (
                      <View
                        key={h.id}
                        style={[
                          styles.goalRow,
                          { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
                        ]}
                      >
                        <Flame size={16} color={space.color} />
                        <Text style={[Typography.body, { color: colors.textPrimary, flex: 1 }]}>
                          {h.title}
                        </Text>
                        <Text style={[Typography.caption, { color: colors.textSecondary }]}>
                          {h.completedDates.length} {isTr ? 'gün' : 'days'}
                        </Text>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </FadeRiseView>

            {/* Right: Model B Progressive Tools for this Space */}
            <FadeRiseView delay={140} style={{ flex: 1 }}>
              <View
                style={[
                  styles.card,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <View style={styles.sectionTitleRow}>
                  <Wrench size={16} color={space.color} />
                  <Text style={[Typography.h3, { color: colors.textPrimary }]}>
                    {isTr ? 'Kademeli Araçlar' : 'Progressive Tools'}
                  </Text>
                </View>
                <Text
                  style={[
                    Typography.caption,
                    { color: colors.textSecondary, marginTop: 4, marginBottom: 12 },
                  ]}
                >
                  {isTr
                    ? 'Yalnızca ihtiyaç duyduğun özellikleri açık tut; diğerleri seni yormasın.'
                    : 'Keep only the tools you need active to stay clutter-free.'}
                </Text>

                <View style={{ gap: 10 }}>
                  {space.tools.map((tool) => {
                    const isOn = enabledTools.includes(tool.key);
                    return (
                      <View
                        key={tool.key}
                        style={[
                          styles.toolCard,
                          { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
                        ]}
                      >
                        <View style={{ flex: 1 }}>
                          <Text style={[Typography.bodyBold, { color: colors.textPrimary, fontSize: 13 }]}>
                            {isTr ? tool.trLabel : tool.enLabel}
                          </Text>
                          <Text style={[Typography.caption, { color: colors.textSecondary, fontSize: 11 }]}>
                            {isTr ? tool.trDesc : tool.enDesc}
                          </Text>
                        </View>
                        <Switch
                          value={isOn}
                          onValueChange={() => handleToggleTool(tool.key)}
                          trackColor={{ false: colors.border, true: space.color }}
                          thumbColor="#FFFFFF"
                        />
                      </View>
                    );
                  })}
                </View>
              </View>
            </FadeRiseView>
          </View>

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
    gap: Spacing.lg,
  },
  scrollContentWide: {
    paddingHorizontal: 32,
    paddingTop: 28,
    maxWidth: 1120,
    width: '100%',
    alignSelf: 'center',
  },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  heroCard: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 16,
    padding: 20,
    borderRadius: 22,
    borderWidth: 1,
  },
  heroEmojiBox: {
    width: 58,
    height: 58,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mentorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  twoCol: {
    flexDirection: 'column',
    gap: Spacing.lg,
  },
  twoColWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  card: {
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  quickAddRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  quickInput: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
  },
  quickAddBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkPill: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  toolCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
});
