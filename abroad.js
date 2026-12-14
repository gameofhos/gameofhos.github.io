/* Playing from abroad: the 2026 Switzerland edition for Zoe and Austin.
   NEXT YEAR: set on to false (or delete this file and its <script> tag in index.html).
   Everything abroad-specific lives here; the game works the same without it. */
window.ABROAD = {
  on: true,
  place: "Switzerland",
  flag: "🇨🇭",
  tz: /^Europe\/(Zurich|Busingen)$/,   // phones on Swiss time get the switch turned on by default
  triviaPerHour: 10,   // pregame trivia released per hour for players abroad (their Christmas Eve evening is short)

  /* Home-list squares that players abroad don't get (US TV, football, our house). */
  dropCats: ["Football", "Commercials", "TV & Movies"],
  dropItems: ["Apache's diaper forgotten", "Baby wah wah", "Adult plays with Joey toys"],

  /* Squares only players abroad get. */
  away: [
    // Switzerland
    {t: "Fondue", cat: "Switzerland"},
    {t: "Raclette", cat: "Switzerland"},
    {t: "Cowbell sighting", cat: "Switzerland"},
    {t: "Ride a cable car or gondola", cat: "Switzerland"},
    {t: "Swiss chocolate before noon", cat: "Switzerland"},
    {t: "Grüezi", cat: "Switzerland", q: 1},
    {t: "Merci vielmal", cat: "Switzerland", q: 1},
    {t: "Someone speaks German to you and you just nod", cat: "Switzerland"},
    {t: "Train leaves exactly on time", cat: "Switzerland"},
    {t: "Tram ride", cat: "Switzerland"},
    {t: "Snowy mountain view", cat: "Switzerland"},
    {t: "Church bells ring", cat: "Switzerland"},
    {t: "Pay way too much for a coffee", cat: "Switzerland"},
    {t: "Accordion music", cat: "Switzerland"},
    // Their day
    {t: "Glühwein in hand", cat: "Our Day"},
    {t: "Get lost in a Christmas market", cat: "Our Day"},
    {t: "Buy an ornament", cat: "Our Day"},
    {t: "Buy something you definitely don't need", cat: "Our Day"},
    {t: "Bratwurst from a stand", cat: "Our Day"},
    {t: "Hot chocolate with whipped cream", cat: "Our Day"},
    {t: "Ice rink in a town square", cat: "Our Day"},
    {t: "Selfie with a giant Christmas tree", cat: "Our Day"},
    {t: "Christmas lights in the old town", cat: "Our Day"},
    {t: "Forgot the gloves", cat: "Our Day"},
    {t: "Smooch under the Christmas lights", cat: "Our Day"},
    {t: "Christmas dinner out", cat: "Our Day"},
    {t: "Toast to the family back home", cat: "Our Day"},
    {t: "Jet lag nap", cat: "Our Day"},
    {t: "Stay up for the Broncos game", cat: "Our Day"},
    {t: "Broncos touchdown after midnight", cat: "Our Day"},
    // Calling home (send-later moments across the 7 hours)
    {t: "Video call with home", cat: "Calling Home"},
    {t: "Someone back home is still in pajamas", cat: "Calling Home"},
    {t: "Wake up to a video from home", cat: "Calling Home"},
    {t: "Send home a video of the market", cat: "Calling Home"},
    {t: "Send home a picture of your dinner", cat: "Calling Home"},
    {t: "Record a Merry Christmas video for them to wake up to", cat: "Calling Home"},
    {t: "What time is it there?", cat: "Calling Home", q: 1},
    {t: "You're on mute!", cat: "Calling Home", q: 1},
    {t: "Someone's frozen on the call", cat: "Calling Home"},
    {t: "Watch someone open a present on video", cat: "Calling Home"}
  ],

  /* Squares everyone at home gets while someone is abroad. */
  home: [
    {t: "Zoe and Austin call in", cat: "Across the Ocean"},
    {t: "Someone's frozen on the call", cat: "Across the Ocean"},
    {t: "You're on mute!", cat: "Across the Ocean", q: 1},
    {t: "What time is it there?", cat: "Across the Ocean", q: 1},
    {t: "Someone does the time zone math wrong", cat: "Across the Ocean"},
    {t: "Get a video from Switzerland", cat: "Across the Ocean"},
    {t: "Send Switzerland a video of a present being opened", cat: "Across the Ocean"},
    {t: "Send Switzerland a sing-along video", cat: "Across the Ocean"},
    {t: "Someone is jealous of their trip", cat: "Across the Ocean"},
    {t: "Toast to Zoe and Austin", cat: "Across the Ocean"},
    {t: "Say good night to Switzerland in the afternoon", cat: "Across the Ocean"}
  ],

  /* Extra trash talk: [button, ping title, ping body]. {n} = name, {h} = their Ho's. */
  tauntsAway: [
    ["Greetings from the future", "{n} is writing from the future", "It's already later in Switzerland. Spoiler: {n} wins."],
    ["Guten Morgen, sleepyheads", "{n} says Guten Morgen", "Switzerland has been up for hours. {h} already."],
    ["Fondue fo sho", "{n} is dipping into the fondue", "Cheese, wine and {h}. Jealous?"],
    ["My Ho's have passports", "{n}'s Ho's are international", "{h} in Switzerland and counting. 🇨🇭"],
    ["Swiss precision", "{n} is marking squares with Swiss precision", "{h} and right on time."],
    ["Check your texts", "{n} sent you something", "A little something from Switzerland is waiting in the group text. 📸"],
    ["Broncos Country, let's ride!", "{n} says Broncos Country, let's ride!", "From Switzerland with love. {h} and riding high. 🐴"],
    ["Up past midnight for the Broncos", "{n} is up past midnight for the Broncos", "Kickoff was 10:30 PM here. Worth it. 🏈"]
  ],
  tauntsHome: [
    ["Go to bed, Switzerland", "{n} says go to bed, Switzerland", "It's past your bedtime. {n} has {h} and is just getting started."],
    ["Send us a fondue pic", "{n} wants a fondue pic", "Pics or it didn't happen. 🧀"],
    ["America has more Ho's", "{n} says America has more Ho's", "{h} right here. Beat that, Switzerland."],
    ["Is it tomorrow over there?", "{n} wants to know if it's tomorrow over there", "Asking for Santa."],
    ["Stay up, Austin!", "{n} says stay up, Austin!", "Broncos kick off at 10:30 PM Swiss time. Coffee's on you. ☕🏈"],
    ["Bills Mafia sends its love", "{n} is rooting for Buffalo", "Sorry Austin. Merry Christmas though. 🦬"],
    ["Hey Austin, how 'bout them Broncos?", "{n} is checking on Austin", "Broncos vs. Bills on Christmas. Talk to us, Austin. 🐴"]
  ],

  /* Trash talk everyone gets this year (Broncos vs. Bills, Christmas Day, 2:30 PM Mountain on Netflix). */
  tauntsAll: [
    ["Broncos fans, how we feeling?", "{n} wants to check on the Broncos fans", "Asking for a friend in Switzerland. 🐴"],
    ["My Ho's run like a Broncos running back", "{n} is running it up the middle", "{h} and gaining yards. 🏈"],
    ["Snow at Mile High", "{n} is dreaming of a white Mile High", "Broncos, snow and {h}. Christmas magic. ❄️"]
  ],

  /* Extra pep talk lines for players abroad. */
  pepAway: [
    "Greetings from the future. Your Ho's are waiting.",
    "Mark it like the Swiss: on time and precise.",
    "Somewhere in America, someone is still asleep. Get ahead."
  ]
};
