import React, { useEffect } from 'react';
import { AppScreen } from '../components/AppScreen';
import { LoadingState } from '../components/StateViews';
import { useApp } from '../context/AppContext';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { AuthScreen } from '../screens/AuthScreen';
import { MagicLinkPendingScreen } from '../screens/MagicLinkPendingScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { ExercisesScreen } from '../screens/ExercisesScreen';
import { ExerciseDetailScreen } from '../screens/ExerciseDetailScreen';
import { QuestionnaireScreen } from '../screens/QuestionnaireScreen';
import { PlanScreen } from '../screens/PlanScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ProScreen } from '../screens/ProScreen';

const screens = {
  Onboarding: OnboardingScreen,
  Auth: AuthScreen,
  MagicLinkPending: MagicLinkPendingScreen,
  Home: HomeScreen,
  Exercises: ExercisesScreen,
  ExerciseDetail: ExerciseDetailScreen,
  Questionnaire: QuestionnaireScreen,
  Plan: PlanScreen,
  Profile: ProfileScreen,
  Pro: ProScreen
};

const publicRoutes = new Set(['Onboarding', 'Auth', 'MagicLinkPending']);

export function AppNavigator() {
  const { route, session, replace, setPendingNext, isRestoringSession } = useApp();

  useEffect(() => {
    if (!session.accessToken && !publicRoutes.has(route.name)) {
      setPendingNext(route.name || 'Home');
      replace('Auth', { next: route.name || 'Home' });
    }
  }, [route.name, session.accessToken]);

  if (isRestoringSession) {
    return (
      <AppScreen scroll={false}>
        <LoadingState text="Restaurando sua sessão..." />
      </AppScreen>
    );
  }

  const effectiveRoute = !session.accessToken && !publicRoutes.has(route.name)
    ? { name: 'Auth', params: { next: route.name || 'Home' } }
    : route;

  const Screen = screens[effectiveRoute.name] || OnboardingScreen;
  return <Screen params={effectiveRoute.params || {}} />;
}
