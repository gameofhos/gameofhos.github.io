/* Playing from abroad: the 2026 Switzerland edition for Zoe and Austin.
   NEXT YEAR: set on to false (or delete this file and its <script> tag in index.html).
   Everything abroad-specific lives here; the game works the same without it. */
window.ABROAD = {
  on: true,
  place: "Switzerland",
  flag: "🇨🇭",
  tz: /^Europe\/(Zurich|Busingen)$/,   // phones on Swiss time get the switch turned on by default
  triviaPerHour: 10,   // pregame trivia released per hour for players abroad (their Christmas Eve evening is short)

  /* Time windows (Andy, 12/18), so nobody gets stuck on a square that can't happen.
     A square with w: is only dealt onto new cards while one of its windows is open. Once a window closes,
     the square goes free on every open card that has it ("Time's up"). Times are UTC.
     Before enforceFrom (midnight 12/25 Swiss time) the windows are ignored, so testing sees every square. */
  enforceFrom: "2026-12-24T23:00Z",
  windows: {
    // Zoe and Austin are up: 8 AM Swiss on 12/25 until the Broncos game ends (about 7 PM Chicago),
    // then 8 AM Swiss 12/26 until 11 PM in Tenerife (Tenerife is an hour behind Switzerland).
    abroadAwake: [["2026-12-25T07:00Z", "2026-12-26T01:00Z"], ["2026-12-26T07:00Z", "2026-12-26T23:00Z"]],
    // Home (Chicago/Texas) is up: 8 AM to 11 PM Chicago time.
    homeAwake: [["2026-12-25T14:00Z", "2026-12-26T05:00Z"], ["2026-12-26T14:00Z", "2026-12-27T05:00Z"]],
    // Morning in Switzerland: 8 AM to noon Swiss time.
    wake: [["2026-12-25T07:00Z", "2026-12-25T11:00Z"], ["2026-12-26T07:00Z", "2026-12-26T11:00Z"]],
    // Christmas Day on Titlis: all of 12/25, Swiss time.
    titlis: [["2026-12-24T23:00Z", "2026-12-25T23:00Z"]],
    // Travel day: all of 12/26, from midnight Swiss time to midnight in Tenerife.
    travel: [["2026-12-25T23:00Z", "2026-12-27T00:00Z"]],
    // Broncos vs. Bills (3:30 PM Chicago kickoff): until about 7 PM Chicago.
    broncos: [["2026-12-24T23:00Z", "2026-12-26T01:00Z"]],
    // Still in Switzerland: until their 1 PM flight on 12/26.
    swiss: [["2026-12-24T23:00Z", "2026-12-26T12:00Z"]]
  },

  /* Home-list squares that players abroad don't get (US TV, football, our house). */
  dropCats: ["Football", "Commercials", "TV & Movies"],
  dropItems: ["Apache's diaper forgotten", "Baby wah wah", "Adult plays with Joey toys"],

  /* Squares only players abroad get. */
  away: [
    // Switzerland
    {t: "Fondue", cat: "Switzerland", w: "swiss"},
    {t: "Raclette", cat: "Switzerland", w: "swiss"},
    {t: "Cowbell sighting", cat: "Switzerland", w: "swiss"},
    {t: "Swiss chocolate before noon", cat: "Switzerland", w: "swiss"},
    {t: "Grüezi", cat: "Switzerland", q: 1, w: "swiss"},
    {t: "Merci vielmal", cat: "Switzerland", q: 1, w: "swiss"},
    {t: "Someone speaks German to you and you just nod", cat: "Switzerland", w: "swiss"},
    {t: "Train leaves exactly on time", cat: "Switzerland", w: "swiss"},
    {t: "Church bells ring", cat: "Switzerland"},
    {t: "Pay way too much for a coffee", cat: "Switzerland"},
    {t: "Accordion music", cat: "Switzerland", w: "swiss"},
    // Christmas Day on Mt. Titlis (12/25)
    {t: "Cable car up the mountain", cat: "Titlis", w: "titlis"},
    {t: "The gondola spins all the way around", cat: "Titlis", w: "titlis"},
    {t: "Ears pop on the way up", cat: "Titlis", w: "titlis"},
    {t: "Above the clouds", cat: "Titlis", w: "titlis"},
    {t: "Cross the Cliff Walk bridge", cat: "Titlis", w: "titlis"},
    {t: "Don't look down!", cat: "Titlis", q: 1, w: "titlis"},
    {t: "Glacier Cave", cat: "Titlis", w: "titlis"},
    {t: "Touch real glacier ice", cat: "Titlis", w: "titlis"},
    {t: "Ride the Ice Flyer", cat: "Titlis", w: "titlis"},
    {t: "Snowball fight on a glacier", cat: "Titlis", w: "titlis"},
    {t: "Out of breath at the top", cat: "Titlis", w: "titlis"},
    {t: "Sunglasses on in the snow", cat: "Titlis", w: "titlis"},
    {t: "Christmas lunch at Joseph's", cat: "Titlis", w: "titlis"},
    {t: "Hot chocolate on the mountain", cat: "Titlis", w: "titlis"},
    // Travel day to Tenerife (12/26)
    {t: "Make the 8:35 train", cat: "Travel Day", w: "travel"},
    {t: "Sprint for the Lucerne change", cat: "Travel Day", w: "travel"},
    {t: "Bus 50 to the airport", cat: "Travel Day", w: "travel"},
    {t: "Back in the travel sweats", cat: "Travel Day", w: "travel"},
    {t: "Suitcase won't close", cat: "Travel Day", w: "travel"},
    {t: "Wheels up", cat: "Travel Day", w: "travel"},
    {t: "Land in Tenerife", cat: "Travel Day", w: "travel"},
    {t: "First palm tree", cat: "Travel Day", w: "travel"},
    {t: "Peel off a layer", cat: "Travel Day", w: "travel"},
    {t: "See the ocean", cat: "Travel Day", w: "travel"},
    {t: "Christmas tree next to a palm tree", cat: "Travel Day", w: "travel"},
    {t: "¡Hola!", cat: "Travel Day", q: 1, w: "travel"},
    // Their two days
    {t: "Austin in the checkered shirt again", cat: "Our Day", w: "titlis"},
    {t: "Zoe in the Christmas sweatshirt", cat: "Our Day", w: "titlis"},
    {t: "Forgot the gloves", cat: "Our Day"},
    {t: "Smooch under the Christmas lights", cat: "Our Day"},
    {t: "Selfie with a giant Christmas tree", cat: "Our Day"},
    {t: "Buy something you definitely don't need", cat: "Our Day"},
    {t: "Toast to the family back home", cat: "Our Day"},
    {t: "Stay up for the Broncos game", cat: "Our Day", w: "broncos"},
    {t: "Broncos touchdown after midnight", cat: "Our Day", w: "broncos"},
    // Calling home (send-later moments across the 7 hours)
    {t: "Video call with home", cat: "Calling Home", w: "homeAwake"},
    {t: "Someone back home is still in pajamas", cat: "Calling Home", w: "homeAwake"},
    {t: "Wake up to a video from home", cat: "Calling Home", w: "wake"},
    {t: "Send home a picture from the top", cat: "Calling Home", w: "titlis"},
    {t: "Send home a picture of your dinner", cat: "Calling Home"},
    {t: "Record a Merry Christmas video for them to wake up to", cat: "Calling Home"},
    {t: "What time is it there?", cat: "Calling Home", q: 1, w: "homeAwake"},
    {t: "You're on mute!", cat: "Calling Home", q: 1, w: "homeAwake"},
    {t: "Someone's frozen on the call", cat: "Calling Home", w: "homeAwake"},
    {t: "Watch someone open a present on video", cat: "Calling Home", w: "homeAwake"}
  ],

  /* Squares everyone at home gets while someone is abroad. */
  home: [
    {t: "Zoe and Austin call in", cat: "Across the Ocean", w: "abroadAwake"},
    {t: "Someone's frozen on the call", cat: "Across the Ocean", w: "abroadAwake"},
    {t: "You're on mute!", cat: "Across the Ocean", q: 1, w: "abroadAwake"},
    {t: "What time is it there?", cat: "Across the Ocean", q: 1, w: "abroadAwake"},
    {t: "Someone does the time zone math wrong", cat: "Across the Ocean"},
    {t: "Get a video from Switzerland", cat: "Across the Ocean", w: "abroadAwake"},
    {t: "Get a picture from the top of a mountain", cat: "Across the Ocean", w: "titlis"},
    {t: "Zoe and Austin land in Tenerife", cat: "Across the Ocean", w: "travel"},
    {t: "Send Switzerland a video of a present being opened", cat: "Across the Ocean"},
    {t: "Send Switzerland a sing-along video", cat: "Across the Ocean"},
    {t: "Someone is jealous of their trip", cat: "Across the Ocean"},
    {t: "Toast to Zoe and Austin", cat: "Across the Ocean"},
    {t: "Say good night to Switzerland in the afternoon", cat: "Across the Ocean", w: "abroadAwake"}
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
