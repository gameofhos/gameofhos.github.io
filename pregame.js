/* Pregame: trivia and family challenges that earn free squares before the host kicks off the game.
   Trivia: [question, right answer, wrong, wrong, wrong]. The answers get shuffled on screen. */
window.PREGAME = {
  freeMax: 5,          // most free squares a player can earn
  triviaPerFree: 3,    // right answers needed for one free square
  perHour: 3,          // new questions released at the top of each hour (8 AM to 10 PM local) until the cards start
  trivia: [
    ["In “Home Alone,” where is the family flying to?", "Paris", "London", "Rome", "New York"],
    ["How many ghosts visit Scrooge, not counting Marley?", "3", "2", "4", "5"],
    ["Which of these is NOT one of the reindeer in “'Twas the Night Before Christmas”?", "Rudolph", "Dasher", "Comet", "Cupid"],
    ["In “Elf,” what are the four main elf food groups?", "Candy, candy canes, candy corns and syrup", "Cookies, milk, candy and cocoa", "Sugar, spice, syrup and sprinkles", "Fudge, gumdrops, candy canes and pie"],
    ["Which country started the Christmas tree tradition?", "Germany", "England", "Norway", "Sweden"],
    ["On the 8th day of Christmas, my true love gave to me…", "Eight maids a-milking", "Eight lords a-leaping", "Eight swans a-swimming", "Eight ladies dancing"],
    ["What's the name of the Grinch's dog?", "Max", "Buddy", "Rex", "Spot"],
    ["What color are mistletoe berries?", "White", "Red", "Green", "Purple"],
    ["What does “Feliz Navidad” mean?", "Merry Christmas", "Happy New Year", "Silent Night", "Happy holidays"],
    ["In “A Christmas Story,” what does Ralphie want?", "A Red Ryder BB gun", "A bike", "A sled", "A puppy"],
    ["Which song has the line “Later we'll have some pumpkin pie”?", "Sleigh Ride", "Jingle Bell Rock", "Let It Snow", "Winter Wonderland"],
    ["In “Elf,” what does Buddy's dad do for a living?", "Publishes children's books", "Lawyer", "Banker", "Toy maker"],
    ["In “Die Hard,” what's the name of the building?", "Nakatomi Plaza", "Gennero Tower", "McClane Center", "Hollis Building"],
    ["How many points does a snowflake have?", "6", "5", "8", "4"],
    ["What brings Frosty the Snowman to life?", "A magic hat", "A magic scarf", "A corncob pipe", "A wish"],
    ["What's the best-selling single of all time?", "White Christmas", "All I Want for Christmas Is You", "Jingle Bell Rock", "Silent Night"],
    ["What's the name of the town in “How the Grinch Stole Christmas”?", "Whoville", "Snowtown", "Grinchville", "Mount Crumpit"],
    ["In the 1964 “Rudolph,” what does Hermey the elf want to be?", "A dentist", "A pilot", "A baker", "A singer"],
    ["In “Christmas Vacation,” what does Clark get instead of his bonus?", "Jelly of the Month Club", "A fruitcake", "A gift card", "A turkey"],
    ["How many gifts are given in total in “The Twelve Days of Christmas”?", "364", "78", "144", "12"],
    ["On what day does Samichlaus visit kids in Switzerland?", "December 6", "December 24", "December 25", "January 6"],
    ["In “Elf,” what's the name of the department store where Buddy works?", "Gimbels", "Macy's", "Saks", "Bloomingdale's"],
    ["“It's a Wonderful Life”: every time a bell rings…", "An angel gets his wings", "Santa gets a cookie", "A wish comes true", "A star is born"],
    ["Which of Santa's reindeer shares a name with a Valentine's figure?", "Cupid", "Dancer", "Vixen", "Prancer"],
    ["What year did “All I Want for Christmas Is You” come out?", "1994", "1989", "1999", "2001"],
    ["In “The Santa Clause,” what's Tim Allen's character's name?", "Scott Calvin", "Bernard", "Charlie Calvin", "Neil Miller"],
    ["Which movie has the line “Keep the change, ya filthy animal”?", "Home Alone", "Elf", "Christmas Vacation", "Bad Santa"],
    ["What fruit traditionally goes in the toe of a stocking?", "An orange", "An apple", "A banana", "A pear"],
    ["What year did “A Charlie Brown Christmas” first air?", "1965", "1958", "1972", "1981"],
    ["What do people traditionally leave out for Santa's reindeer?", "Carrots", "Apples", "Hay", "Sugar cubes"]
  ],
  /* Honor system. Finishing one pings everyone. */
  challenges: [
    "Send the group a selfie in your most festive outfit",
    "Get someone to say “Ho Ho Ho” without asking them to",
    "Sing a carol to someone over the phone",
    "Video call someone in the family who isn't with you",
    "Send the group a picture of your Christmas Eve dinner",
    "Wrap a present with your eyes closed",
    "Do your best Santa laugh for someone",
    "Hang an ornament somewhere weird",
    "Tell someone your favorite Christmas memory",
    "Send the group a baby picture of you at Christmas",
    "Get 3 people in one Christmas selfie",
    "Make a toast to someone who isn't in the room",
    "Taste-test two cookies and announce a winner",
    "Teach someone a Christmas word in another language",
    "Wear a Santa hat for 30 minutes straight",
    "Send the group a picture of the ugliest ornament you can find",
    "Hum a carol and get someone to guess it",
    "Text the group your best Christmas joke",
    "Count the presents under the tree and text the group the number",
    "Record a 10-second Merry Christmas video for the other side of the ocean"
  ]
};
