import React, { useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  TextInput,
  Platform,
  Alert,
  KeyboardAvoidingView,
  Linking,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  moderationService,
  ReportReason,
  ReportReasonLabels,
} from '../services/ModerationService';
import { showToast } from './ToastOverlay';
import { auth } from '../lib/firebase';
import { Colors } from '../theme/Colors';

interface Props {
  visible: boolean;
  targetUid: string;
  targetName?: string;
  onClose: () => void;
  /** Block + report in one go. Defaults to true. */
  alsoBlock?: boolean;
  onBlocked?: (uid: string) => void;
  roomNotice?: string;
}

const REASONS: ReportReason[] = [
  'harassment',
  'hate_speech',
  'sexual_content',
  'spam',
  'cheating',
  'underage',
  'other',
];

/**
 * ReportUserSheet — App-Store-required UGC report flow.
 *
 * Submits to the `reportUser` Cloud Function which records the report,
 * deduplicates per (reporter, target, day) pair, and (when `alsoBlock` is
 * true) hides the target from the reporter's social surfaces.
 */
export function ReportUserSheet({ visible, targetUid, targetName, onClose, alsoBlock = true, onBlocked, roomNotice }: Props) {
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [context, setContext] = useState('');
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const [reportSent, setReportSent] = useState(false);

  const [owner] = useState(() => auth.currentUser?.uid);
  const [error, setError] = useState('');
  const submit = async (blockOnly = false) => {
    if ((!reason && !blockOnly) || submitting.current || !owner || owner !== auth.currentUser?.uid) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      if (!blockOnly && !reportSent && reason) {
        await moderationService.reportUser(targetUid, reason, context);
        if (owner !== auth.currentUser?.uid) return;
        setReportSent(true);
      }
      if (alsoBlock || blockOnly) {
        try {
          await moderationService.blockUser(targetUid);
        } catch {
          setError((blockOnly ? '' : 'Report sent. ') + 'Could not block this player. Try again.');
          return;
        }
        if (owner !== auth.currentUser?.uid) return;
        onBlocked?.(targetUid);
      }
      showToast.success(blockOnly ? 'Player blocked.' : alsoBlock ? 'Report sent and user blocked.' : 'Report sent.');
      setReason(null);
      setContext('');
      onClose();
    } catch {
      setError('Report could not be sent. Try again or block this player separately.');
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  };

  const submitLabel = reportSent ? 'Retry Block' : alsoBlock ? 'Report & Block' : 'Submit Report';
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={busy ? undefined : onClose}>
      <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView style={styles.sheet} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.handle} />
          <Text style={styles.title}>{targetName ? `@${targetName}` : 'Player safety'}</Text>
          <Text style={styles.subtitle}>
            Blocking removes the friendship and prevents new requests. You can unblock in Friends → Online.
            {roomNotice ? ' ' + roomNotice : ''}
          </Text>
          {!reportSent && <TouchableOpacity testID="block-player" accessibilityRole="button" style={styles.cancelBtn} disabled={busy}
            onPress={() => Alert.alert('Block this player?', 'No report will be sent.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Block', style: 'destructive', onPress: () => void submit(true) },
            ])}>
            <Text style={styles.cancelText}>Block without reporting</Text>
          </TouchableOpacity>}
          {!!error && <Text accessibilityRole="alert" style={{ color: '#FFB4A8' }}>{error}</Text>}
          <Text style={styles.cancelText}>Report a problem</Text>

          <View style={styles.reasonList}>
            {REASONS.map((r) => {
              const active = reason === r;
              return (
                <TouchableOpacity
                  key={r}
                  testID={`reason-${r}`}
                  style={[styles.reasonRow, active && styles.reasonRowActive]}
                  disabled={reportSent || busy}
                  onPress={() => setReason(r)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                >
                  <Ionicons
                    name={active ? 'radio-button-on' : 'radio-button-off'}
                    size={18}
                    color={active ? Colors.red : Colors.secondary}
                  />
                  <Text style={styles.reasonLabel}>{ReportReasonLabels[r]}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TextInput
            style={styles.input}
            editable={!reportSent && !busy}
            value={context}
            onChangeText={setContext}
            placeholder="Add context (optional)"
            accessibilityLabel="Additional report details"
            placeholderTextColor={Colors.tertiary}
            multiline
            maxLength={500}
          />

          <View style={styles.actions}>
            <TouchableOpacity accessibilityRole="button" style={styles.cancelBtn} onPress={onClose} disabled={busy}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.submitBtn, (!reason || busy) && styles.submitBtnDisabled]}
              accessibilityRole="button"
              testID="send-report"
              onPress={() => void submit()}
              disabled={!reason || busy}
            >
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>{submitLabel}</Text>}
            </TouchableOpacity>
          </View>
          <TouchableOpacity accessibilityRole="link" style={styles.cancelBtn}
            onPress={() => Linking.openURL('mailto:info@digiget.com?subject=8Playo%20support').catch(() =>
              Alert.alert('Contact support', 'Email info@digiget.com for help.'))}>
            <Text style={styles.cancelText}>Contact support · info@digiget.com</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  sheet: {
    flexGrow: 0, width: '100%', maxWidth: 550, maxHeight: '94%', alignSelf: 'center',
    backgroundColor: '#15151B',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  content: {
    padding: 20,
    paddingBottom: Platform.OS === 'ios' ? 36 : 20,
    gap: 12,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.2)',
    marginBottom: 4,
  },
  title: { color: '#fff', fontSize: 20, fontWeight: '800' },
  subtitle: { color: 'rgba(255,255,255,0.6)', fontSize: 13, lineHeight: 18 },
  reasonList: { gap: 4, marginTop: 4 },
  reasonRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  reasonRowActive: { backgroundColor: 'rgba(255,59,48,0.12)' },
  reasonLabel: { color: '#fff', fontSize: 15 },
  input: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 12,
    color: '#fff',
    minHeight: 70,
    textAlignVertical: 'top',
  },
  actions: { flexDirection: 'row', gap: 10, marginTop: 8 },
  cancelBtn: {
    flex: 1, paddingVertical: 14, borderRadius: 14,
    alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.06)',
  },
  cancelText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  submitBtn: {
    flex: 1.4, paddingVertical: 14, borderRadius: 14,
    alignItems: 'center', backgroundColor: Colors.red,
  },
  submitBtnDisabled: { opacity: 0.4 },
  submitText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
