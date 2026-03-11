import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="login" />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="screens/tasks" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="screens/routines" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="screens/notes" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="screens/reminders" options={{ animation: 'slide_from_right' }} />
      </Stack>
    </>
  );
}
