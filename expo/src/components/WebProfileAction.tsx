import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WebDesign } from '@/src/theme/WebDesign';

type Props = {
  icon: React.ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  testID: string;
  invite?: boolean;
  disabled?: boolean;
  button?: boolean;
  last?: boolean;
};

export function WebProfileAction({ icon, label, onPress, testID, invite, disabled, button, last }: Props) {
  return (
    <TouchableOpacity testID={testID} disabled={disabled} accessibilityLabel={label}
      accessibilityRole={invite || button ? 'button' : 'link'}
      onPress={onPress} style={[styles.row, !last && !invite && styles.line, invite && styles.invite]}>
      <View style={invite && styles.icon}>
        <Ionicons name={icon} size={20} color={invite ? '#FF87A5' : WebDesign.accent} />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Ionicons name="chevron-forward" size={18} color="#B8BED3" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: WebDesign.touchSize, flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 12 },
  line: { borderBottomColor: WebDesign.panel.borderColor, borderBottomWidth: 1 },
  invite: { paddingHorizontal: 16, paddingVertical: 12, ...WebDesign.panel, backgroundColor: '#281B30', borderColor: '#60314C' },
  icon: { backgroundColor: '#4C223D', borderRadius: 12, width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, fontSize: 15, fontWeight: '600', color: 'white' },
});
