/* Instant notifications for The Game of Ho's (Firebase Cloud Functions).
   - Someone gets a Ho, opens a present, or sings a ♪ square: everyone else gets a ping.
   - The host sends a bonus card or free squares: everyone (or the one player who got them) gets a ping.
   - Top of every hour: players whose next card is ready get a nudge. In the pregame, players with new trivia get one.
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
function words(e, p) {
  const n = String(e.name || "Someone").slice(0, 30);
  // Players abroad (abroad.js in the site) have where/flag on their player doc: "Zoe got a Ho in Switzerland 🇨🇭!"
  const where = p && p.where ? String(p.where).slice(0, 30) : "", flag = p && p.flag ? String(p.flag).slice(0, 8) : "";
  const inW = where ? ` in ${where}${flag ? " " + flag : ""}` : "";
  if (e.type === "present") return {title: "Ho Ho Ho!", body: pick([
    `${n} got a Ho Ho Ho${inW} and is opening a present! 🎁`,
    `${n} just earned a present. Ho Ho Ho!`,
    `Present alert: ${n} hit Ho Ho Ho! 🎁`])};
  if (e.type === "ho") {
    const call = e.n === 2 ? "Ho Ho" : "Ho";
    return {title: `${n} got a ${call}${inW}!`, body: pick([
      "Ho-ly moly! Check your cards, you might be close too.",
      `${n} is on a Ho-ll. Don't fall behind!`,
      "Ho-nestly impressive. Your turn!",
      "Ho-ld onto your Santa hat!"])};
  }
  if (e.type === "sing") {
    const song = String(e.song || "a carol").slice(0, 60);
    return {title: `♪ ${n} just sang ${song}${inW}!`, body: pick([
      "Did you hear it? Mark it if it's on your card!",
      "Encore! Encore!",
      "Ho-ly harmonies! Check your cards.",
      "Somebody give them a record deal."])};
  }
  if (e.type === "taunt") {  // trash talk: the player picked a line or wrote their own
    let title = String(e.title || `${n} says:`).slice(0, 100);
    if (!title.includes(n)) title = `${n}: ${title}`;
    if (flag) title = `${title} ${flag}`.slice(0, 110);
    const body = String(e.body || "").slice(0, 140);
    return body ? {title, body} : null;
  }
  if (e.type === "sticker") return {title: `${n} shared a Ho sticker!`, body: pick([
    "Check the group text. 🎄", "Go see it in the group text!", "Bragging rights: claimed."])};
  return null;
}

/* Trash talk history, for the Trash talk tab. Phones can't read events, so each line that goes out is also kept in
   games/{g}-talk, which they can read but not write. The first save also picks up everything sent before this existed. */
const TALK_MAX = 500;
async function saveTalk(db, g, line) {
  const ref = db.doc(`games/${g}-talk`);
  if (!line && (await ref.get()).exists) return;
  await db.runTransaction(async tx => {
    const d = await tx.get(ref);
    let talk = d.exists ? d.data().talk || [] : await oldTalk(db, g);
    if (line) talk = talk.filter(x => x.id !== line.id).concat(line);
    talk.sort((a, b) => a.at - b.at);
    tx.set(ref, {talk: talk.slice(-TALK_MAX)});
  });
}
const talkLine = (doc, w) => ({id: doc.id, at: doc.createTime.toMillis(), t: w.title, b: w.body});
async function oldTalk(db, g) {
  const players = {};
  (await db.collection(`games/${g}/players`).get()).docs.forEach(d => { players[d.id] = d.data(); });
  return (await db.collection(`games/${g}/events`).where("type", "==", "taunt").get()).docs
    .filter(d => d.data().sentAt)  // no sentAt: too soon after the last one, so it never went out
    .map(d => { const w = words(d.data(), players[d.data().pid]); return w && talkLine(d, w); }).filter(Boolean);
}

/* A player did something: tell everyone else. */
exports.onEvent = onDocumentCreated("games/{g}/events/{id}", async ev => {
  const e = ev.data && ev.data.data(); if (!e) return;
  const db = getFirestore(), now = Date.now();
  const pref = db.doc(`games/${ev.params.g}/players/${String(e.pid || "-")}`);
  const pd = (await pref.get()).data() || {};
  const w = words(e, pd); if (!w) return;
  if (e.type === "taunt") {  // at most one trash-talk ping per player per minute
    const last = pd.lastTaunt || 0;
    if (now - last < 60e3) return;
    await pref.set({lastTaunt: now}, {merge: true});
    await saveTalk(db, ev.params.g, talkLine(ev.data, w)).catch(err => console.error("saveTalk", err));  // the ping still goes out
  }
  const list = (await gameTokens(db, ev.params.g)).filter(t => t.pid !== e.pid && !quiet(t.tz, now));
  const n = await send(db, getMessaging(), list, w.title, w.body, e.type);
  await ev.data.ref.update({sent: n, sentAt: now});
});

function giftWords(b, from) {
  const n = Math.max(1, Math.min(5, Math.floor(+b.n) || 1)), sq = `${n} free square${n === 1 ? "" : "s"}`;
  return {title: `${from} gave ${b.to ? "you" : "everyone"} ${sq}! ⭐`,
    body: b.note ? `“${String(b.note).slice(0, 80)}” Open the game to get ${n === 1 ? "it" : "them"}.` : `Open the game to get ${n === 1 ? "it" : "them"}.`};
}

