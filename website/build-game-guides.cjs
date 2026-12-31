const fs = require('node:fs');
const path = require('node:path');
const editorial = require('../expo/src/constants/gameEditorial.json');
const ts = require(require.resolve('typescript', { paths: [path.join(__dirname, '../expo')] }));

const origin = 'https://8playo.com';
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

// Read literal catalog data without loading React Native or executing asset imports.
function records(file, name) {
  const source = ts.createSourceFile(file, fs.readFileSync(path.join(__dirname, '../expo/src', file), 'utf8'), ts.ScriptTarget.Latest, true);
  for (const statement of source.statements.filter(ts.isVariableStatement)) {
    const declaration = statement.declarationList.declarations.find(item => item.name.getText(source) === name);
    if (!declaration) continue;
    if (!ts.isObjectLiteralExpression(declaration.initializer)) throw Error('Expected literal catalog: ' + name);
    return declaration.initializer.properties.map(entry => {
      if (!ts.isPropertyAssignment(entry) || !ts.isObjectLiteralExpression(entry.initializer)) {
        throw Error('Expected literal entry in ' + name + ': ' + entry.getText(source).slice(0, 60));
      }
      const fields = { key: entry.name.text };
      for (const field of entry.initializer.properties) {
        if (!ts.isPropertyAssignment(field)) continue;
        if (ts.isStringLiteral(field.initializer) || ts.isNumericLiteral(field.initializer)) fields[field.name.text] = field.initializer.text;
      }
      return fields;
    });
  }
  throw Error('Missing catalog: ' + name);
}

