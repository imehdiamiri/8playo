const React = require('react');
const {create, act} = require('react-test-renderer');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
jest.mock('react-native-svg', () => ({ __esModule: true, default: 'Svg', Path: 'Path', Defs: 'Defs', LinearGradient: 'Gradient', Stop: 'Stop', G: 'G' }));
jest.mock('react-native', () => ({
  View:'View', Text:'Text', Pressable:'Pressable', ScrollView:'ScrollView', TouchableOpacity:'TouchableOpacity',
  Platform:{OS:'web',select:s=>s.default}, StyleSheet:{create:s=>s}, Share:{ share:jest.fn() },
  useWindowDimensions:()=>({width:320,height:568,fontScale:1}),
  Dimensions:{get:()=>({width:320,height:568})},
}));
jest.mock('react-native-reanimated', () => ({
  __esModule:true, default:{View:'AnimatedView'}, useSharedValue:v=>React.useRef({value:v}).current,
  useAnimatedStyle:()=>({}), withTiming:v=>v, withRepeat:v=>v, withSequence:v=>v, cancelAnimation:()=>{},
  Easing:{linear:null,inOut:v=>v,out:v=>v,back:v=>v},
}));
jest.mock('expo-linear-gradient',()=>({LinearGradient:'Gradient'}));
jest.mock('@/components/ui/icon-symbol',()=>({IconSymbol:'Icon'}));
jest.mock('@/src/components/games/MatchStudio',()=>({MatchStudio:'Studio'}));
jest.mock('@/src/components/games/GameControls',()=>({
  GameActionButton:'Action', GameControlCard:'Control', GameSlider:'Slider', MatchPreview:'Preview', MatchShare:'MatchShare',
}));
jest.mock('@/src/components/games/SharedGameComponents',()=>({GamePassPhoneView:'Ready'}));
jest.mock('@/src/contexts/GameSkipContext',()=>({useRegisterSkip:()=>()=>{}}));
jest.mock('@/src/utils/safeHaptics',()=>({notificationAsync:()=>{},impactAsync:()=>{},selectionAsync:()=>{},NotificationFeedbackType:{},ImpactFeedbackStyle:{}}));
jest.mock('@/src/services/AudioManager',()=>({AudioManager:{play:jest.fn(),stopWebEffects:jest.fn()}}));
jest.mock('@/src/services/GameAudio',()=>({Audio:{}}));
jest.mock('@/src/utils/platform',()=>({isWeb:true}));
jest.mock('@/src/store/useSettingsStore',()=>({useSettingsStore:{getState:()=>({isSoundEnabled:false})}}));
jest.mock('@/src/utils/browserMediaAdapter',()=>({playWebTone:jest.fn()}));

const {ColorMatchSession} = require('../components/games/ColorMatchSession');
const {SoundMatchSession} = require('../components/games/SoundMatchSession');
const {ResultsScoreboard} = require('../components/games/ResultsScoreboard');
const {playWebTone} = require('../utils/browserMediaAdapter');

const session = {players:[{id:'1',displayName:'Alice'}],maxRounds:1};
let screen;
async function mount(Component, props={session}) {await act(async()=>{screen=create(React.createElement(Component,props));});}
const byId = testID => screen.root.findByProps({testID});
const press = async id => act(async()=>byId(id).props.onPress());
function expectCompactSoloResult(game) {
  const result = JSON.stringify(screen.toJSON());
  expect(result).not.toContain(' · Result');
  expect(result).not.toMatch(/[👍✨🔥😢]/u);
  expect(result).toContain('Play Again');
  expect(byId(game + '-match-continue-button').props.style).toContainEqual(
    expect.objectContaining({marginTop:0, height:'auto'})
  );
}
const ready = async () => act(async()=>screen.root.findByType('Ready').props.onReady());
beforeEach(()=>{jest.useFakeTimers();jest.spyOn(Math,'random').mockReturnValue(.25);});
afterEach(async()=>{if(screen)await act(async()=>screen.unmount());jest.restoreAllMocks();jest.useRealTimers();});

