const React = require('react');
const { create, act } = require('react-test-renderer');
const { WebMemoryGrid, WebMemoryPath } = require('../components/games/WebMemoryBoard');
const { generateDeterministicMemoryGridBoard } = require('../models/CompetitiveRound');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let screen;
const tile = id => screen.root.findByProps({ 'data-testid': id });
const mount = (board, props) => act(async () => {
  const element = React.createElement(board, props);
  if (screen) screen.update(element);
  else screen = create(element);
});
afterEach(async () => {
  if (screen) await act(async () => screen.unmount());
  screen = undefined;
});

test('Grid hides every face initially and keeps all 18 matched symbols distinct on a 6×6 board', async () => {
  const tiles = generateDeterministicMemoryGridBoard(6, 6, 129);
  const props = { tiles, cols: 6, rows: 6, time: '0.0', pairs: 0, moves: 0, resolving: false, onFlip: jest.fn() };
  await mount(WebMemoryGrid, props);
  expect(screen.root.findAllByType('button')).toHaveLength(36);
  expect(screen.root.findAllByType('svg')).toHaveLength(0);
  const first = tile('memory-tile-0');
  expect(first.props['aria-label']).toBe('Hidden tile 1');
  first.props.onClick();
  expect(props.onFlip).toHaveBeenCalledWith(0);
  await mount(WebMemoryGrid, { ...props, resolving: true, tiles: tiles.map((t, i) => ({ ...t, isFlipped: i < 2 })) });
  expect(screen.root.findAllByType('svg')).toHaveLength(2);
  expect(screen.root.findAllByType('button').every(b => b.props.disabled)).toBe(true);
  await mount(WebMemoryGrid, { ...props, pairs: 18, moves: 24, tiles: tiles.map(t => ({ ...t, isMatched: true })) });
  expect(tile('memory-grid-move-count').props.children).toBe(24);
  const paths = screen.root.findByProps({className: 'mb-board'}).findAllByType('path').map(p => p.props.d);
  const history = screen.root.findByProps({className: 'mb-found'}).findAllByType('path');
  expect(history).toHaveLength(6);
  expect(history.every(symbol => paths.includes(symbol.props.d))).toBe(true);
  expect(paths).toHaveLength(36);
  expect(paths.every(Boolean)).toBe(true);
  expect(new Set(paths).size).toBe(18);
  expect(tile('memory-tile-35').props.className).toBe('mb-hit');
});

test('Path draws only consecutive links, marks all neighbors and resets the visible trail on a miss', async () => {
  const trail = [{ row: 4, col: 0 }, { row: 3, col: 0 }, { row: 3, col: 1 }, { row: 4, col: 1 }];
  const props = { size: 5, trail, goal: { row: 0, col: 4 }, total: 8, mistakes: 0, tries: 3,
    time: '0:00', player: 'Mila', failed: null, highlight: null, locked: false, onTap: jest.fn() };
  await mount(WebMemoryPath, props);
  expect(screen.root.findAllByType('button')).toHaveLength(25);
  const links = () => screen.root.findAllByType('span').filter(n => n.props.className?.startsWith('mb-link'));
  expect(links().map(l => l.props.className)).toEqual(['mb-link mb-bottom', 'mb-link mb-left', 'mb-link mb-top']);
  expect(tile('path-tile-4-0').props.disabled).toBe(true);
  expect(screen.root.findByProps({className: 'mb-head'}).children).toEqual(['3']);
  expect(tile('path-tile-4-2').children).toHaveLength(0);
  expect(tile('path-tile-4-2').props.className).toBe('mb-neighbor');
  expect(tile('path-tile-0-4').props.className).toBe('mb-special');
  tile('path-tile-4-2').props.onClick();
  expect(props.onTap).toHaveBeenCalledWith(4, 2);
  await mount(WebMemoryPath, { ...props, mistakes: 1, tries: 2, failed: '4,2', locked: true });
  expect(tile('path-mistakes').props.children).toBe(1);
  expect(tile('path-tile-4-2').props.className).toBe('mb-miss');
  expect(screen.root.findAllByType('button').every(b => b.props.disabled)).toBe(true);
  await mount(WebMemoryPath, { ...props, trail: trail.slice(0, 1), mistakes: 1, tries: 2 });
  expect(links()).toHaveLength(0);
  expect(tile('path-tile-4-1').props.className).toBe('mb-neighbor');
  expect(tile('path-tile-3-0').props.className).toBe('mb-neighbor');
  expect(screen.root.findByProps({ role: 'progressbar' }).props['aria-valuenow']).toBe(0);
});
