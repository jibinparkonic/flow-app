import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  KeyboardAvoidingView, Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput, TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StorageService } from '../services/storage';

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');

  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const logoScale = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.spring(logoScale, { toValue: 1, friction: 8, tension: 50, useNativeDriver: true }),
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, delay: 100, useNativeDriver: true }),
      ]),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter both email and password.');
      return;
    }
    // Store user info locally (no backend for now)
    await StorageService.set('flow_user_email', email);
    if (name) await StorageService.set('flow_user_name', name);
    router.replace('/dashboard');
  };

  const toggleMode = () => {
    setIsSignUp(!isSignUp);
    slideAnim.setValue(20);
    Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
  };

  return (
    <View style={st.container}>
      <StatusBar barStyle="light-content" />
      
      <LinearGradient
        colors={['#3B82F6', '#7C5CFC', '#9B6DFF', '#6366F1']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={st.keyboardView}
      >
        <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <ScrollView
          contentContainerStyle={st.scroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* ─── Glass Card ─── */}
          <Animated.View style={[st.card, { opacity: fadeAnim }]}>

            {/* ─── Logo ─── */}
            <Animated.View style={[st.logoWrap, { transform: [{ scale: logoScale }] }]}>
              <View style={st.logoBox}>
                {/* Dot grid 4x4 */}
                <View style={st.dotGrid}>
                  {Array.from({ length: 16 }).map((_, i) => (
                    <View
                      key={i}
                      style={[
                        st.gridDot,
                        {
                          width: i % 4 === 1 || i % 4 === 2 ? 7 : 5,
                          height: i % 4 === 1 || i % 4 === 2 ? 7 : 5,
                          opacity: (i >= 5 && i <= 10) ? 1 : 0.5,
                        },
                      ]}
                    />
                  ))}
                </View>
              </View>
              <Text style={st.logoText}>Flow</Text>
              <Text style={st.logoSub}>Elevate your productivity</Text>
            </Animated.View>

            {/* ─── Form ─── */}
            <Animated.View style={[st.formWrap, { transform: [{ translateY: slideAnim }], opacity: fadeAnim }]}>
              <Text style={st.welcomeTitle}>
                {isSignUp ? 'Create account' : 'Welcome back'}
              </Text>
              <Text style={st.welcomeSub}>
                {isSignUp ? 'Start your productivity journey' : 'Please enter your details to sign in'}
              </Text>

              {/* Name field (sign up only) */}
              {isSignUp && (
                <View style={st.fieldWrap}>
                  <Text style={st.fieldLabel}>FULL NAME</Text>
                  <View style={st.inputWrap}>
                    <Feather name="user" size={16} color="rgba(255,255,255,0.6)" style={{ marginRight: 10 }} />
                    <TextInput
                      style={st.input}
                      placeholder="Your name"
                      placeholderTextColor="rgba(255,255,255,0.35)"
                      value={name}
                      onChangeText={setName}
                      autoCapitalize="words"
                    />
                  </View>
                </View>
              )}

              {/* Email */}
              <View style={st.fieldWrap}>
                <Text style={st.fieldLabel}>EMAIL ADDRESS</Text>
                <View style={st.inputWrap}>
                  <Feather name="mail" size={16} color="rgba(255,255,255,0.6)" style={{ marginRight: 10 }} />
                  <TextInput
                    style={st.input}
                    placeholder="name@company.com"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    value={email}
                    onChangeText={setEmail}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                </View>
              </View>

              {/* Password */}
              <View style={st.fieldWrap}>
                <Text style={st.fieldLabel}>PASSWORD</Text>
                <View style={st.inputWrap}>
                  <Feather name="lock" size={16} color="rgba(255,255,255,0.6)" style={{ marginRight: 10 }} />
                  <TextInput
                    style={[st.input, { flex: 1 }]}
                    placeholder="••••••••"
                    placeholderTextColor="rgba(255,255,255,0.35)"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Feather name={showPassword ? 'eye' : 'eye-off'} size={18} color="rgba(255,255,255,0.5)" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Forgot password */}
              {!isSignUp && (
                <TouchableOpacity style={st.forgotWrap}>
                  <Text style={st.forgotText}>Forgot Password?</Text>
                </TouchableOpacity>
              )}

              {/* Login / Sign Up Button */}
              <TouchableOpacity style={st.loginBtn} onPress={handleLogin} activeOpacity={0.9}>
                <Text style={st.loginBtnText}>
                  {isSignUp ? 'Sign Up' : 'Log In'}
                </Text>
              </TouchableOpacity>

              {/* Divider */}
              <View style={st.dividerWrap}>
                <View style={st.dividerLine} />
                <Text style={st.dividerText}>OR</Text>
                <View style={st.dividerLine} />
              </View>

              {/* Skip / Guest */}
              <TouchableOpacity
                style={st.skipBtn}
                onPress={() => router.replace('/dashboard')}
                activeOpacity={0.8}
              >
                <Text style={st.skipBtnText}>Continue as Guest</Text>
              </TouchableOpacity>

              {/* Toggle Sign Up / Login */}
              <View style={st.toggleWrap}>
                <Text style={st.toggleText}>
                  {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                </Text>
                <TouchableOpacity onPress={toggleMode}>
                  <Text style={st.toggleLink}>
                    {isSignUp ? 'Log in' : 'Sign up for free'}
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </Animated.View>
        </ScrollView>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </View>
  );
}

const st = StyleSheet.create({
  container: { flex: 1 },
  keyboardView: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center', padding: 20, paddingTop: 10 },

  // Glass card
  card: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    padding: 24,
    paddingTop: 32,
  },

  // Logo
  logoWrap: { alignItems: 'center', marginBottom: 28 },
  logoBox: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    marginBottom: 12,
  },
  dotGrid: {
    width: 36,
    height: 36,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  gridDot: {
    borderRadius: 4,
    backgroundColor: '#3B82F6',
  },
  logoText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  logoSub: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.55)',
    marginTop: 4,
  },

  // Form
  formWrap: {},
  welcomeTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 6,
  },
  welcomeSub: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.5)',
    marginBottom: 24,
  },

  // Fields
  fieldWrap: { marginBottom: 18 },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 14,
    height: 52,
  },
  inputIcon: {
    fontSize: 16,
    marginRight: 10,
    opacity: 0.6,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: '#FFFFFF',
    height: '100%',
  },
  eyeIcon: {
    fontSize: 18,
    opacity: 0.5,
  },

  // Forgot
  forgotWrap: { alignItems: 'flex-end', marginBottom: 20, marginTop: -6 },
  forgotText: { fontSize: 13, fontWeight: '600', color: '#fff' },

  // Login button
  loginBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  loginBtnText: {
    fontSize: 17,
    fontWeight: '800',
    color: '#6C5CE7',
    letterSpacing: 0.3,
  },

  // Divider
  dividerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  dividerText: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.35)',
    letterSpacing: 1.5,
    marginHorizontal: 14,
  },

  // Skip button
  skipBtn: {
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 20,
  },
  skipBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.7)',
  },

  // Toggle
  toggleWrap: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  toggleText: {
    fontSize: 14,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.5)',
  },
  toggleLink: {
    fontSize: 14,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
