import { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, StatusBar } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StorageService } from '../services/storage';
import { STORAGE_KEYS } from '../constants/types';

const PAGES = [
  { title: 'Flow', subtitle: 'PRODUCTIVITY REINVENTED' },
  { title: 'Organize', subtitle: 'YOUR LIFE, YOUR WAY' },
  { title: 'Achieve', subtitle: 'GOALS WITHOUT LIMITS' },
];

export default function Onboarding() {
  const router = useRouter();
  const [page, setPage] = useState(0);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const textFade = useRef(new Animated.Value(0)).current;
  const textSlide = useRef(new Animated.Value(20)).current;
  const dotsFade = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 800, delay: 200, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, friction: 8, tension: 40, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(textFade, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.timing(textSlide, { toValue: 0, duration: 600, useNativeDriver: true }),
      ]),
      Animated.timing(dotsFade, { toValue: 1, duration: 400, useNativeDriver: true }),
    ]).start();
    Animated.loop(Animated.sequence([
      Animated.timing(floatAnim, { toValue: -12, duration: 2500, useNativeDriver: true }),
      Animated.timing(floatAnim, { toValue: 0, duration: 2500, useNativeDriver: true }),
    ])).start();
  }, []);

  useEffect(() => {
    const i = setInterval(() => setPage((p) => (p + 1) % 3), 3000);
    return () => clearInterval(i);
  }, []);

  useEffect(() => {
    textFade.setValue(0); textSlide.setValue(15);
    Animated.parallel([
      Animated.timing(textFade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(textSlide, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]).start();
  }, [page]);

  const handleStart = async () => {
    await StorageService.set(STORAGE_KEYS.ONBOARDING_DONE, true);
    router.replace('/login');
  };

  const cur = PAGES[page];
  return (
    <View style={st.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={['#3B82F6', '#7C5CFC', '#9B6DFF', '#6366F1']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
      <Animated.View style={[st.logoWrap, { opacity: fadeAnim, transform: [{ scale: scaleAnim }, { translateY: floatAnim }] }]}>
        <View style={st.ring}>
          <View style={st.orb}>
            <View style={st.highlight} />
            <View style={st.dot} />
            <View style={st.line} />
          </View>
        </View>
      </Animated.View>
      <Animated.View style={[st.textWrap, { opacity: textFade, transform: [{ translateY: textSlide }] }]}>
        <Text style={st.title}>{cur.title}</Text>
        <Text style={st.subtitle}>{cur.subtitle}</Text>
      </Animated.View>
      <Animated.View style={[st.btnWrap, { opacity: dotsFade }]}>
        <TouchableOpacity style={st.btn} onPress={handleStart} activeOpacity={0.8}>
          <Text style={st.btnText}>Get Started</Text>
        </TouchableOpacity>
      </Animated.View>
      <Animated.View style={[st.dotsWrap, { opacity: dotsFade }]}>
        {PAGES.map((_, i) => (
          <TouchableOpacity key={i} onPress={() => setPage(i)} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
            <View style={[st.dotNav, page === i && st.dotActive]} />
          </TouchableOpacity>
        ))}
      </Animated.View>
    </View>
  );
}

const st = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoWrap: { alignItems: 'center', marginBottom: 36 },
  ring: { width: 180, height: 180, borderRadius: 90, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  orb: { width: 130, height: 140, borderRadius: 65, backgroundColor: 'rgba(255,255,255,0.1)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.15)', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  highlight: { position: 'absolute', top: -20, left: -20, width: '120%', height: '50%', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 100 },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#FFF', marginBottom: 4, shadowColor: '#FFF', shadowOpacity: 0.8, shadowRadius: 12, elevation: 8 },
  line: { width: 3, height: 52, borderRadius: 1.5, backgroundColor: '#00E5FF', shadowColor: '#00E5FF', shadowOpacity: 0.6, shadowRadius: 12, elevation: 6 },
  textWrap: { alignItems: 'center', paddingHorizontal: 40 },
  title: { fontSize: 52, fontWeight: '700', color: '#FFF', letterSpacing: -1 },
  subtitle: { fontSize: 14, fontWeight: '400', color: 'rgba(255,255,255,0.6)', letterSpacing: 5, marginTop: 14, textTransform: 'uppercase' },
  btnWrap: { position: 'absolute', bottom: 120, width: '100%', paddingHorizontal: 40 },
  btn: { backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)', borderRadius: 16, paddingVertical: 16, alignItems: 'center' },
  btnText: { fontSize: 17, fontWeight: '800', color: '#FFF', letterSpacing: 0.5 },
  dotsWrap: { position: 'absolute', bottom: 60, flexDirection: 'row', gap: 10 },
  dotNav: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotActive: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#FFF', shadowColor: '#FFF', shadowOpacity: 0.6, shadowRadius: 8 },
});