test('a solo color match returns to a new target without a one-person standings screen',async()=>{
  await mount(ColorMatchSession);
  await ready();
  const first = JSON.stringify(screen.toJSON());
  await act(async()=>jest.advanceTimersByTime(4000));
  await press('color-match-submit-button');
  expect(screen.root.findByType('MatchShare').props.game).toBe('Color Match');
  expectCompactSoloResult('color');
  await press('color-match-continue-button');
  await ready();
  expect(JSON.stringify(screen.toJSON())).not.toEqual(first);
});

test('a muted profile requires an explicit opt-in, actual playback, and supports retry',async()=>{
  await mount(SoundMatchSession);
  await ready();
  expect(playWebTone).not.toHaveBeenCalled();
  await press('sound-match-allow-tone');
  expect(byId('sound-match-ready-button').props.disabled).toBe(true);
  playWebTone.mockReturnValueOnce({ready:Promise.resolve(false),stop:jest.fn()});
  await press('sound-match-play-target-button');
  expect(byId('sound-match-ready-button').props.disabled).toBe(true);
  expect(JSON.stringify(screen.toJSON())).toContain('retry');
  playWebTone.mockReturnValue({ready:Promise.resolve(true),stop:jest.fn()});
  await press('sound-match-play-target-button');
  expect(byId('sound-match-ready-button').props.disabled).toBe(false);
  await press('sound-match-ready-button');
  const pitch = byId('sound-match-slider-track');
  expect(pitch.props.formatValue).toBeUndefined();
  await press('sound-match-freq-up-button');
  expect(playWebTone.mock.calls.at(-1)[0]).toBe(441);
  await press('sound-match-freq-down-button');
  expect(playWebTone.mock.calls.at(-1)[0]).toBe(440);
  await press('sound-match-submit-button');
  expect(JSON.stringify(screen.toJSON())).not.toMatch(/Hz/);
  await press('sound-match-replay-target');
  expect(playWebTone.mock.calls.at(-1)[0]).toBe(playWebTone.mock.calls[1][0]);
  await press('sound-match-replay-guess');
  expect(playWebTone.mock.calls.at(-1)[0]).toBe(440);
  expect(screen.root.findByType('MatchShare').props.game).toBe('Sound Match');
  expectCompactSoloResult('sound');
  await press('sound-match-continue-button');
  await ready();
  await press('sound-match-play-target-button');
  expect(playWebTone.mock.calls.at(-1)[0]).not.toBe(playWebTone.mock.calls[1][0]);
  expect(require('@/src/store/useSettingsStore').useSettingsStore.getState().isSoundEnabled).toBe(false);
});

test('equal scores share first place both on screen and in the share sheet',async()=>{
  const entries=['Alice','Bob','Chris'].map(name=>({id:name,name,primary:'100 pts',rankKey:[100]}));
  await mount(ResultsScoreboard,{entries,shareGameName:'Imposter'});
  const first = JSON.stringify(screen.toJSON());
  expect(first).toContain('JOINT WINNERS');
  await act(async()=>screen.root.findByType('TouchableOpacity').props.onPress());
  const message = require('react-native').Share.share.mock.calls[0][0].message;
  for (const {name} of entries) expect(message).toContain(name);
});

test('skipped players and failed attempts cannot win',async()=>{
  await mount(ResultsScoreboard,{entries:[
    {id:'1',name:'Alice',primary:'Skipped',isSkipped:true},
    {id:'2',name:'Bob',primary:'Skipped',unrankedReason:'Out of tries'},
  ]});
  expect(screen.root.findAllByProps({testID:'results-winner'})).toHaveLength(0);
  expect(JSON.stringify(screen.toJSON())).toContain('Out of tries');
});
