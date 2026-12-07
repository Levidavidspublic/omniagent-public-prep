import { Redirect, Slot, useLocalSearchParams, useSegments } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSession } from '@/components/auth/InsforgeSession';
import { IS_DEV_MODE } from '@/config/appConfig';

export default function AuthRoutesLayout() {
  const { error, ready, retry, signedIn } = useSession();
  const segments = useSegments();
  const { preview } = useLocalSearchParams<{ preview?: string }>();

  if (!ready) {
    return null;
  }

  if (error === 'unavailable') {
    return (
      <View className="flex-1 items-center justify-center bg-black px-8">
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

  const isPreviewMode = IS_DEV_MODE && preview === 'true';
  const segmentStrings = segments as string[];
  const isPaywallRoute = segmentStrings.includes('paywall');
  const isAllowedForAuthenticated = isPaywallRoute || isPreviewMode;

  if (signedIn && !isAllowedForAuthenticated) {
    return <Redirect href="/(authenticated)" />;
  }

  return <Slot />;
}
