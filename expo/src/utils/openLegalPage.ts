import { Alert, Linking, Platform } from 'react-native';
import { openBrowserAsync } from 'expo-web-browser';
import { AppConstants } from '../constants/AppConstants';

export async function openLegalPage(page: 'privacyPolicy' | 'termsOfService' | 'support' | 'accountDeletion') {
  const url = AppConstants.URLs[page];
  try {
    if (Platform.OS === 'web') {
      await Linking.openURL(url);
    } else {
      await openBrowserAsync(url);
    }
  } catch {
    Alert.alert('Could not open this page', url);
  }
}
