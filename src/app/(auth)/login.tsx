import React from 'react';
import { useRouter } from 'expo-router';
import { LoginScreen } from '../../screens/LoginScreen';
import { useLifeProfileStore } from '../../store';

export default function LoginRoute() {
  const router = useRouter();

  return (
    <LoginScreen
      onNavigateToRegister={() => router.push('/(auth)/register')}
      onLoginSuccess={async () => {
        const profile = await useLifeProfileStore.getState().loadProfile();
        if (!profile || !profile.onboardingCompleted) {
          router.replace('/(app)/onboarding');
        } else {
          router.replace('/(app)');
        }
      }}
      onNavigateToForgotPassword={() => router.push('/(auth)/forgot-password')}
    />
  );
}
