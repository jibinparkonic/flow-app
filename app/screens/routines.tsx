import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Circle } from 'react-native-svg';
import BottomNav from '../../components/layout/BottomNav';
import { STORAGE_KEYS } from '../../constants/types';
import { useStorage } from '../../hooks/useStorage';
import { uid } from '../../utils/helpers';

const { width } = Dimensions.get('window');

type RepeatType = 'daily' | 'weekdays' | 'weekends' | 'custom' | 'none';

const ROUTINE_ICONS: { name: string; icon: string; color: string; bg: string }[] = [
  { name: 'yoga', icon: 'activity', color: '#00B894', bg: '#E6F9F4' },
  { name: 'reading', icon: 'book-open', color: '#3B82F6', bg: '#EBF0FF' },
  { name: 'meditation', icon: 'target', color: '#7C5CFC', bg: '#F3EEFF' },
  { name: 'workout', icon: 'zap', color: '#FF6B6B', bg: '#FFE8E8' },
  { name: 'water', icon: 'droplet', color: '#0984E3', bg: '#E8F4FD' },
  { name: 'journal', icon: 'edit-3', color: '#E17055', bg: '#FFF3E0' },
  { name: 'sleep', icon: 'moon', color: '#6C5CE7', bg: '#F3EEFF' },
  { name: 'walk', icon: 'map-pin', color: '#00B894', bg: '#E6F9F4' },
  { name: 'code', icon: 'code', color: '#2D3436', bg: '#F0F2F5' },
  { name: 'music', icon: 'music', color: '#FD79A8', bg: '#FFE8F0' },
  { name: 'cook', icon: 'coffee', color: '#E17055', bg: '#FFF3E0' },
  { name: 'clean', icon: 'home', color: '#00B894', bg: '#E6F9F4' },
  { name: 'study', icon: 'bookmark', color: '#3B82F6', bg: '#EBF0FF' },
  { name: 'medicine', icon: 'heart', color: '#FF6B6B', bg: '#FFE8E8' },
  { name: 'stretch', icon: 'wind', color: '#4ECDC4', bg: '#E0FAF7' },
  { name: 'plan', icon: 'calendar', color: '#7C5CFC', bg: '#F3EEFF' },
];

interface RoutineItem {
  id: string;
  title: string;
  iconIndex: number;
  createdAt: number;
  streak: number;
  repeat: RepeatType;
  repeatDays?: number[];
}

