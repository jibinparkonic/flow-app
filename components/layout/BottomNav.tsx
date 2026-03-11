import { Feather } from '@expo/vector-icons';
import { usePathname, useRouter } from 'expo-router';
import { useState } from 'react';
import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const TABS = [
  { route: '/dashboard', icon: 'grid', label: 'Dashboard' },
  { route: '/screens/tasks', icon: 'check-circle', label: 'Tasks' },
  { route: '__fab__', icon: 'plus', label: '' },
  { route: '/screens/routines', icon: 'repeat', label: 'Routines' },
  { route: '/screens/notes', icon: 'file-text', label: 'Notes' },
];

const ADD_OPTIONS = [
  { id: 'routine', icon: 'repeat', label: 'New Routine', subtitle: 'Daily habit or activity', color: '#3B82F6', bg: '#EBF0FF', ready: true },
  { id: 'task', icon: 'check-circle', label: 'New Task', subtitle: 'One-time to-do item', color: '#00B894', bg: '#E6F9F4', ready: false },
  { id: 'note', icon: 'file-text', label: 'New Note', subtitle: 'Quick thought or idea', color: '#E17055', bg: '#FFF3E0', ready: false },
  { id: 'reminder', icon: 'bell', label: 'New Reminder', subtitle: 'Set a time-based alert', color: '#7C5CFC', bg: '#F3EEFF', ready: false },
];

interface BottomNavProps {
  onAddRoutine?: () => void;
  onAddTask?: () => void;
  onAddNote?: () => void;
  onAddReminder?: () => void;
}

export default function BottomNav({ onAddRoutine, onAddTask, onAddNote, onAddReminder }: BottomNavProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [menuVisible, setMenuVisible] = useState(false);

  const isActive = (route: string) => {
    if (route === '/dashboard') return pathname === '/dashboard';
    return pathname.includes(route.replace('/screens/', ''));
  };

  const handleOptionPress = (id: string) => {
    setMenuVisible(false);

    setTimeout(() => {
      if (id === 'routine') {
        if (onAddRoutine) {
          onAddRoutine();
        } else {
          router.push('/screens/routines?openAdd=true');
        }
      } else if (id === 'task') {
        if (onAddTask) {
          onAddTask();
        } else {
          router.push('/screens/tasks?openAdd=true');
        }
      } else if (id === 'note') {
        if (onAddNote) {
          onAddNote();
        } else {
          router.push('/screens/notes?openAdd=true');
        }
      } else if (id === 'reminder') {
        if (onAddReminder) {
          onAddReminder();
        } else {
          router.push('/screens/reminders?openAdd=true');
        }
      }
    }, 200);
  };

  return (
    <>
      <View style={st.container}>
        {TABS.map((tab, i) => {
          if (tab.route === '__fab__') {
            return (
              <TouchableOpacity
                key="fab"
                style={[st.fabBtn, menuVisible && st.fabBtnActive]}
                onPress={() => setMenuVisible(true)}
                activeOpacity={0.85}
              >
                <Feather name={menuVisible ? 'x' : 'plus'} size={24} color="#FFF" />
              </TouchableOpacity>
            );
          }

          const active = isActive(tab.route);
          return (
            <TouchableOpacity
              key={tab.route}
              style={st.navItem}
              onPress={() => {
                if (tab.route === '/dashboard') {
                  router.replace('/dashboard');
                } else {
                  router.push(tab.route as any);
                }
              }}
              activeOpacity={0.7}
            >
              <Feather name={tab.icon as any} size={22} color={active ? '#3B82F6' : '#B2BEC3'} />
              <Text style={[st.navLabel, active && st.navLabelActive]}>{tab.label}</Text>
              {active && <View style={st.activeDot} />}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* ─── Add Menu Modal ─── */}
      <Modal visible={menuVisible} animationType="fade" transparent onRequestClose={() => setMenuVisible(false)}>
        <Pressable style={st.overlay} onPress={() => setMenuVisible(false)}>
          <Pressable style={st.menuSheet} onPress={() => {}}>
            <View style={st.menuHandle} />
            <Text style={st.menuTitle}>Create New</Text>
            <Text style={st.menuSubtitle}>What would you like to add?</Text>

            {ADD_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={[st.menuOption, !option.ready && st.menuOptionDisabled]}
                onPress={() => handleOptionPress(option.id)}
                activeOpacity={0.7}
              >
                <View style={[st.menuIconBox, { backgroundColor: option.bg }]}>
                  <Feather name={option.icon as any} size={22} color={option.color} />
                </View>
                <View style={st.menuOptionInfo}>
                  <View style={st.menuOptionRow}>
                    <Text style={st.menuOptionLabel}>{option.label}</Text>
                    {!option.ready && (
                      <View style={st.comingSoonBadge}>
                        <Text style={st.comingSoonText}>Soon</Text>
                      </View>
                    )}
                  </View>
                  <Text style={st.menuOptionSub}>{option.subtitle}</Text>
                </View>
                <Feather name="chevron-right" size={18} color={option.ready ? '#D0D5DD' : '#E8EDF2'} />
              </TouchableOpacity>
            ))}

            <TouchableOpacity style={st.cancelBtn} onPress={() => setMenuVisible(false)}>
              <Text style={st.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

const st = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    height: 70,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#F0F2F5',
    paddingBottom: 8,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minWidth: 60,
  },
  navLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#B2BEC3',
    letterSpacing: 0.3,
  },
  navLabelActive: {
    color: '#3B82F6',
    fontWeight: '800',
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#3B82F6',
    marginTop: 2,
  },
  fabBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -28,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  fabBtnActive: {
    backgroundColor: '#2D3436',
    shadowColor: '#2D3436',
  },

  // Menu Modal
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  menuSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    paddingBottom: 40,
  },
  menuHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#E0E0E0',
    alignSelf: 'center',
    marginBottom: 20,
  },
  menuTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#1A1D26',
    marginBottom: 4,
  },
  menuSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9BA3B5',
    marginBottom: 20,
  },

  // Options
  menuOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#FAFBFC',
    marginBottom: 10,
    gap: 14,
  },
  menuOptionDisabled: {
    opacity: 0.5,
  },
  menuIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuOptionInfo: {
    flex: 1,
  },
  menuOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  menuOptionLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1A1D26',
  },
  menuOptionSub: {
    fontSize: 13,
    fontWeight: '600',
    color: '#9BA3B5',
    marginTop: 2,
  },
  comingSoonBadge: {
    backgroundColor: '#FFF3E0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  comingSoonText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E17055',
  },

  // Cancel
  cancelBtn: {
    alignItems: 'center',
    paddingVertical: 14,
    marginTop: 6,
    borderRadius: 14,
    backgroundColor: '#F5F6FA',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#9BA3B5',
  },
});