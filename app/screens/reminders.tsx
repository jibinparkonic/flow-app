import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNav from '../../components/layout/BottomNav';

export default function RemindersScreen() {
  return (
    <View style={s.c}>
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={s.body}>
          <Feather name="bell" size={56} color="#D0D5DD" />
          <Text style={s.t}>Reminders</Text>
          <Text style={s.sub}>Coming in the next step!</Text>
        </View>
      </SafeAreaView>
      <BottomNav />
    </View>
  );
}
const s = StyleSheet.create({
  c: { flex: 1, backgroundColor: '#F8F9FC' },
  body: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  t: { fontSize: 24, fontWeight: '800', color: '#1A1D26', marginTop: 16, marginBottom: 8 },
  sub: { fontSize: 15, fontWeight: '600', color: '#9BA3B5' },
});