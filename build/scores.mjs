// Arcade high scores, from your own machine (not shipped with the site).
//
//   npm run scores                 list the top 20
//   npm run scores -- rm <id>      delete one (asks for the stray password)
//   npm run scores -- --game <g>   another game's table (default: larmor)
//
// Reads are public. Deleting signs in as stray, the only account the
// Firestore rules let delete a score. Set STRAY_PASS to skip the prompt.

const API_KEY = 'AIzaSyCEayTpMNXkPMF_iP1hsi4dv0dqWckoHY0';
const PROJECT = 'stray-signals';
const STRAY_EMAIL = 'stray@straysignals.dev';
const DOCS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;

const args = process.argv.slice(2);
let game = 'larmor';
const gi = args.indexOf('--game');
if (gi !== -1) { game = args[gi + 1]; args.splice(gi, 2); }
if (!/^[a-z0-9_-]+$/i.test(game || '')) fail('bad game name');
const collection = `${game}_scores`;

function fail(msg) { console.error(`scores: ${msg}`); process.exit(1); }

async function topScores(n) {
  const res = await fetch(`${DOCS}:runQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: collection }],
      orderBy: [{ field: { fieldPath: 'score' }, direction: 'DESCENDING' }],
      limit: n,
    } }),
  });
  if (!res.ok) fail(`could not read scores (${res.status}): ${await res.text()}`);
  return (await res.json())
    .filter((r) => r.document)
    .map(({ document: d }) => ({
      id: d.name.split('/').pop(),
      initials: d.fields.initials?.stringValue ?? '???',
      score: Number(d.fields.score?.integerValue ?? 0),
      when: d.fields.createdAt?.timestampValue?.slice(0, 10) ?? '',
    }));
}

function askHidden(prompt) {
  return new Promise((resolve) => {
    const { stdin, stdout } = process;
    if (!stdin.isTTY) fail('no terminal to ask for the password; set STRAY_PASS');
    stdout.write(prompt);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    let pass = '';
    stdin.on('data', function onData(ch) {
      if (ch === '\r' || ch === '\n') {
        stdin.setRawMode(false); stdin.pause(); stdin.off('data', onData);
        stdout.write('\n');
        resolve(pass);
      } else if (ch === '\u0003') {
        stdout.write('\n'); process.exit(130);
      } else if (ch === '\u007f') {
        pass = pass.slice(0, -1);
      } else {
        pass += ch;
      }
    });
  });
}

async function signIn() {
  const password = process.env.STRAY_PASS || await askHidden('stray password: ');
  const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${API_KEY}`, {
    method: 'POST',
    // the API key only accepts requests from the site, so send the site's address
    headers: { 'Content-Type': 'application/json', Referer: 'https://straysignals.dev/' },
    body: JSON.stringify({ email: STRAY_EMAIL, password, returnSecureToken: true }),
  });
  if (!res.ok) fail('sign-in failed. wrong password?');
  return (await res.json()).idToken;
}

function print(rows) {
  if (!rows.length) return console.log('no scores yet.');
  rows.forEach((r, i) => console.log(
    `${String(i + 1).padStart(3)}. ${r.initials}  ${String(r.score).padStart(6)}  ${r.when}  ${r.id}`));
}

if (args[0] === 'rm') {
  const want = args[1];
  if (!want) fail('usage: npm run scores -- rm <id>');
  const rows = await topScores(100);
  const hit = rows.find((r) => r.id === want) ?? rows.find((r) => r.id.toLowerCase() === want.toLowerCase());
  if (!hit) fail(`no score with id "${want}" in the top 100.`);
  const token = await signIn();
  const res = await fetch(`${DOCS}/${collection}/${hit.id}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) fail(`delete failed (${res.status}): ${await res.text()}`);
  console.log(`deleted ${hit.initials} ${hit.score} (${hit.id})`);
} else if (args.length) {
  fail('usage: npm run scores  |  npm run scores -- rm <id>');
} else {
  print(await topScores(20));
}
