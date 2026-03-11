import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import BottomNav from '../components/layout/BottomNav';
import { Colors } from '../constants/theme';
import { STORAGE_KEYS } from '../constants/types';
import { useStorage } from '../hooks/useStorage';
import { getGreeting, today } from '../utils/helpers';



const { width } = Dimensions.get('window');
const CARD_GAP = 12;
const CARD_WIDTH = (width - 40 - CARD_GAP) / 2;

export default function Dashboard() {
  const router = useRouter();
  const { data: routines } = useStorage(STORAGE_KEYS.ROUTINE_ITEMS, []);
  const { data: notes } = useStorage(STORAGE_KEYS.NOTES, []);
  const { data: reminders } = useStorage(STORAGE_KEYS.REMINDERS, []);
  const { data: todoLists } = useStorage(STORAGE_KEYS.TODO_LISTS, []);
  const { data: todayDone } = useStorage(STORAGE_KEYS.ROUTINE_PROGRESS + '_' + today(), []);
  const [userName, setUserName] = useState('');

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;
  const card1 = useRef(new Animated.Value(0)).current;
  const card2 = useRef(new Animated.Value(0)).current;
  const card3 = useRef(new Animated.Value(0)).current;
  const card4 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    (async () => {
      const n = await (await import('../services/storage')).StorageService.get('flow_user_name');
      const e = await (await import('../services/storage')).StorageService.get('flow_user_email');
      setUserName((n || (e ? String(e).split('@')[0] : 'User')) as string);
    })();

    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
      ]),
      Animated.stagger(100, [
        Animated.spring(card1, { toValue: 1, friction: 8, tension: 60, useNativeDriver: true }),
        Animated.spring(card2, { toValue: 1, friction: 8, tension: 60, useNativeDriver: true }),
        Animated.spring(card3, { toValue: 1, friction: 8, tension: 60, useNativeDriver: true }),
        Animated.spring(card4, { toValue: 1, friction: 8, tension: 60, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  // Calculate stats
  const totalTasks = todoLists.reduce((sum: number, l: any) => sum + (l.tasks?.length || 0), 0);
  const doneTasks = todoLists.reduce((sum: number, l: any) => sum + (l.tasks?.filter((t: any) => t.done)?.length || 0), 0);
  const taskPercent = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;
  const upcomingReminders = reminders.filter((r: any) => !r.done);
  const nextReminder = upcomingReminders.length > 0 ? upcomingReminders[0] : null;
  const latestNote = notes.length > 0 ? notes[0] : null;
  const routinesDone = Array.isArray(todayDone) ? todayDone.length : 0;

  const cardAnim = (anim: Animated.Value) => ({
    opacity: anim,
    transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) },
                { scale: anim.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }],
  });

  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase();
  const ordinal = (d: number) => { const s = ['TH','ST','ND','RD']; const v = d % 100; return s[(v-20)%10]||s[v]||s[0]; };

  return (
    <View style={st.container}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={st.scroll}>

        {/* ─── Header ─── */}
        <Animated.View style={[st.header, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
          <View style={st.headerTop}>
            <View style={st.headerLeft}>
              <View style={st.logoCircle}>
                <Feather name="wind" size={22} color="#3B82F6" />
              </View>
              <Text style={st.logoName}>Flow</Text>
            </View>
            <View style={st.headerRight}>
              <TouchableOpacity style={st.iconBtn}>
                <Feather name="search" size={20} color="#1A1D26" />
              </TouchableOpacity>
              <TouchableOpacity style={st.iconBtn}>
                <Feather name="bell" size={20} color="#1A1D26" />
                <View style={st.notifDot} />
              </TouchableOpacity>
            </View>
          </View>

          <Text style={st.greeting}>{getGreeting()}, {userName}</Text>
          <Text style={st.dateText}>{dateStr}</Text>
        </Animated.View>

        {/* ─── Today's Focus Card ─── */}
        <Animated.View style={[st.focusCard, { opacity: fadeAnim }]}>
          <Text style={st.focusLabel}><Feather name="target" size={12} color="rgba(255,255,255,0.7)" /> TODAY'S FOCUS</Text>
          <Text style={st.focusTitle}>
            {nextReminder ? (nextReminder as any).title : routines.length > 0 ? 'Complete your daily routine' : 'Set up your first routine'}
          </Text>
          <View style={st.focusBottom}>
            <View style={st.focusPriority}>
              <Feather name="alert-circle" size={14} color="rgba(255,255,255,0.8)" />
              <Text style={st.focusPriorityText}>High Priority</Text>
            </View>
            <TouchableOpacity style={st.focusBtn} onPress={() => router.push('/screens/reminders')}>
              <Text style={st.focusBtnText}>View Details</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* ─── Module Cards Grid ─── */}
        <View style={st.grid}>
          {/* Tasks Card */}
          <Animated.View style={[st.moduleCard, cardAnim(card1)]}>
            <TouchableOpacity style={st.cardInner} onPress={() => router.push('/screens/tasks')} activeOpacity={0.7}>
              <View style={st.cardHeader}>
                <View style={[st.cardIcon, { backgroundColor: '#EBF0FF' }]}>
                  <Feather name="check-square" size={20} color="#3B82F6" />
                </View>
                <Text style={[st.cardPercent, { color: Colors.brand.secondary }]}>{taskPercent}%</Text>
              </View>
              <Text style={st.cardLabel}>TASKS</Text>
              <Text style={st.cardValue}>{doneTasks} / {totalTasks || 0}</Text>
              <View style={st.progressBar}>
                <View style={[st.progressFill, { width: `${taskPercent}%`, backgroundColor: Colors.brand.secondary }]} />
              </View>
            </TouchableOpacity>
          </Animated.View>

          {/* Routines Card */}
          <Animated.View style={[st.moduleCard, cardAnim(card2)]}>
            <TouchableOpacity style={st.cardInner} onPress={() => router.push('/screens/routines')} activeOpacity={0.7}>
              <View style={st.cardHeader}>
                <View style={[st.cardIcon, { backgroundColor: '#F3EEFF' }]}>
                  <Feather name="repeat" size={20} color="#7C5CFC" />
                </View>
              </View>
              <Text style={st.cardLabel}>ROUTINES</Text>
              {routines.length > 0 ? (
                routines.slice(0, 2).map((r: any, i: number) => (
                  <View key={r.id || i} style={st.routineRow}>
                    <View style={[st.checkbox, Array.isArray(todayDone) && todayDone.includes(r.id) && st.checkboxDone]}>
                      {Array.isArray(todayDone) && todayDone.includes(r.id) && <Text style={st.checkMark}>✓</Text>}
                    </View>
                    <Text style={[st.routineText, Array.isArray(todayDone) && todayDone.includes(r.id) && st.routineTextDone]}>{r.title}</Text>
                  </View>
                ))
              ) : (
                <Text style={st.emptyText}>Add routines</Text>
              )}
            </TouchableOpacity>
          </Animated.View>

          {/* Notes Card */}
          <Animated.View style={[st.moduleCard, cardAnim(card3)]}>
            <TouchableOpacity style={st.cardInner} onPress={() => router.push('/screens/notes')} activeOpacity={0.7}>
              <View style={st.cardHeader}>
                <View style={[st.cardIcon, { backgroundColor: '#FFF3E0' }]}>
                  <Feather name="file-text" size={20} color="#E17055" />
                </View>
              </View>
              <Text style={st.cardLabel}>NOTES</Text>
              <Text style={st.cardPreview} numberOfLines={3}>
                {latestNote ? `"${(latestNote as any).body?.slice(0, 60) || (latestNote as any).title}..."` : 'Capture your thoughts'}
              </Text>
            </TouchableOpacity>
          </Animated.View>

          {/* Reminders Card */}
          <Animated.View style={[st.moduleCard, cardAnim(card4)]}>
            <TouchableOpacity style={st.cardInner} onPress={() => router.push('/screens/reminders')} activeOpacity={0.7}>
              <View style={st.cardHeader}>
                <View style={[st.cardIcon, { backgroundColor: '#E8F5E9' }]}>
                  <Feather name="bell" size={20} color="#00B894" />
                </View>
              </View>
              <Text style={st.cardLabel}>REMINDERS</Text>
              {nextReminder ? (
                <>
                  <Text style={st.reminderTitle}>{(nextReminder as any).title}</Text>
                  <Text style={st.reminderTime}>Upcoming</Text>
                </>
              ) : (
                <Text style={st.emptyText}>No reminders</Text>
              )}
            </TouchableOpacity>
          </Animated.View>
        </View>

        {/* ─── Weekly Progress ─── */}
        <Animated.View style={[st.progressSection, { opacity: fadeAnim }]}>
          <Text style={st.sectionTitle}>Your Progress</Text>
          <View style={st.weekCard}>
            <View style={st.weekBars}>
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => {
                const isToday = i === (now.getDay() + 6) % 7;
                const height = isToday ? 60 : Math.random() * 40 + 10;
                return (
                  <View key={i} style={st.barCol}>
                    <View style={[
                      st.bar,
                      {
                        height,
                        backgroundColor: isToday ? Colors.brand.secondary : '#E8EDF2',
                        borderRadius: 6,
                      },
                    ]} />
                    <Text style={[st.barLabel, isToday && st.barLabelActive]}>{day}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        </Animated.View>

        <View style={{ height: 100 }} />
    </ScrollView>
      </SafeAreaView>

      <BottomNav />
    </View>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FC' },
  scroll: { paddingHorizontal: 20, paddingTop: 10 },

  // Header
  header: { marginBottom: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoCircle: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#EBF0FF', alignItems: 'center', justifyContent: 'center' },
  logoName: { fontSize: 20, fontWeight: '800', color: Colors.brand.secondary },
  headerRight: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: '#F0F2F5', alignItems: 'center', justifyContent: 'center' },
  notifDot: { position: 'absolute', top: 8, right: 8, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF6B6B', borderWidth: 1.5, borderColor: '#F0F2F5' },
  greeting: { fontSize: 28, fontWeight: '800', color: '#1A1D26', marginBottom: 4 },
  dateText: { fontSize: 13, fontWeight: '600', color: '#9BA3B5', letterSpacing: 1.5 },

  // Focus Card
  focusCard: {
    borderRadius: 22, padding: 22, marginBottom: 20,
    backgroundColor: '#7C5CFC',
    shadowColor: '#7C5CFC', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 20, elevation: 8,
  },
  focusLabel: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.7)', letterSpacing: 1.5, marginBottom: 10 },
  focusTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', lineHeight: 30, marginBottom: 18 },
  focusBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  focusPriority: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  focusPriorityText: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.8)' },
  focusBtn: { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 12, paddingVertical: 10, paddingHorizontal: 18 },
  focusBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },

  // Grid
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: CARD_GAP, marginBottom: 24 },

  // Module Cards
  moduleCard: { width: CARD_WIDTH, borderRadius: 18, backgroundColor: '#FFFFFF', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 12, elevation: 2 },
  cardInner: { padding: 16, minHeight: 150 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  cardIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  cardPercent: { fontSize: 15, fontWeight: '800' },
  cardLabel: { fontSize: 11, fontWeight: '700', color: '#9BA3B5', letterSpacing: 1.5, marginBottom: 6 },
  cardValue: { fontSize: 22, fontWeight: '800', color: '#1A1D26', marginBottom: 8 },
  cardPreview: { fontSize: 13, fontWeight: '600', color: '#636E72', lineHeight: 19, fontStyle: 'italic' },
  emptyText: { fontSize: 13, fontWeight: '600', color: '#B2BEC3' },

  // Progress bar
  progressBar: { height: 5, backgroundColor: '#E8EDF2', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 3 },

  // Routine rows
  routineRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  checkbox: { width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: '#D0D5DD', alignItems: 'center', justifyContent: 'center' },
  checkboxDone: { backgroundColor: '#7C5CFC', borderColor: '#7C5CFC' },
  checkMark: { fontSize: 11, color: '#FFF', fontWeight: '800' },
  routineText: { fontSize: 13, fontWeight: '600', color: '#1A1D26' },
  routineTextDone: { textDecorationLine: 'line-through', color: '#9BA3B5' },

  // Reminder
  reminderTitle: { fontSize: 15, fontWeight: '700', color: '#1A1D26', marginBottom: 4 },
  reminderTime: { fontSize: 13, fontWeight: '600', color: '#00B894' },

  // Weekly Progress
  progressSection: { marginBottom: 20 },
  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#1A1D26', marginBottom: 14 },
  weekCard: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 12, elevation: 2 },
  weekBars: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 80 },
  barCol: { alignItems: 'center', flex: 1, gap: 6 },
  bar: { width: 20 },
  barLabel: { fontSize: 12, fontWeight: '600', color: '#B2BEC3' },
  barLabelActive: { color: Colors.brand.secondary, fontWeight: '800' },

  // FAB
  fab: {
    position: 'absolute', bottom: 40, alignSelf: 'center',
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: Colors.brand.secondary,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: Colors.brand.secondary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 16, elevation: 8,
    zIndex: 10,
  },
  // Bottom Nav
  bottomNav: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center',
    height: 80, backgroundColor: '#FFFFFF',
    borderTopWidth: 1, borderTopColor: '#F0F2F5',
    paddingBottom: 16,
  },
  navItem: { alignItems: 'center', gap: 3 },
  navIcon: { fontSize: 20, opacity: 0.4 },
  navIconActive: { fontSize: 20 },
  navLabel: { fontSize: 10, fontWeight: '700', color: '#B2BEC3', letterSpacing: 0.5 },
  navLabelActive: { fontSize: 10, fontWeight: '800', color: Colors.brand.secondary, letterSpacing: 0.5 },
});