module.exports = function buildGuides(publicDir) {
  const hints = new Map(records('constants/GameHints.ts', 'GAME_HINTS').map(h => [h.key, h.tip]));
  const catalog = ['sharedGames', 'webPartyGames'].flatMap(name => records('models/AppModels.ts', name));
  if (new Set(catalog.map(game => game.id)).size !== hints.size || catalog.length !== hints.size) {
    throw Error('Web game list and guides must match one-to-one');
  }
  const coverDir = path.join(publicDir, 'assets/assets/images/covers');
  const covers = fs.readdirSync(coverDir);
  const games = catalog.map(game => {
    const slug = game.id.replaceAll('_', '-');
    const cover = covers.find(file => file.startsWith(slug + '.') && file.endsWith('.webp'));
    if (!hints.has(game.id) || !game.name || !game.shortDescription || !game.minPlayers || !game.maxPlayers || !cover) throw Error('Incomplete guide: ' + slug);
    const image = '/assets/assets/images/covers/' + cover;
    return { ...game, image, url: '/games/' + (slug === 'spin-bottle' ? 'truth-or-dare' : slug) };
  });
  const byId = new Map(games.map(game => [game.id, game]));
  const host = '/games/host-a-game-night';
  if (Object.keys(editorial).length !== games.length) throw Error('Every game needs its own guide');
  function link(id) {
    const game = byId.get(id);
    if (!game) throw Error('Unknown game in public guide: ' + id);
    return `<a href="${game.url}">${escape(game.name)}</a>`;
  }
  function players(game) {
    return (game.minPlayers === game.maxPlayers ? game.minPlayers : game.minPlayers + '–' + game.maxPlayers) + ' players';
  }

  const style = fs.readFileSync(path.join(__dirname, 'game-guides.css'), 'utf8');
  function page(url, title, description, content, image = '/8playo-install-icon.png') {
    const navLink = (href, name) => `<a href="${href}"${url === href ? ' aria-current="page"' : ''}>${name}</a>`;
    const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escape(title)}</title>
  <meta name="description" content="${escape(description)}">
  <link rel="canonical" href="${origin + url}">
  <meta property="og:title" content="${escape(title)}">
  <meta property="og:description" content="${escape(description)}">
  <meta property="og:image" content="${origin + image}">
  <style>${style}</style>
</head>
<body>
  <header>
    <a href="/"><img src="/8playo-logo.png" alt="8Playo home"></a>
    <nav aria-label="Guides">
      ${navLink('/games', 'Game library')}
      ${navLink(host, 'Host a game night')}
    </nav>
  </header>
  <main>${content}</main>
  <footer>
    <a href="/">Open 8Playo</a>
    <nav aria-label="Help and policies">
      <a href="/support">Support</a>
      <a href="/privacy">Privacy</a>
      <a href="/terms">Terms</a>
    </nav>
  </footer>
</body>
</html>`;
    const filename = path.join(publicDir, url + '.html');
    fs.mkdirSync(path.dirname(filename), { recursive: true });
    fs.writeFileSync(filename, html);
  }

  const intro = 'Find a party game to play with friends on one phone. Browse the rules, walk through a sample turn and learn how to keep score.';
  page('/games', 'Party Game Rules and Games to Play with Friends | 8Playo', intro, `
    <div class="intro">
      <p class="label">8Playo game library</p>
      <h1>Party games to play with friends</h1>
      <p>${intro}</p>
    </div>
    <aside class="example">
      <h2>What fits your table?</h2>
      <p>Two friends with a quiet room can try ${link('reverse_singing')}. For a noisy crowd, try ${link('memory_grid')}.
        If you want everyone talking, give ${link('imposter')} a spin.
        Our <a href="${host}">game night guide</a> has plans for different group sizes, from two friends to a full room.</p>
    </aside>
    <h2>All ${games.length} games</h2>
    <div class="cards">${games.map(g => `
      <a href="${g.url}">
        <img loading="lazy" src="${g.image}" alt="">
        <strong>${escape(g.name)}</strong>
        <span>${players(g)}</span>
      </a>`).join('')}
    </div>`);

  page(host, 'How to Host a Game Night With One Phone | 8Playo',
    'Pick a game for your group size, plan an opening round and learn how to share one phone without giving away hidden roles.', `
    <article class="reading">
      <div class="intro">
        <p class="label">The host’s guide</p>
        <h1>How to host a game night with one phone</h1>
        <p>Before picking a game, look around the table. How many people can reach the screen? Can everyone hear a quiet voice? Is anyone still on the way? Those answers matter more than how many games you have lined up.</p>
      </div>
      <h2>While people arrive</h2>
      <p>Leave a phone on the table with ${link('reaction_time')} open. Let each person try a turn and keep the fastest valid time on a scrap of paper. A late arrival can take a turn without interrupting a story or finding out a secret role. When the group settles, count the players and switch games.</p>
      <h2>Two people</h2>
      <p>Start with ${link('mind_sync')} and see how many answers you can get in common. Then switch from guessing what the other person thinks to copying what they sound like. In ${link('reverse_singing')}, take turns recording an everyday phrase and imitating it backwards. In a crowded café, replace the recording round with ${link('color_match')} and compare which shades fooled you.</p>
      <h2>Three to five people</h2>
      <p>Try ${link('draw_rush')} with the artist seated at one end of the table. After the reveal, ask which part of the sketch gave the answer away. Once everyone has drawn, use that same eye for detail in ${link('pass_guess')}. Look for turns of phrase that help you match a reply to its author. Save the discussion until all guesses are in.</p>
      <h2>Six to twelve people</h2>
      <p>Start with ${link('wrong_answers_only')}. Let the previous player read for the next one to keep handoffs quick. Then try ${link('secret_mission')}. Put the phone face down between private turns, wait for everyone to learn their task and start a conversation about a real shared memory. Save time for each player to explain the moment they tried to pull off their mission.</p>
      <h2>Thirteen to thirty people</h2>
      <p>Choose ${link('imposter')} if everyone can hear one another. In discussion mode, go around the room in seating order with one short clue per person. At twenty people, even fifteen seconds each adds up to five minutes before discussion or voting. If that feels long, split the group into smaller tables and take turns with the phone. A waiting table can plan a new drawing prompt for the next break.</p>
      <aside class="example">
        <h2>A handoff that keeps secrets</h2>
        <p>Have the reader angle the screen away, hide the word or mission and call the next name. The next player should see their name before touching anything. If the secret is accidentally shown to the whole room, start a fresh round while everyone is still together.</p>
      </aside>
      <h2>When the room changes</h2>
      <p>If background music gets louder, switch from ${link('sound_match')} to ${link('eye_sight')}. If everyone wants to take part at once, lay the phone flat for ${link('finger_count')}. Try a practice countdown first. That game takes up to ten players, but some phones register fewer simultaneous touches.</p>
      <h2>End on a shared result</h2>
      <p>Let each person nominate a favorite moment, then give the group one last cooperative challenge. In a group of up to twelve, try to beat your opening ${link('mind_sync')} score or set a target before playing. A tie in a different game can stand. A rematch gives you an easy opener for next time.</p>
      <a class="play" href="/games">Browse all game rules</a>
    </article>`);

  for (const g of games) {
    const guide = editorial[g.id];
    if (!guide?.lead || !guide.example || !guide.tipTitle || !guide.tip || !guide.next) throw Error('Missing editorial: ' + g.id);
    const steps = guide.steps ?? hints.get(g.id).split('|').map(step => step.trim());
    page(g.url, `${g.name} – How to Play | 8Playo`, guide.lead, `
      <article>
        <div class="overview intro">
          <div>
            <p class="label">${players(g)} · One phone</p>
            <h1>${escape(g.name)}</h1>
            <p>${escape(guide.lead)}</p>
            <a class="play" href="/game/${g.id}">Play ${escape(g.name)}</a>
          </div>
          <img class="hero" src="${g.image}" alt="">
        </div>
        <div class="reading">
          <h2>How to play</h2>
          <ol>${steps.map(step => '<li>' + escape(step) + '</li>').join('')}</ol>
          <section class="example">
            <h2>Example round</h2>
            <p>${escape(guide.example)}</p>
          </section>
          <h2>${escape(guide.tipTitle)}</h2>
          <p>${escape(guide.tip)}</p>
          <p>Try ${link(guide.next)} next, or <a href="${host}">choose a game for your group</a>.</p>
        </div>
      </article>`, g.image);
  }
  const urls = ['/', '/games', host, ...games.map(g => g.url), '/support', '/privacy', '/terms'];
  fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(url => '  <url><loc>' + origin + url + '</loc></url>').join('\n') + '\n</urlset>\n');
};