/* The host sent a bonus card (everyone) or free squares (everyone, or one player when "to" is set): tell them. */
exports.onBonus = onDocumentCreated("games/{g}/bonus/{id}", async ev => {
  const b = ev.data && ev.data.data(); if (!b || b.notified) return;
  const db = getFirestore(), now = Date.now();
  const gift = b.type === "free";
  const list = (await gameTokens(db, ev.params.g)).filter(t => !quiet(t.tz, now) && (!gift || !b.to || t.pid === b.to));
  const from = String(b.from || "the host").slice(0, 30);
  if (gift) {
    const w = giftWords(b, from);
    const n = await send(db, getMessaging(), list, w.title, w.body, "gift");
    await ev.data.ref.update({notified: true, notifiedAt: now, sent: n});
    return;
  }
  const n = await send(db, getMessaging(), list, `Bonus card from ${from}!`,
    b.note ? `“${String(b.note).slice(0, 80)}” Open the game to play it.` : "Everyone got an extra card. Open the game to play it.", "bonus");
  await ev.data.ref.update({notified: true, notifiedAt: now, sent: n});
});

/* The host kicked off the game (after the pregame) or ended it: tell everyone. */
exports.onGameEnd = onDocumentUpdated("games/{g}", async ev => {
  const before = ev.data.before.data(), after = ev.data.after.data();
  if (!after) return;
  if (before.pre === true && after.pre === false && !after.endedAt) {  // the host kicked off the game after the pregame
    const db = getFirestore(), now = Date.now();
    const list = (await gameTokens(db, ev.params.g)).filter(t => !quiet(t.tz, now));
    await send(db, getMessaging(), list, "The Game of Ho's is on! 🎄", "Your first card is ready, and your free squares are waiting. Go get some Ho's!", "start");
    return;
  }
  if (before.endedAt || !after.endedAt) return;
  const db = getFirestore(), g = ev.params.g;
  const players = (await db.collection(`games/${g}/players`).get()).docs.map(d => d.data())
    .sort((a, b) => (b.hos || 0) - (a.hos || 0) || (a.hoAt || 0) - (b.hoAt || 0));
  const top = players[0];
  const body = top && top.hos ? `${top.name} wins with ${top.hos} Ho${top.hos === 1 ? "" : "'s"}! Open the game for the final standings.` : "Open the game for the final standings.";
  await send(db, getMessaging(), await gameTokens(db, g), "Game over! 🎄", body, "end");
});

/* Pregame trivia. Keep these in step with pregame.js (perHour, number of questions), abroad.js (triviaPerHour)
   and triviaReleased() in index.html: a batch at the top of each hour from when the game was started, 8 AM to 10 PM local. */
const TRIVIA = {total: 30, perHour: 3, perHourAbroad: 10};
/* How many new questions this player gets in the hour that t falls in (0 = none). */
function triviaBatch(createdAt, tz, abroad, t) {
  const HOUR = 3600e3, floor = x => Math.floor(x / HOUR) * HOUR;
  const per = abroad ? TRIVIA.perHourAbroad : TRIVIA.perHour, top = floor(t);
  if (!createdAt || quiet(tz, top) || floor(createdAt) >= top) return 0;
  let before = 0;
  for (let h = floor(createdAt); h < top; h += HOUR) if (!quiet(tz, h)) before += per;
  return Math.max(0, Math.min(per, TRIVIA.total - before));
}

/* Top of the hour: nudge players whose next card is ready (once per card) or who have new trivia, in games still running. */
exports.hourly = onSchedule({schedule: "0 * * * *", timeZone: "America/Chicago"}, async () => {
  const db = getFirestore(), now = Date.now() + 60e3;  // a minute of slack for the clock
  const games = (await db.collection("games").where("endedAt", "==", null).get()).docs
    .filter(d => now - (d.data().createdAt || 0) < 7 * 24 * 3600e3);
  for (const gd of games) {
    await saveTalk(db, gd.id).catch(err => console.error("saveTalk", err));  // only does something until the history exists
    await hourlyGame(db, gd.id, now, gd.data());
  }
});
async function hourlyGame(db, g, now, game) {
  const tokens = await gameTokens(db, g), byPid = {};
  for (const t of tokens) (byPid[t.pid] = byPid[t.pid] || []).push(t);
  for (const d of (await db.collection(`games/${g}/players`).get()).docs) {
    const p = d.data(), list = byPid[d.id];
    if (list && game.pre === true && p.pre && p.readyAt > now) {  // still in the pregame: readyAt is when the cards start
      const n = triviaBatch(game.createdAt, p.tz, !!p.where, now), hour = Math.floor(now / 3600e3);
      if (!n || p.notifiedTrivia === hour || now - (p.updatedAt || 0) > STALE) continue;
      await send(db, getMessaging(), list, "New Christmas trivia! 🎄", `${n} new question${n === 1 ? " is" : "s are"} out. Get 3 right to earn a free square.`, "trivia");
      await d.ref.update({notifiedTrivia: hour});
      continue;
    }
    if (!list || !p.readyAt || p.readyAt > now || p.notifiedReady === p.readyAt) continue;
    if (now - (p.updatedAt || 0) > STALE || quiet(p.tz, now)) continue;
    const first = !(p.open || 0) && !(p.hos || 0) && p.pre;  // the pregame just ended at 8 AM their time
    const body = first ? "The cards are open! Your first card is ready, and your free squares are waiting."
      : (p.open || 0) >= 4 ? "Pick a card to swap out for a fresh one." : pick([
      "Come open it!", "Fresh card, fresh chances. Go get it!", "Your next Ho could be on it."]);
    await send(db, getMessaging(), list, first ? "The Game of Ho's is on! 🎄" : "Your next card is ready!", body, "hourly");
    await d.ref.update({notifiedReady: p.readyAt});
  }
}

exports._test = {words, quiet, giftWords, triviaBatch, hourlyGame, saveTalk};
