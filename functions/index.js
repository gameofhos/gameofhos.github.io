/* Instant notifications for The Game of Ho's (Firebase Cloud Functions).
   - Someone gets a Ho, opens a present, or sings a ♪ square: everyone else gets a ping.
   - Andy sends a bonus card: everyone gets a ping.
   - Top of every hour: players whose next card is ready get a nudge.
   No pings 10 PM to 8 AM in each player's own time zone. */
const {initializeApp} = require("firebase-admin/app");
const {getFirestore} = require("firebase-admin/firestore");
const {getMessaging} = require("firebase-admin/messaging");
const {setGlobalOptions} = require("firebase-functions/v2");
const {onDocumentCreated, onDocumentUpdated} = require("firebase-functions/v2/firestore");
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

/* Phones signed up for notifications in one game. */
async function gameTokens(db, g) {
  return (await db.collection("tokens").where("game", "==", g).get()).docs.map(d => ({id: d.id, ...d.data()}));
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
  if (e.type === "taunt") {
    const h = Math.max(0, Math.floor(+e.hos || 0)), hs = `${h} Ho${h === 1 ? "" : "'s"}`;
    const T = {
      brag: [`${n} is bragging about their Ho's`, `${n} has ${hs} and wants everyone to know it.`],
      ask: [`${n} wants to know: how many Ho's you got?`, `${n} has ${hs}. Can you top that?`],
      weak: [`${n} says your Ho game is weak`, `${hs} and counting. Prove them wrong.`],
      pro: [`${n} is a professional Ho`, `${hs} on the résumé and taking new clients.`],
      close: [`Ho-ly crap, ${n} is close!`, "One square away… allegedly. Check your cards."],
      getem: [`${n} says come get these Ho's`, `${hs} and not sharing.`],
      bros: [`${n}: Ho's before bros`, `${hs} so far. Priorities.`],
      eggnog: [`${n} needs a refill`, "Too many Ho's, not enough eggnog."],
      hodown: [`${n} is calling a Ho-down!`, "Get your cards out and start marking."],
      deep: [`${n} is rollin' deep`, `Rollin' with ${hs}. Where are yours?`]
    }[e.t];
    return T ? {title: T[0], body: T[1]} : null;
  }
  if (e.type === "sticker") return {title: `${n} shared a Ho sticker!`, body: pick([
    "Check the group text. 🎄", "Go see it in the group text!", "Bragging rights: claimed."])};
  return null;
}

/* A player did something: tell everyone else. */
exports.onEvent = onDocumentCreated("games/{g}/events/{id}", async ev => {
  const e = ev.data && ev.data.data(); if (!e) return;
  const w = words(e); if (!w) return;
  const db = getFirestore(), now = Date.now();
  if (e.type === "taunt") {  // at most one trash-talk ping per player per minute
    const pref = db.doc(`games/${ev.params.g}/players/${e.pid}`);
    const last = ((await pref.get()).data() || {}).lastTaunt || 0;
    if (now - last < 60e3) return;
    await pref.set({lastTaunt: now}, {merge: true});
  }
  const list = (await gameTokens(db, ev.params.g)).filter(t => t.pid !== e.pid && !quiet(t.tz, now));
  const n = await send(db, getMessaging(), list, w.title, w.body, e.type);
  await ev.data.ref.update({sent: n, sentAt: now});
});

/* Andy sent a bonus card: tell everyone. */
exports.onBonus = onDocumentCreated("games/{g}/bonus/{id}", async ev => {
  const b = ev.data && ev.data.data(); if (!b || b.notified) return;
  const db = getFirestore(), now = Date.now();
  const list = (await gameTokens(db, ev.params.g)).filter(t => !quiet(t.tz, now));
  const from = String(b.from || "the host").slice(0, 30);
  const n = await send(db, getMessaging(), list, `Bonus card from ${from}!`,
    b.note ? `“${String(b.note).slice(0, 80)}” Open the game to play it.` : "Everyone got an extra card. Open the game to play it.", "bonus");
  await ev.data.ref.update({notified: true, notifiedAt: now, sent: n});
});

/* The host ended the game: tell everyone who won. */
exports.onGameEnd = onDocumentUpdated("games/{g}", async ev => {
  const before = ev.data.before.data(), after = ev.data.after.data();
  if (!after || before.endedAt || !after.endedAt) return;
  const db = getFirestore(), g = ev.params.g;
  const players = (await db.collection(`games/${g}/players`).get()).docs.map(d => d.data())
    .sort((a, b) => (b.hos || 0) - (a.hos || 0) || (a.hoAt || 0) - (b.hoAt || 0));
  const top = players[0];
  const body = top && top.hos ? `${top.name} wins with ${top.hos} Ho${top.hos === 1 ? "" : "'s"}! Open the game for the final standings.` : "Open the game for the final standings.";
  await send(db, getMessaging(), await gameTokens(db, g), "Game over! 🎄", body, "end");
});

/* Top of the hour: nudge players whose next card is ready (once per card), in games still running. */
exports.hourly = onSchedule({schedule: "0 * * * *", timeZone: "America/Chicago"}, async () => {
  const db = getFirestore(), now = Date.now() + 60e3;  // a minute of slack for the clock
  const games = (await db.collection("games").where("endedAt", "==", null).get()).docs
    .filter(d => now - (d.data().createdAt || 0) < 7 * 24 * 3600e3);
  for (const gd of games) await hourlyGame(db, gd.id, now);
});
async function hourlyGame(db, g, now) {
  const tokens = await gameTokens(db, g), byPid = {};
  for (const t of tokens) (byPid[t.pid] = byPid[t.pid] || []).push(t);
  for (const d of (await db.collection(`games/${g}/players`).get()).docs) {
    const p = d.data(), list = byPid[d.id];
    if (!list || !p.readyAt || p.readyAt > now || p.notifiedReady === p.readyAt) continue;
    if (now - (p.updatedAt || 0) > STALE || quiet(p.tz, now)) continue;
    const body = (p.open || 0) >= 4 ? "Pick a card to swap out for a fresh one." : pick([
      "Come open it!", "Fresh card, fresh chances. Go get it!", "Your next Ho could be on it."]);
    await send(db, getMessaging(), list, "Your next card is ready!", body, "hourly");
    await d.ref.update({notifiedReady: p.readyAt});
  }
}

exports._test = {words, quiet};
