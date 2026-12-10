// All the JSON-file stuff lives here.
//   data/passwords.json         { "ann": { salt, hash } }     <- ONLY hashed passwords
//   data/profiles/ann.json      { name, money, level, items, perks, activePerks }
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { promisify } = require('util');
const scrypt = promisify(crypto.scrypt);

const DATA_DIR = path.join(__dirname, 'data');
const PASSWORDS_FILE = path.join(DATA_DIR, 'passwords.json');
const PROFILES_DIR = path.join(DATA_DIR, 'profiles');

// Usernames become file names, so they are strictly checked (no "../", no "__proto__").
const NAME_RULE = /^[A-Za-z][A-Za-z0-9_]{2,15}$/;
const keyOf = (username) => username.toLowerCase(); // "Ann" and "ann" are the same account
const profilePath = (key) => path.join(PROFILES_DIR, key + '.json');

async function init() {
  await fs.mkdir(PROFILES_DIR, { recursive: true });
}

async function readJson(file, fallback) {
  try {
    return JSON.parse(await fs.readFile(file, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return fallback; // file does not exist yet
    throw err;
  }
}

// write to a temp file, then rename: a crash can never leave a half-written file
async function writeJson(file, data) {
  const tmp = file + '.tmp';
  await fs.writeFile(tmp, JSON.stringify(data, null, 2));
  await fs.rename(tmp, file);
}

// Only ONE read-modify-write at a time, otherwise two players buying at the same
// moment could overwrite each other's changes.
let queue = Promise.resolve();
function locked(job) {
  const run = queue.then(job);
  queue = run.catch(() => {});
  return run;
}

// ---------------------------------------------------------------- accounts
const newProfile = (name) => ({
  name,          // the spelling the player typed
  money: 200,
  level: 1,
  items: {},     // { potion: 2 }   id -> quantity
  perks: [],     // owned perks
  activePerks: [],
});

// true = created, false = name already taken
function createAccount(username, password) {
  return locked(async () => {
    const key = keyOf(username);
    const passwords = await readJson(PASSWORDS_FILE, {});
    if (Object.hasOwn(passwords, key)) return false;

    const salt = crypto.randomBytes(16).toString('hex');   // different for every user
    const hash = (await scrypt(password, salt, 64)).toString('hex');
    passwords[key] = { salt, hash };

    await writeJson(profilePath(key), newProfile(username));
    await writeJson(PASSWORDS_FILE, passwords);
    return true;
  });
}

async function checkPassword(username, password) {
  const passwords = await readJson(PASSWORDS_FILE, {});
  const key = keyOf(username);
  if (!Object.hasOwn(passwords, key)) return false;
  const { salt, hash } = passwords[key];
  const attempt = await scrypt(password, salt, 64);
  return crypto.timingSafeEqual(attempt, Buffer.from(hash, 'hex'));
}

// ---------------------------------------------------------------- profiles
const loadProfile = (key) => readJson(profilePath(key), null);

// Change a profile safely:
//   await updateProfile(key, (p) => { p.money -= 10; });
// If your function returns a STRING it is an error message: nothing is saved.
// Returns { profile } or { error }.
function updateProfile(key, change) {
  return locked(async () => {
    const profile = await readJson(profilePath(key), null);
    if (!profile) return { error: 'Profile not found' };
    const error = change(profile);
    if (typeof error === 'string') return { error };
    await writeJson(profilePath(key), profile);
    return { profile };
  });
}

module.exports = { init, NAME_RULE, keyOf, createAccount, checkPassword, loadProfile, updateProfile };
