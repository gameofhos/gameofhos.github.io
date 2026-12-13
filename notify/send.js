/* Sends push notifications for The Game of Ho's. Runs every 5 minutes on GitHub Actions.
   - "Your next card is ready" once per player each time their hourly card becomes ready.
   - "Bonus card" to everyone when Andy sends one.
   No pings 10 PM to 8 AM in the player's time zone (they come at 8 AM instead). */

const QUIET_FROM = 22, QUIET_TO = 8;            // local hours
const STALE = 36 * 3600e3;                      // players idle this long get no pings
const SITE = "https://gameofhos.github.io/";

function localHour(tz, t) {
  try { return +new Intl.DateTimeFormat("en-US", {hour: "numeric", hourCycle: "h23", timeZone: tz || "America/New_York"}).format(t); }
  catch (e) { return new Date(t).getUTCHours(); }
}
const quiet = (tz, t) => { const h = localHour(tz, t); return h >= QUIET_FROM || h < QUIET_TO; };

async function run({db, messaging, now = Date.now(), log = console.log}) {
  const [tokSnap, plSnap, bonusSnap] = await Promise.all([
    db.collection("tokens").get(), db.collection("players").get(), db.collection("bonus").get()]);
  const tokens = tokSnap.docs.map(d => ({id: d.id, ...d.data()}));
  const byPid = {};
  for (const t of tokens) (byPid[t.pid] = byPid[t.pid] || []).push(t);
  const dead = new Set();

  async function send(list, title, body, tag) {
    let ok = 0;
    for (const t of list) {
      if (dead.has(t.id)) continue;
      try {
        await messaging.send({token: t.id, webpush: {headers: {Urgency: "high", TTL: "3600"}, data: {title, body, tag, url: SITE}}});
        ok++;
      } catch (e) {
        const c = (e && (e.code || (e.errorInfo && e.errorInfo.code))) || "";
        if (/registration-token-not-registered|invalid-registration-token|invalid-argument/.test(c)) dead.add(t.id);
        else log("send failed", c || e.message);
      }
    }
    return ok;
  }

  // Bonus cards: newest first, only ones from the last day that haven't gone out yet.
  for (const d of bonusSnap.docs) {
    const b = d.data();
    if (b.notified || typeof b.at !== "number" || now - b.at > 24 * 3600e3) continue;
    const live = tokens.filter(t => !quiet(t.tz, now));
    const n = await send(live, "Bonus card from Andy!", b.note ? `“${b.note}” Open the game to play it.` : "Everyone got an extra card. Open the game to play it.", "bonus");
    await d.ref.update({notified: true, notifiedAt: now});
    log(`bonus ${d.id}: sent to ${n}`);
  }

  // Hourly cards.
  for (const d of plSnap.docs) {
    const p = d.data(), list = byPid[d.id];
    if (!list || !p.readyAt || p.readyAt > now) continue;
    if (p.notifiedReady === p.readyAt) continue;
    if (now - (p.updatedAt || 0) > STALE) continue;
    if (quiet(p.tz, now)) continue;
    const body = (p.open || 0) >= 4 ? "Your hourly card is ready. Pick a card to swap out for it." : "Your hourly card is ready. Come open it!";
    const n = await send(list, "Ho Ho Ho! New card ready", body, "hourly");
    await d.ref.update({notifiedReady: p.readyAt});
    log(`hourly ${d.id}: sent to ${n}`);
  }

  for (const id of dead) await db.collection("tokens").doc(id).delete().catch(() => {});
  if (dead.size) log(`removed ${dead.size} old tokens`);
}

module.exports = {run, quiet};

if (require.main === module) {
  const sa = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!sa) { console.log("FIREBASE_SERVICE_ACCOUNT secret is not set yet; nothing to do."); process.exit(0); }
  const {initializeApp, cert} = require("firebase-admin/app");
  initializeApp({credential: cert(JSON.parse(sa))});
  run({db: require("firebase-admin/firestore").getFirestore(), messaging: require("firebase-admin/messaging").getMessaging()}).then(() => process.exit(0), e => { console.error(e); process.exit(1); });
}
