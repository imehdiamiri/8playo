import React from 'react';
import { Alert } from 'react-native';
import { ReportUserSheet } from '../components/ReportUserSheet';
import { moderationService } from '../services/ModerationService';
const { create, act } = require('react-test-renderer');
(globalThis as any).IS_REACT_ACT_ENVIRONMENT = true;

jest.mock('react-native', () => ({
  Alert: { alert: jest.fn() }, Platform: { OS: 'ios' },
  ScrollView: 'ScrollView', Modal: 'Modal', KeyboardAvoidingView: 'KeyboardAvoidingView',
  TouchableOpacity: 'TouchableOpacity', Text: 'Text', View: 'View', TextInput: 'TextInput',
  ActivityIndicator: 'ActivityIndicator', StyleSheet: { create: (styles: unknown) => styles },
}));
jest.mock('@expo/vector-icons', () => ({ Ionicons: 'Ionicons' }));
jest.mock('../lib/firebase', () => ({ auth: { currentUser: { uid: 'observer' } } }));
jest.mock('../theme/Colors', () => ({ Colors: {} }));
jest.mock('../services/ModerationService', () => ({
  moderationService: { reportUser: jest.fn(), blockUser: jest.fn() },
  ReportReasonLabels: { spam: 'Spam' },
}));
jest.mock('../components/ToastOverlay', () => ({ showToast: { success: jest.fn() } }));
const close = jest.fn();
const blocked = jest.fn();
let sheet: any;
const button = (testID: string) => sheet.root.findByProps({ testID }).props;
beforeEach(async () => {
  jest.clearAllMocks();
  await act(async () => {
    sheet = create(<ReportUserSheet visible targetUid="player" onBlocked={blocked} onClose={close} />);
  });
  await act(async () => button('reason-spam').onPress());
});
afterEach(async () => { await act(async () => sheet.unmount()); });

test('direct blocking still works after a failed report and needs confirmation', async () => {
  jest.mocked(moderationService.reportUser).mockRejectedValueOnce(new Error('Offline'));
  await act(async () => button('send-report').onPress());
  expect(close).not.toHaveBeenCalled();
  await act(async () => button('block-player').onPress());
  expect(moderationService.blockUser).not.toHaveBeenCalled();
  const buttons = jest.mocked(Alert.alert).mock.calls[0][2]!;
  await act(async () => buttons[1].onPress?.());
  expect(moderationService.reportUser).toHaveBeenCalledTimes(1);
  expect(moderationService.blockUser).toHaveBeenCalledWith('player');
  expect(blocked).toHaveBeenCalledWith('player');
  expect(close).toHaveBeenCalledTimes(1);
});

test('retrying only submits the failed block, without sending a second report', async () => {
  jest.mocked(moderationService.blockUser).mockRejectedValueOnce(new Error('Offline'));
  await act(async () => { button('send-report').onPress(); button('send-report').onPress(); });
  expect(close).not.toHaveBeenCalled();
  await act(async () => button('send-report').onPress());
  expect(moderationService.reportUser).toHaveBeenCalledTimes(1);
  expect(moderationService.blockUser).toHaveBeenCalledTimes(2);
  expect(close).toHaveBeenCalledTimes(1);
});
