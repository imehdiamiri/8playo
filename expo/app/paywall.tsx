import { Redirect } from 'expo-router';

// Old bookmarks should return to the free game catalog.
export default function LegacyStoreLink() {
  return <Redirect href="/" />;
}
