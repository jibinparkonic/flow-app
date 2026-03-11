import { useEffect } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { StorageService } from '../services/storage';
import { STORAGE_KEYS } from '../constants/types';

export default function Index() {
  const router = useRouter();
  useEffect(() => {
    (async () => {
      const onboarded = await StorageService.get<boolean>(STORAGE_KEYS.ONBOARDING_DONE);
      const email = await StorageService.get<string>('flow_user_email');
      setTimeout(() => {
        if (!onboarded) router.replace('/onboarding');
        else if (!email) router.replace('/login');
        else router.replace('/dashboard');
      }, 300);
    })();
  }, []);

  return (
    <View style={s.c}>
      <ActivityIndicator size="large" color="#FFFFFF" />
    </View>
  );
}
const s = StyleSheet.create({ c: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#6C5CE7' } });