export default function RoutinesScreen() {
 const router = useRouter();
  const { openAdd: shouldOpenAdd } = useLocalSearchParams();

  // ─── ALL useState FIRST ───
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [weekOffset, setWeekOffset] = useState(0);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formIconIndex, setFormIconIndex] = useState(0);
  const [formRepeat, setFormRepeat] = useState<RepeatType>('daily');
  const [formRepeatDays, setFormRepeatDays] = useState<number[]>([1, 2, 3, 4, 5]);

  // ─── ALL useRef ───
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const cardScale = useRef(new Animated.Value(0.95)).current;

  // ─── Storage hooks ───
  const { data: routines, save: saveRoutines } = useStorage<RoutineItem[]>(STORAGE_KEYS.ROUTINE_ITEMS, []);
  const selectedDateKey = selectedDate.toISOString().slice(0, 10);
  const storageKey = STORAGE_KEYS.ROUTINE_PROGRESS + '_' + selectedDateKey;
  const { data: todayDone, save: saveTodayDone } = useStorage<string[]>(storageKey, []);

  // ─── Date helpers ───
  const todayDate = new Date();
  const dayNames = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const isToday = (d: Date) =>
    d.getDate() === todayDate.getDate() && d.getMonth() === todayDate.getMonth() && d.getFullYear() === todayDate.getFullYear();

  const isSelected = (d: Date) =>
    d.getDate() === selectedDate.getDate() && d.getMonth() === selectedDate.getMonth() && d.getFullYear() === selectedDate.getFullYear();

  const isViewingToday = isToday(selectedDate);

  // ─── Animations ───
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }),
      Animated.spring(cardScale, { toValue: 1, friction: 8, tension: 60, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    if (shouldOpenAdd === 'true') {
      setTimeout(() => openAdd(), 500);
    }
  }, [shouldOpenAdd]);

  // ─── Filter routines for selected date ───
  const dayOfWeek = selectedDate.getDay();
  const todaysRoutinesList = routines.filter(item => {
    const r = item.repeat || 'daily';
    if (r === 'daily') return true;
    if (r === 'weekdays') return dayOfWeek >= 1 && dayOfWeek <= 5;
    if (r === 'weekends') return dayOfWeek === 0 || dayOfWeek === 6;
    if (r === 'custom') return (item.repeatDays || []).includes(dayOfWeek);
    if (r === 'none') return true;
    return true;
  });

  // ─── Progress ───
  const totalRoutines = todaysRoutinesList.length;
  const doneCount = Array.isArray(todayDone) ? todayDone.filter(id => todaysRoutinesList.some(r => r.id === id)).length : 0;
  const progress = totalRoutines > 0 ? Math.round((doneCount / totalRoutines) * 100) : 0;
  const remaining = totalRoutines - doneCount;

  // ─── SVG Progress Ring ───
  const ringSize = 56;
  const strokeWidth = 5;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  // ─── Week Calendar ───
  const getWeekDates = () => {
    const now = new Date();
    const d = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((d + 6) % 7) + (weekOffset * 7));
    return Array.from({ length: 7 }, (_, i) => {
      const dt = new Date(monday);
      dt.setDate(monday.getDate() + i);
      return dt;
    });
  };

  const weekDates = getWeekDates();
  const displayDate = weekDates[0];
  const currentMonth = `${monthNames[displayDate.getMonth()]} ${displayDate.getFullYear()}`;

  // ─── Actions ───
  const toggleDone = (id: string) => {
    if (Array.isArray(todayDone)) {
      if (todayDone.includes(id)) {
        saveTodayDone(todayDone.filter(x => x !== id));
        saveRoutines(routines.map(r => r.id === id ? { ...r, streak: Math.max(0, (r.streak || 1) - 1) } : r));
      } else {
        saveTodayDone([...todayDone, id]);
        saveRoutines(routines.map(r => r.id === id ? { ...r, streak: (r.streak || 0) + 1 } : r));
      }
    } else {
      saveTodayDone([id]);
      saveRoutines(routines.map(r => r.id === id ? { ...r, streak: (r.streak || 0) + 1 } : r));
    }
  };

  const openAdd = () => {
    setEditingId(null);
    setFormTitle('');
    setFormIconIndex(0);
    setFormRepeat('daily');
    setFormRepeatDays([1, 2, 3, 4, 5]);
    setModalVisible(true);
  };

  const openEdit = (item: RoutineItem) => {
    setEditingId(item.id);
    setFormTitle(item.title);
    setFormIconIndex(item.iconIndex || 0);
    setFormRepeat(item.repeat || 'daily');
    setFormRepeatDays(item.repeatDays || [1, 2, 3, 4, 5]);
    setModalVisible(true);
  };

  const handleSave = () => {
    if (!formTitle.trim()) return;
    if (editingId) {
      saveRoutines(routines.map(r => r.id === editingId
        ? { ...r, title: formTitle.trim(), iconIndex: formIconIndex, repeat: formRepeat, repeatDays: formRepeatDays }
        : r
      ));
    } else {
      saveRoutines([...routines, {
        id: uid(),
        title: formTitle.trim(),
        iconIndex: formIconIndex,
        createdAt: Date.now(),
        streak: 0,
        repeat: formRepeat,
        repeatDays: formRepeatDays,
      }]);
    }
    setModalVisible(false);
  };

  const handleDelete = (id: string, title: string) => {
    Alert.alert('Delete Routine', `Remove "${title}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: () => {
          saveRoutines(routines.filter(r => r.id !== id));
          if (Array.isArray(todayDone)) saveTodayDone(todayDone.filter(x => x !== id));
        },
      },
    ]);
  };

  const getRepeatLabel = (repeat: RepeatType) => {
    if (repeat === 'daily') return 'Every day';
    if (repeat === 'weekdays') return 'Weekdays';
    if (repeat === 'weekends') return 'Weekends';
    if (repeat === 'custom') return 'Custom';
    return 'Once';
  };

  // ─── RENDER ───
  return (
    <View style={st.container}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={{ flex: 1 }} edges={['top']}>

        {/* ─── Top Bar ─── */}
        <Animated.View style={[st.topBar, { opacity: fadeAnim }]}>
          <View style={st.topLeft}>
            <TouchableOpacity style={st.logoBox} onPress={() => router.back()}>
              <Feather name="arrow-left" size={20} color="#3B82F6" />
            </TouchableOpacity>
            <Text style={st.logoText}>Flow</Text>
          </View>
          <TouchableOpacity style={st.profileBtn}>
            <Feather name="user" size={20} color="#9BA3B5" />
          </TouchableOpacity>
        </Animated.View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={st.scroll}>

          {/* ─── Title ─── */}
          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={st.pageTitle}>My Routines</Text>
            <Text style={st.pageSubtitle}>Keep the momentum going!</Text>
          </Animated.View>

          {/* ─── Daily Completion Card ─── */}
          <Animated.View style={{ transform: [{ scale: cardScale }] }}>
            <LinearGradient colors={['#3B82F6', '#2563EB']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={st.completionCard}>
              <View style={st.completionTop}>
                <View>
                  <Text style={st.completionLabel}>Daily Completion</Text>
                  <Text style={st.completionCount}>{doneCount} / {totalRoutines}</Text>
                </View>
                <View style={st.ringWrap}>
                  <Svg width={ringSize} height={ringSize}>
                    <Circle cx={ringSize / 2} cy={ringSize / 2} r={radius} stroke="rgba(255,255,255,0.2)" strokeWidth={strokeWidth} fill="none" />
                    <Circle cx={ringSize / 2} cy={ringSize / 2} r={radius} stroke="#FFFFFF" strokeWidth={strokeWidth} fill="none" strokeDasharray={`${circumference}`} strokeDashoffset={strokeDashoffset} strokeLinecap="round" rotation="-90" origin={`${ringSize / 2}, ${ringSize / 2}`} />
                  </Svg>
                  <View style={st.ringCenter}><Text style={st.ringPercent}>{progress}%</Text></View>
                </View>
              </View>
              <View style={st.progressBarBg}><View style={[st.progressBarFill, { width: `${progress}%` }]} /></View>
              <Text style={st.completionHint}>
                {remaining > 0
                  ? `Almost there! ${remaining} more to hit your goal.`
                  : totalRoutines > 0
                    ? (isViewingToday ? 'All done for today! 🎉' : 'All completed! 🎉')
                    : 'Add your first routine to get started!'}
              </Text>
            </LinearGradient>
          </Animated.View>

          {/* ─── Week Calendar ─── */}
          <Animated.View style={[st.calendarSection, { opacity: fadeAnim }]}>
            <View style={st.calendarHeader}>
              <Text style={st.calendarMonth}>{currentMonth}</Text>
              <View style={st.calendarArrows}>
                <TouchableOpacity style={st.arrowBtn} onPress={() => setWeekOffset(w => w - 1)}>
                  <Feather name="chevron-left" size={20} color="#1A1D26" />
                </TouchableOpacity>
                <TouchableOpacity style={st.arrowBtn} onPress={() => setWeekOffset(w => w + 1)}>
                  <Feather name="chevron-right" size={20} color="#1A1D26" />
                </TouchableOpacity>
              </View>
            </View>
            <View style={st.weekRow}>
              {weekDates.map((date, i) => {
                const isTodayDate = isToday(date);
                const isSelectedDate = isSelected(date);
                return (
                  <TouchableOpacity
                    key={i}
                    style={[
                      st.dayCol,
                      isSelectedDate && st.dayColActive,
                      isTodayDate && !isSelectedDate && st.dayColToday,
                    ]}
                    onPress={() => setSelectedDate(date)}
                    activeOpacity={0.7}
                  >
                    <Text style={[
                      st.dayName,
                      isSelectedDate && st.dayNameActive,
                      isTodayDate && !isSelectedDate && st.dayNameToday,
                    ]}>{dayNames[i]}</Text>
                    <Text style={[
                      st.dayNumber,
                      isSelectedDate && st.dayNumberActive,
                      isTodayDate && !isSelectedDate && st.dayNumberToday,
                    ]}>{date.getDate()}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Animated.View>

          {/* ─── Tasks ─── */}
          <Animated.View style={{ opacity: fadeAnim }}>
            <Text style={st.sectionTitle}>
              {isViewingToday ? "Today's Tasks" : `${dayNames[(selectedDate.getDay() + 6) % 7]}'s Tasks`}
            </Text>

            {todaysRoutinesList.length === 0 && routines.length === 0 ? (
              <View style={st.emptyState}>
                <Feather name="sunrise" size={48} color="#D0D5DD" />
                <Text style={st.emptyTitle}>No routines yet</Text>
                <Text style={st.emptySub}>Start building healthy habits</Text>
              </View>
            ) : todaysRoutinesList.length === 0 ? (
              <View style={st.emptyState}>
                <Feather name="coffee" size={48} color="#D0D5DD" />
                <Text style={st.emptyTitle}>Nothing scheduled</Text>
                <Text style={st.emptySub}>No routines for this day</Text>
              </View>
            ) : (
              todaysRoutinesList.map((item) => {
                const isDone = Array.isArray(todayDone) && todayDone.includes(item.id);
                const iconData = ROUTINE_ICONS[item.iconIndex] || ROUTINE_ICONS[0];
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={[st.taskCard, isDone && st.taskCardDone]}
                    onPress={() => toggleDone(item.id)}
                    onLongPress={() => openEdit(item)}
                    activeOpacity={0.7}
                  >
                    <View style={[st.taskAccent, { backgroundColor: isDone ? '#00B894' : iconData.color }]} />
                    <View style={st.taskInner}>
                      <View style={[st.taskIconBox, { backgroundColor: iconData.bg }]}>
                        <Feather name={iconData.icon as any} size={20} color={iconData.color} />
                      </View>
                      <View style={st.taskInfo}>
                        <Text style={[st.taskName, isDone && st.taskNameDone]}>{item.title}</Text>
                        <View style={st.streakRow}>
                          <Feather name="repeat" size={11} color="#3B82F6" />
                          <Text style={st.streakText}>{getRepeatLabel(item.repeat)}</Text>
                          <Text style={st.streakDot}>•</Text>
                          <Feather name="trending-up" size={11} color="#FFD93D" />
                          <Text style={st.streakText}>
                            {(item.streak || 0) > 0 ? `${item.streak}d streak` : 'New goal!'}
                          </Text>
                        </View>
                      </View>
                      <View style={[st.taskCheck, isDone && st.taskCheckDone]}>
                        {isDone && <Feather name="check" size={16} color="#FFF" />}
                      </View>
                    </View>
                    <TouchableOpacity
                      style={st.deleteBtn}
                      onPress={() => handleDelete(item.id, item.title)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                      <Feather name="x" size={14} color="#D0D5DD" />
                    </TouchableOpacity>
                  </TouchableOpacity>
                );
              })
            )}

            <TouchableOpacity style={st.addRoutineBtn} onPress={openAdd} activeOpacity={0.7}>
              <Feather name="plus-circle" size={20} color="#3B82F6" />
              <Text style={st.addRoutineText}>Add New Routine</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={{ height: 100 }} />
        </ScrollView>

        {/* ─── Bottom Nav ─── */}
        <BottomNav onAddRoutine={openAdd} />

      </SafeAreaView>

      {/* ─── Add/Edit Modal ─── */}
      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <Pressable style={st.modalOverlay} onPress={() => setModalVisible(false)}>
          <Pressable style={st.modalSheet} onPress={() => { }}>
            <View style={st.dragHandle} />
            <Text style={st.modalTitle}>{editingId ? 'Edit Routine' : 'New Routine'}</Text>

            <Text style={st.fieldLabel}>ROUTINE NAME</Text>
            <View style={st.inputWrap}>
              <Feather name="edit-3" size={16} color="#9BA3B5" style={{ marginRight: 10 }} />
              <TextInput
                style={st.input}
                placeholder="e.g. Morning Yoga, Medication..."
                placeholderTextColor="#B2BEC3"
                value={formTitle}
                onChangeText={setFormTitle}
                autoFocus={!editingId}
              />
            </View>

            <Text style={st.fieldLabel}>REPEAT</Text>
            <View style={st.repeatRow}>
              {([['daily', 'Every day'], ['weekdays', 'Weekdays'], ['weekends', 'Weekends'], ['custom', 'Custom']] as [RepeatType, string][]).map(([key, label]) => (
                <TouchableOpacity
                  key={key}
                  style={[st.repeatChip, formRepeat === key && st.repeatChipActive]}
                  onPress={() => setFormRepeat(key)}
                >
                  <Feather
                    name={key === 'daily' ? 'refresh-cw' : key === 'weekdays' ? 'briefcase' : key === 'weekends' ? 'sun' : 'sliders'}
                    size={14}
                    color={formRepeat === key ? '#3B82F6' : '#9BA3B5'}
                    style={{ marginRight: 5 }}
                  />
                  <Text style={[st.repeatChipText, formRepeat === key && st.repeatChipTextActive]}>{label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {formRepeat === 'custom' && (
              <View style={st.customDaysRow}>
                {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[st.dayChip, formRepeatDays.includes(i) && st.dayChipActive]}
                    onPress={() => setFormRepeatDays(prev =>
                      prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]
                    )}
                  >
                    <Text style={[st.dayChipText, formRepeatDays.includes(i) && st.dayChipTextActive]}>{d}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <Text style={st.fieldLabel}>CHOOSE ICON</Text>
            <ScrollView style={{ maxHeight: 200 }}>
              <View style={st.iconGrid}>
                {ROUTINE_ICONS.map((item, i) => (
                  <TouchableOpacity
                    key={i}
                    style={[st.iconOption, formIconIndex === i && st.iconOptionActive]}
                    onPress={() => setFormIconIndex(i)}
                  >
                    <View style={[st.iconOptionCircle, { backgroundColor: item.bg }]}>
                      <Feather name={item.icon as any} size={20} color={item.color} />
                    </View>
                    <Text style={[st.iconOptionLabel, formIconIndex === i && st.iconOptionLabelActive]}>{item.name}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <TouchableOpacity
              style={[st.saveBtn, !formTitle.trim() && st.saveBtnDisabled]}
              onPress={handleSave}
              disabled={!formTitle.trim()}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={formTitle.trim() ? ['#3B82F6', '#2563EB'] : ['#D0D5DD', '#D0D5DD']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={st.saveBtnGradient}
              >
                <Feather name={editingId ? 'save' : 'plus-circle'} size={18} color="#FFF" />
                <Text style={st.saveBtnText}>{editingId ? 'Save Changes' : 'Add Routine'}</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FC' },
  scroll: { paddingHorizontal: 20 },

  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F0F2F5' },
  topLeft: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoBox: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#EBF0FF', alignItems: 'center', justifyContent: 'center' },
  logoText: { fontSize: 20, fontWeight: '800', color: '#1A1D26' },
  profileBtn: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: '#E8EDF2', alignItems: 'center', justifyContent: 'center' },

  pageTitle: { fontSize: 26, fontWeight: '800', color: '#1A1D26', marginTop: 20, marginBottom: 4 },
  pageSubtitle: { fontSize: 14, fontWeight: '600', color: '#9BA3B5', marginBottom: 18 },

  completionCard: { borderRadius: 20, padding: 20, marginBottom: 24, shadowColor: '#3B82F6', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 20, elevation: 8 },
  completionTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  completionLabel: { fontSize: 14, fontWeight: '600', color: 'rgba(255,255,255,0.8)', marginBottom: 4 },
  completionCount: { fontSize: 36, fontWeight: '900', color: '#FFF' },
  ringWrap: { position: 'relative', width: 56, height: 56 },
  ringCenter: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  ringPercent: { fontSize: 13, fontWeight: '800', color: '#FFF' },
  progressBarBg: { height: 6, backgroundColor: 'rgba(255,255,255,0.25)', borderRadius: 3, overflow: 'hidden', marginBottom: 12 },
  progressBarFill: { height: '100%', backgroundColor: '#FFF', borderRadius: 3 },
  completionHint: { fontSize: 13, fontWeight: '600', color: 'rgba(255,255,255,0.85)' },

  calendarSection: { marginBottom: 24 },
  calendarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  calendarMonth: { fontSize: 18, fontWeight: '800', color: '#1A1D26' },
  calendarArrows: { flexDirection: 'row', gap: 6 },
  arrowBtn: { width: 34, height: 34, borderRadius: 10, backgroundColor: '#F0F2F5', alignItems: 'center', justifyContent: 'center' },
  weekRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayCol: { alignItems: 'center', paddingVertical: 10, paddingHorizontal: 8, borderRadius: 14, minWidth: 44 },
  dayColActive: { backgroundColor: '#1A1D26' },
  dayColToday: { backgroundColor: '#EBF0FF', borderWidth: 1.5, borderColor: '#3B82F6' },
  dayName: { fontSize: 11, fontWeight: '700', color: '#9BA3B5', letterSpacing: 0.5, marginBottom: 6 },
  dayNameActive: { color: 'rgba(255,255,255,0.7)' },
  dayNameToday: { color: '#3B82F6' },
  dayNumber: { fontSize: 16, fontWeight: '800', color: '#1A1D26' },
  dayNumberActive: { color: '#FFFFFF' },
  dayNumberToday: { color: '#3B82F6' },

  sectionTitle: { fontSize: 20, fontWeight: '800', color: '#1A1D26', marginBottom: 14 },

  taskCard: { backgroundColor: '#FFFFFF', borderRadius: 16, marginBottom: 12, flexDirection: 'row', alignItems: 'center', overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  taskCardDone: { backgroundColor: '#FAFAFA' },
  taskAccent: { width: 4, height: '100%' },
  taskInner: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 16, paddingLeft: 12, gap: 12 },
  taskIconBox: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  taskInfo: { flex: 1 },
  taskName: { fontSize: 16, fontWeight: '700', color: '#1A1D26', marginBottom: 3 },
  taskNameDone: { textDecorationLine: 'line-through', color: '#B2BEC3' },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  streakText: { fontSize: 12, fontWeight: '600', color: '#9BA3B5' },
  streakDot: { fontSize: 10, color: '#D0D5DD', marginHorizontal: 2 },
  taskCheck: { width: 30, height: 30, borderRadius: 8, borderWidth: 2, borderColor: '#D0D5DD', alignItems: 'center', justifyContent: 'center' },
  taskCheckDone: { backgroundColor: '#00B894', borderColor: '#00B894' },
  deleteBtn: { paddingRight: 14, paddingLeft: 4, paddingVertical: 16 },

  addRoutineBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16, marginTop: 4 },
  addRoutineText: { fontSize: 15, fontWeight: '700', color: '#3B82F6' },

  emptyState: { alignItems: 'center', paddingVertical: 40 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: '#1A1D26', marginTop: 14, marginBottom: 4 },
  emptySub: { fontSize: 14, fontWeight: '600', color: '#9BA3B5' },

  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalSheet: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40, maxHeight: '85%' },
  dragHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#E0E0E0', alignSelf: 'center', marginBottom: 18 },
  modalTitle: { fontSize: 22, fontWeight: '800', color: '#1A1D26', marginBottom: 16 },
  fieldLabel: { fontSize: 11, fontWeight: '700', color: '#9BA3B5', letterSpacing: 1.5, marginBottom: 8, marginTop: 14 },
  inputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F5F6FA', borderRadius: 14, borderWidth: 1.5, borderColor: '#EEEFF3', paddingHorizontal: 14, height: 50 },
  input: { flex: 1, fontSize: 15, fontWeight: '600', color: '#1A1D26' },

  repeatRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  repeatChip: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: '#F5F6FA', borderWidth: 1.5, borderColor: '#EEEFF3' },
  repeatChipActive: { backgroundColor: '#EBF0FF', borderColor: '#3B82F6' },
  repeatChipText: { fontSize: 13, fontWeight: '600', color: '#9BA3B5' },
  repeatChipTextActive: { color: '#3B82F6', fontWeight: '700' },
  customDaysRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  dayChip: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#F5F6FA', borderWidth: 1.5, borderColor: '#EEEFF3', alignItems: 'center', justifyContent: 'center' },
  dayChipActive: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  dayChipText: { fontSize: 14, fontWeight: '700', color: '#9BA3B5' },
  dayChipTextActive: { color: '#FFF' },

  iconGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4, paddingBottom: 8 },
  iconOption: { alignItems: 'center', width: (width - 48 - 30) / 4, paddingVertical: 10, borderRadius: 14, borderWidth: 2, borderColor: 'transparent' },
  iconOptionActive: { borderColor: '#3B82F6', backgroundColor: '#EBF0FF' },
  iconOptionCircle: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  iconOptionLabel: { fontSize: 10, fontWeight: '600', color: '#9BA3B5', textTransform: 'capitalize' },
  iconOptionLabelActive: { color: '#3B82F6', fontWeight: '700' },

  saveBtn: { marginTop: 20, borderRadius: 16, overflow: 'hidden' },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 16 },
  saveBtnText: { fontSize: 16, fontWeight: '800', color: '#FFF' },
});