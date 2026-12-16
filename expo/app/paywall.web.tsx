import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';

// A direct visit to a retired modal already mounts the library underneath.
// Reuse that route so the tab bar and all sixteen covers are mounted once.
export default function LegacyStoreLink() {
  const router = useRouter();
  useFocusEffect(useCallback(() => {
    router.dismissTo('/(tabs)');
  }, [router]));
  return null;
}
