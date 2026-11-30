import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SpaceDetailScreen } from '../../../screens/SpaceDetailScreen';
import { useAuthStore, useTaskStore, useLifeProfileStore } from '../../../store';

export default function SpaceDetailRoute() {
  const router = useRouter();
  const { category } = useLocalSearchParams<{ category: string }>();
  const { user, logout } = useAuthStore();
  const clearTasks = useTaskStore((s) => s.clearTasks);
  const clearProfile = useLifeProfileStore((s) => s.clearProfile);

  return (
    <SpaceDetailScreen
      category={typeof category === 'string' ? category : 'career'}
      userName={user?.name || 'Merve'}
      onBack={() => router.replace('/(app)/spaces')}
      onNavigateToHome={() => router.replace('/(app)')}
      onNavigateToSpaces={() => router.replace('/(app)/spaces')}
      onNavigateToTasks={() => router.replace('/(app)/tasks')}
      onNavigateToCalendar={() => router.replace('/(app)/calendar')}
      onNavigateToHabits={() => router.replace('/(app)/habits')}
      onNavigateToMentor={() => router.replace('/(app)/mentor')}
      onNavigateToProfile={() => router.replace('/(app)/profile')}
      onLogout={async () => {
        clearTasks();
        clearProfile();
        await logout();
        router.replace('/(auth)/login');
      }}
    />
  );
}
