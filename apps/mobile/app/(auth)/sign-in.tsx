import AsyncStorage from '@react-native-async-storage/async-storage';
import { Link, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from '@/components/auth/InsforgeSession';
import { PreviewModeBanner } from '@/components/PreviewModeBanner';
import { IS_DEV_MODE } from '@/config/appConfig';
import type { DataError } from '@/lib/data/users';
import { tw } from '@/lib/rtl';

const REMEMBERED_EMAIL_KEY = 'remembered_email';

const ERROR_TEXT: Record<DataError, string> = {
  not_configured: 'השרת לא מוגדר',
  not_authenticated: 'לא מחובר למערכת',
  forbidden: 'הקוד שגוי או שפג תוקפו',
  invalid: 'בדקו את הדואר ואת הקוד',
  rate_limited: 'יותר מדי ניסיונות. נסו שוב מאוחר יותר',
  unavailable: 'לא ניתן להשלים את הפעולה כרגע',
};

export default function SignInScreen() {
  const { sendCode, verifyCode } = useSession();
  const router = useRouter();
  const { preview } = useLocalSearchParams<{ preview?: string }>();
  const isPreviewMode = IS_DEV_MODE && preview === 'true';
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberedEmailLoading, setRememberedEmailLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(REMEMBERED_EMAIL_KEY)
      .then((value) => {
        if (value) {
          setEmail(value);
        }
      })
      .catch(() => {
        // A missing remembered email still leaves the form usable.
      })
      .finally(() => {
        setRememberedEmailLoading(false);
      });
  }, []);

  const onPress = async () => {
    if (isPreviewMode) {
      return;
    }
    setLoading(true);
    let failure: DataError | null;
    try {
      failure = sent
        ? await verifyCode({ email, code })
        : await sendCode(email);
    } catch {
      failure = 'unavailable';
    } finally {
      setLoading(false);
    }
    if (failure) {
      Alert.alert('שגיאה', ERROR_TEXT[failure]);
      return;
    }
    if (!sent) {
      try {
        await AsyncStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim());
      } catch {
        // Remembering the address is optional. The code step still opens.
      }
      setSent(true);
      return;
    }
    router.replace('/(authenticated)');
  };

  const resendCode = async () => {
    if (isPreviewMode) {
      return;
    }
    setLoading(true);
    try {
      const failure = await sendCode(email);
      if (failure) {
        Alert.alert('שגיאה', ERROR_TEXT[failure]);
        return;
      }
      setCode('');
    } catch {
      Alert.alert('שגיאה', ERROR_TEXT.unavailable);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-[#f2efe8]">
      <View className="border-b-[3px] border-[#111111] px-6 pb-3 pt-3">
        <Text className="text-center font-serif text-3xl text-[#111111]">
          OmniAgent
        </Text>
        <Text
          className={`text-xs uppercase tracking-[3px] text-[#6b6b6b] ${tw.textStart}`}
        >
          גיליון א׳ · כניסה
        </Text>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1"
      >
        <ScrollView
          contentContainerClassName="grow"
          keyboardShouldPersistTaps="handled"
        >
          <View className="mx-5 my-8 flex-1 rounded-[20px] border border-[#11111124] bg-[#fbfaf7] px-6 py-8 shadow-lg">
            {isPreviewMode ? <PreviewModeBanner /> : null}
            <Text
              className={`mb-3 font-serif text-4xl text-[#111111] ${tw.textStart}`}
            >
              {sent ? 'הקוד בדרך אליכם.' : 'התחברות ל־OmniAgent.'}
            </Text>
            <Text className={`mb-6 leading-6 text-[#4a4a4a] ${tw.textStart}`}>
              {sent
                ? `הזינו את שש הספרות ששלחנו אל ${email}.`
                : 'קוד חד־פעמי לדואר האלקטרוני. בלי סיסמה.'}
            </Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              editable={!sent}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="דואר אלקטרוני"
              placeholderTextColor="#71717a"
              className="mb-4 rounded-xl border border-[#11111124] bg-white px-4 py-3 text-[#111111]"
              accessibilityLabel="דואר אלקטרוני"
            />
            {sent ? (
              <TextInput
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                maxLength={6}
                placeholder="000000"
                placeholderTextColor="#71717a"
                className="mb-4 rounded-xl border border-[#11111124] bg-white px-4 py-3 text-center text-2xl tracking-[8px] text-[#111111]"
                accessibilityLabel="קוד"
              />
            ) : null}
            <Pressable
              onPress={() => void onPress()}
              disabled={loading || rememberedEmailLoading}
              accessibilityRole="button"
              accessibilityLabel={sent ? 'התחברות' : 'שליחת קוד'}
              className="rounded-full bg-[#111111] px-4 py-3"
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-center font-bold text-white">
                  {sent ? 'התחברות' : 'שלחו קוד'}
                </Text>
              )}
            </Pressable>
            {sent ? (
              <View className="mt-4 flex-row justify-center gap-6">
                <Pressable
                  onPress={() => void resendCode()}
                  disabled={loading}
                  accessibilityRole="button"
                  accessibilityLabel="שליחת קוד מחדש"
                >
                  <Text className="text-[#a3445f] underline">
                    שלחו קוד מחדש
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setSent(false);
                    setCode('');
                  }}
                  disabled={loading}
                  accessibilityRole="button"
                  accessibilityLabel="שינוי דואר אלקטרוני"
                >
                  <Text className="text-[#a3445f] underline">
                    שנו דואר אלקטרוני
                  </Text>
                </Pressable>
              </View>
            ) : null}
            <Link
              href="/(auth)/sign-up"
              className="mt-6 text-center text-[#a3445f] underline"
            >
              אין חשבון? להרשמה
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
