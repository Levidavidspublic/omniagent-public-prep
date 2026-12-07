import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import '../global.css';

import { InsforgeSessionProvider } from '@/components/auth/InsforgeSession';
import { RevenueCatProvider } from '@/contexts/RevenueCatContext';
import { bootstrapRTL } from '@/lib/rtlBootstrap';

export default function RootLayout() {
  useEffect(() => {
    bootstrapRTL().catch(() => {
      // Bootstrap reloads the app when the direction has to change.
    });
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="light" translucent={false} backgroundColor="#0a0a0a" />
      <InsforgeSessionProvider>
        <RevenueCatProvider>
          <Slot />
        </RevenueCatProvider>
      </InsforgeSessionProvider>
    </SafeAreaProvider>
  );
}
