import React from 'react';
import { useRouter } from 'expo-router';
import { SpacesScreen } from '../../../screens/SpacesScreen';
import { useAuthStore, useTaskStore, useLifeProfileStore } from '../../../store';

export default function SpacesRoute() {
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const clearTasks = useTaskStore((s) => s.clearTasks);
  const clearProfile = useLifeProfileStore((s) => s.clearProfile);

  return (
    <SpacesScreen
      userName={user?.name || 'Merve'}
      onNavigateToHome={() => router.replace('/(app)')}
      onNavigateToTasks={() => router.replace('/(app)/tasks')}
      onNavigateToCalendar={() => router.replace('/(app)/calendar')}
      onNavigateToHabits={() => router.replace('/(app)/habits')}
      onNavigateToMentor={() => router.replace('/(app)/mentor')}
      onNavigateToProfile={() => router.replace('/(app)/profile')}
      onOpenSpaceDetail={(category) =>
        router.push({ pathname: '/(app)/spaces/[category]', params: { category } })
      }
      onLogout={async () => {
        clearTasks();
        clearProfile();
        await logout();
        router.replace('/(auth)/login');
      }}
    />
  );
}
