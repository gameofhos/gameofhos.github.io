/* Instant notifications for The Game of Ho's (Firebase Cloud Functions).
   - Someone gets a Ho, opens a present, or sings a ♪ square: everyone else gets a ping.
   - Andy sends a bonus card: everyone gets a ping.
   - Top of every hour: players whose next card is ready get a nudge.
   No pings 10 PM to 8 AM in each player's own time zone. */
const {initializeApp} = require("firebase-admin/app");
const {getFirestore} = require("firebase-admin/firestore");
const {getMessaging} = require("firebase-admin/messaging");
const {setGlobalOptions} = require("firebase-functions/v2");
const {onDocumentCreated} = require("firebase-functions/v2/firestore");
const {onSchedule} = require("firebase-functions/v2/scheduler");

initializeApp();
setGlobalOptions({region: "us-central1", maxInstances: 3, memory: "256MiB"});

const QUIET_FROM = 22, QUIET_TO = 8;
const STALE = 36 * 3600e3;
const SITE = "https://gameofhos.github.io/";
const pick = a => a[Math.floor(Math.random() * a.length)];

function localHour(tz, t) {
  try { return +new Intl.DateTimeFormat("en-US", {hour: "numeric", hourCycle: "h23", timeZone: tz || "America/Chicago"}).format(t); }
  catch (e) { return new Date(t).getUTCHours(); }
}
const quiet = (tz, t) => { const h = localHour(tz, t); return h >= QUIET_FROM || h < QUIET_TO; };

async function allTokens(db) {
  return (await db.collection("tokens").get()).docs.map(d => ({id: d.id, ...d.data()}));
}

/* Sends one message to each token; removes tokens for phones that uninstalled. */
async function send(db, messaging, list, title, body, tag) {
  if (!list.length) return 0;
  const res = await messaging.sendEach(list.map(t => ({
    token: t.id, webpush: {headers: {Urgency: "high", TTL: "1800"}, data: {title, body, tag: tag || "", url: SITE}}
  })));
  const dead = [];
  res.responses.forEach((r, i) => {
    const c = r.error && r.error.code || "";
    if (/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(c)) dead.push(list[i].id);
  });
  await Promise.all(dead.map(id => db.collection("tokens").doc(id).delete().catch(() => {})));
  return res.successCount;
}

/* What to say for each kind of event. */
function words(e) {
  const n = String(e.name || "Someone").slice(0, 30);
  if (e.type === "present") return {title: "Ho Ho Ho!", body: pick([
    `${n} got a Ho Ho Ho and is opening a present! 🎁`,
    `${n} just earned a present. Ho Ho Ho!`,
    `Present alert: ${n} hit Ho Ho Ho! 🎁`])};
  if (e.type === "ho") {
    const call = e.n === 2 ? "Ho Ho" : "Ho";
    return {title: `${n} got a ${call}!`, body: pick([
      "Ho-ly moly! Check your cards, you might be close too.",
      `${n} is on a Ho-ll. Don't fall behind!`,
      "Ho-nestly impressive. Your turn!",
      "Ho-ld onto your Santa hat!"])};
  }
  if (e.type === "sing") {
    const song = String(e.song || "a carol").slice(0, 60);
    return {title: `♪ ${n} just sang ${song}!`, body: pick([
      "Did you hear it? Mark it if it's on your card!",
      "Encore! Encore!",
      "Ho-ly harmonies! Check your cards.",
      "Somebody give them a record deal."])};
  }
  if (e.type === "sticker") return {title: `${n} shared a Ho sticker!`, body: pick([
    "Check the group text. 🎄", "Go see it in the group text!", "Bragging rights: claimed."])};
  return null;
}

/* A player did something: tell everyone else. */
exports.onEvent = onDocumentCreated("events/{id}", async ev => {
  const e = ev.data && ev.data.data(); if (!e) return;
  const w = words(e); if (!w) return;
  const db = getFirestore(), now = Date.now();
  const list = (await allTokens(db)).filter(t => t.pid !== e.pid && !quiet(t.tz, now));
  const n = await send(db, getMessaging(), list, w.title, w.body, e.type);
  await ev.data.ref.update({sent: n, sentAt: now});
});

/* Andy sent a bonus card: tell everyone. */
exports.onBonus = onDocumentCreated("bonus/{id}", async ev => {
  const b = ev.data && ev.data.data(); if (!b || b.notified) return;
  const db = getFirestore(), now = Date.now();
  const list = (await allTokens(db)).filter(t => !quiet(t.tz, now));
  const n = await send(db, getMessaging(), list, "Bonus card from Andy!",
    b.note ? `“${String(b.note).slice(0, 80)}” Open the game to play it.` : "Everyone got an extra card. Open the game to play it.", "bonus");
  await ev.data.ref.update({notified: true, notifiedAt: now, sent: n});
});

/* Top of the hour: nudge players whose next card is ready (once per card). */
exports.hourly = onSchedule({schedule: "0 * * * *", timeZone: "America/Chicago"}, async () => {
  const db = getFirestore(), now = Date.now() + 60e3;  // a minute of slack for the clock
  const tokens = await allTokens(db), byPid = {};
  for (const t of tokens) (byPid[t.pid] = byPid[t.pid] || []).push(t);
  for (const d of (await db.collection("players").get()).docs) {
    const p = d.data(), list = byPid[d.id];
    if (!list || !p.readyAt || p.readyAt > now || p.notifiedReady === p.readyAt) continue;
    if (now - (p.updatedAt || 0) > STALE || quiet(p.tz, now)) continue;
    const body = (p.open || 0) >= 4 ? "Pick a card to swap out for a fresh one." : pick([
      "Come open it!", "Fresh card, fresh chances. Go get it!", "Your next Ho could be on it."]);
    await send(db, getMessaging(), list, "Your next card is ready!", body, "hourly");
    await d.ref.update({notifiedReady: p.readyAt});
  }
});

exports._test = {words, quiet};
