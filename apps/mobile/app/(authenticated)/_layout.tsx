import { Redirect, Tabs, useRootNavigationState } from 'expo-router';
import { BookOpen, MessageCircle, Settings, Users } from 'lucide-react-native';
import {
  ActivityIndicator,
  I18nManager,
  Pressable,
  Text,
  View,
} from 'react-native';
import { useSession } from '@/components/auth/InsforgeSession';
import { PAYMENT_SYSTEM_ENABLED } from '@/config/appConfig';
import { useRevenueCat } from '@/contexts/RevenueCatContext';
import { IS_RTL } from '@/lib/rtl';

export default function AuthenticatedLayout() {
  const { error, ready, retry, signedIn } = useSession();
  const isAuthenticated = signedIn;
  const isLoading = !ready;
  const { isPremium, isLoading: isRevenueCatLoading } = useRevenueCat(); // בדיקת סטטוס פרימיום
  const navigationState = useRootNavigationState();

  // המתנה לטעינת הניווט (מונע שגיאות בטעינה ראשונית)
  if (!navigationState?.key) {
    return (
      <View className="flex-1 bg-black items-center justify-center">
        <ActivityIndicator size="large" color="#4fc3f7" />
      </View>
    );
  }

  // מסך טעינה בזמן בדיקת האימות או RevenueCat
  if (isLoading || isRevenueCatLoading) {
    return (
      <View className="flex-1 bg-black items-center justify-center">
        <ActivityIndicator size="large" color="#4fc3f7" />
      </View>
    );
  }

  if (error === 'unavailable') {
    return (
      <View className="flex-1 bg-black items-center justify-center px-8">
        <Text className="mb-4 text-center text-white">
          לא ניתן לבדוק את החיבור כרגע.
        </Text>
        <Pressable
          accessible={true}
          accessibilityLabel="בדיקה מחדש של החיבור"
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => void retry()}
          className="min-h-12 min-w-12 items-center justify-center rounded-xl bg-orange-600 px-5 py-3"
        >
          <Text className="font-bold text-white">נסו שוב</Text>
        </Pressable>
      </View>
    );
  }

  // הפניה לדף התחברות אם המשתמש לא מחובר
  if (!isAuthenticated) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  // הפניה ל-Paywall אם מערכת התשלומים פעילה והמשתמש לא פרימיום
  if (PAYMENT_SYSTEM_ENABLED && !isPremium) {
    return <Redirect href="/(auth)/paywall" />;
  }

  // הגדרת הטאבים בסדר לוגי (בית ראשון, ואז עמודים, ולבסוף הגדרות)
  const tabs = [
    { name: 'index', title: 'Chat', icon: MessageCircle },
    { name: 'page1', title: 'Personas', icon: Users },
    { name: 'page2', title: 'Research', icon: BookOpen },
    { name: 'settings', title: 'Settings', icon: Settings },
  ];

  // אסטרטגיית סידור טאבים היברידית ל-RTL (ראה docs/rtl-knowhow.md):
  //
  // Native RTL (I18nManager.isRTL):
  // - true ב-Dev Builds ו-Production (התוסף expo-localization עובד)
  // - false ב-Expo Go (התוסף לא עובד)
  //
  // כאשר RTL טבעי (Native) מופעל, ה-Tab Bar הופך את הסדר אוטומטית
  // (הפריט הראשון מופיע בימין). לכן שומרים על סדר רגיל.
  //
  // כאשר RTL טבעי לא מופעל (Expo Go), אנחנו הופכים ידנית את המערך
  // כדי לקבל מראה RTL (ימין לשמאל).
  const isNativeRTLEnabled = I18nManager.isRTL === true;

  // קביעת סדר הטאבים בהתאם לסביבה
  const orderedTabs = isNativeRTLEnabled
    ? tabs // Native RTL הופך אוטומטית - שומרים על סדר רגיל
    : IS_RTL
      ? [...tabs].reverse() // הופכים ידנית עבור Expo Go
      : tabs; // LTR - שומרים על סדר רגיל

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#a3445f',
        tabBarInactiveTintColor: '#6b6b6b',
        tabBarStyle: {
          backgroundColor: '#fbfaf7',
          borderTopColor: 'rgba(17,17,17,.14)',
        },
      }}
    >
      {orderedTabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarIcon: ({ color, size }: { color: string; size: number }) => (
              <tab.icon size={size} color={color} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
