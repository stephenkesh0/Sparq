// src/data/appData.js
// All shared data and constants — import from here in every component

export const INTERESTS_LIST = [
  "Music","Travel","Gaming","Cooking","Fitness",
  "Art","Movies","Books","Photography","Hiking",
  "Dancing","Tech","Fashion","Food","Sports"
];

export const MATCHES_DATA = [
  {
    id:1, name:"Amara", age:25, location:"Lagos, NG", emoji:"🎨", bg:"#1a0f2e",
    interests:["Art","Music","Travel"], match:96, online:true, points:420,
    bio:"Painter by day, dreamer by night. Looking for someone to explore galleries and street food with.",
    mutualInterests:["Art","Music"],
    lastMsg:"That sounds amazing! When are you free?", lastTime:"2m ago", unread:2,
    messages:[
      {id:1, from:"them", text:"Hey! I saw we both love Art and Music 🎨", time:"10:02 AM"},
      {id:2, from:"me",   text:"Yes!! Do you paint or more digital art?",   time:"10:04 AM"},
      {id:3, from:"them", text:"Mostly canvas painting, watercolours. You?", time:"10:06 AM"},
      {id:4, from:"me",   text:"Love watercolours! I do photography mostly.", time:"10:09 AM"},
      {id:5, from:"them", text:"There's a new exhibition opening this weekend 👀", time:"10:11 AM"},
      {id:6, from:"them", text:"That sounds amazing! When are you free?", time:"10:12 AM"},
    ]
  },
  {
    id:2, name:"Kofi", age:27, location:"Accra, GH", emoji:"🎮", bg:"#0f2010",
    interests:["Gaming","Movies","Tech"], match:87, online:true, points:210,
    bio:"Game dev student with strong opinions on RPGs. Always up for a co-op session.",
    mutualInterests:["Gaming","Tech"],
    lastMsg:"GG! Rematch tomorrow?", lastTime:"1h ago", unread:0,
    messages:[
      {id:1, from:"them", text:"Yo we played the word game earlier right? You're good 😅", time:"9:00 AM"},
      {id:2, from:"me",   text:"Haha thanks! You caught me off guard with that last one", time:"9:05 AM"},
      {id:3, from:"them", text:"GG! Rematch tomorrow?", time:"9:15 AM"},
    ]
  },
  {
    id:3, name:"Sofia", age:24, location:"Madrid, ES", emoji:"🎵", bg:"#1f0f1a",
    interests:["Music","Dancing","Food"], match:89, online:false, points:180,
    bio:"Flamenco dancer, amateur chef, certified coffee snob.",
    mutualInterests:["Music","Food"],
    lastMsg:"What kind of music do you like?", lastTime:"3h ago", unread:1,
    messages:[
      {id:1, from:"them", text:"Hi! Your music taste looks interesting 🎵", time:"7:30 AM"},
      {id:2, from:"me",   text:"Ha, what gave it away?",                     time:"7:45 AM"},
      {id:3, from:"them", text:"What kind of music do you like?",             time:"7:50 AM"},
    ]
  },
  {
    id:4, name:"Priya", age:26, location:"Mumbai, IN", emoji:"📚", bg:"#1f1a0f",
    interests:["Books","Travel","Art"], match:85, online:false, points:160,
    bio:"Bookworm who travels with a full kindle.",
    mutualInterests:["Books","Travel"],
    lastMsg:"Just started a new book actually!", lastTime:"Yesterday", unread:0,
    messages:[
      {id:1, from:"me",   text:"Hey Priya! What are you reading lately?", time:"Yesterday"},
      {id:2, from:"them", text:"Just started a new book actually!",        time:"Yesterday"},
    ]
  },
];

export const BROWSE_EXTRA = [
  {
    id:5, name:"James", age:28, location:"London, UK", emoji:"📸", bg:"#0f1f2e",
    interests:["Photography","Hiking","Tech"], match:91, online:false, points:310,
    bio:"Chasing golden hour light and mountain trails.", mutualInterests:["Hiking","Tech"]
  },
  {
    id:6, name:"Luca", age:29, location:"Milan, IT", emoji:"🍕", bg:"#1a1010",
    interests:["Cooking","Fashion","Food"], match:83, online:false, points:140,
    bio:"I cook better than I text. Come over and I'll prove it.", mutualInterests:["Cooking","Food"]
  },
  {
    id:7, name:"Yuki", age:23, location:"Tokyo, JP", emoji:"🌸", bg:"#1a0f20",
    interests:["Art","Gaming","Music"], match:81, online:true, points:190,
    bio:"Manga artist and lo-fi music collector.", mutualInterests:["Art","Music"]
  },
  {
    id:8, name:"Marcus", age:31, location:"Toronto, CA", emoji:"🏃", bg:"#0f1f1a",
    interests:["Fitness","Hiking","Sports"], match:78, online:false, points:120,
    bio:"Marathon runner and weekend basketball player.", mutualInterests:["Fitness"]
  },
];

export const ALL_BROWSE = [...MATCHES_DATA, ...BROWSE_EXTRA];

export const LEVELS = [
  { level:1, name:"Spark",       min:0,    emoji:"✦", color:"#9ca3af" },
  { level:2, name:"Flame",       min:200,  emoji:"🔥", color:"#ffa94d" },
  { level:3, name:"Blaze",       min:500,  emoji:"⚡", color:"#e8ff47" },
  { level:4, name:"Nova",        min:1000, emoji:"🌟", color:"#c4b9ff" },
  { level:5, name:"Sparq Elite", min:2000, emoji:"💎", color:"#67e8f9" },
];

export const REWARDS_DATA = [
  { id:1,  level:1, title:"Basic Matching",    desc:"Match with people based on shared interests.",           icon:"🎯", pts:0,    category:"Matching",   unlocked:true  },
  { id:2,  level:1, title:"Standard Chat",     desc:"Send and receive unlimited text messages.",              icon:"💬", pts:0,    category:"Chat",       unlocked:true  },
  { id:3,  level:1, title:"Word Association",  desc:"Play the word association icebreaker game.",             icon:"🔤", pts:0,    category:"Games",      unlocked:true  },
  { id:4,  level:2, title:"Interest Trivia",   desc:"Unlock the trivia icebreaker — challenge your matches.", icon:"🧠", pts:200,  category:"Games",      unlocked:false },
  { id:5,  level:2, title:"Emoji Reactions",   desc:"React to messages with a full emoji set.",               icon:"😍", pts:200,  category:"Chat",       unlocked:false },
  { id:6,  level:2, title:"Profile Boost",     desc:"Boost your profile visibility for 24 hours.",            icon:"🚀", pts:200,  category:"Visibility", unlocked:false },
  { id:7,  level:3, title:"Global Matching",   desc:"Match with people from anywhere in the world.",          icon:"🌍", pts:500,  category:"Matching",   unlocked:false },
  { id:8,  level:3, title:"Voice Messages",    desc:"Send short voice notes in chat.",                        icon:"🎙️", pts:500,  category:"Chat",       unlocked:false },
  { id:9,  level:3, title:"Super Like",        desc:"Send 3 super likes per day to stand out.",               icon:"⚡", pts:500,  category:"Matching",   unlocked:false },
  { id:10, level:3, title:"Who Liked You",     desc:"See everyone who has liked your profile.",               icon:"👀", pts:500,  category:"Visibility", unlocked:false },
  { id:11, level:4, title:"Priority Matching", desc:"Your profile shown first to every new user.",            icon:"🎖️", pts:1000, category:"Matching",   unlocked:false },
  { id:12, level:4, title:"Video Messages",    desc:"Send short video clips in chat.",                        icon:"🎥", pts:1000, category:"Chat",       unlocked:false },
  { id:13, level:4, title:"Advanced Filters",  desc:"Filter matches by age, location, interests and more.",  icon:"🔧", pts:1000, category:"Matching",   unlocked:false },
  { id:14, level:5, title:"Sparq Elite Badge", desc:"Exclusive badge showing your Elite status.",             icon:"💎", pts:2000, category:"Profile",    unlocked:false },
  { id:15, level:5, title:"Unlimited Boosts",  desc:"Boost your profile as many times as you want daily.",   icon:"🌠", pts:2000, category:"Visibility", unlocked:false },
];

export const WORD_CHAINS = [
  ["Ocean","Wave","Surf","Board","Game","Night","Star","Light"],
  ["Coffee","Warm","Cozy","Home","Heart","Beat","Music","Soul"],
  ["Travel","Map","Road","Trip","Film","Frame","Art","Color"],
];

export const TRIVIA_QS = [
  { q:"Which city is known as the City of Love?",    options:["Rome","Paris","Venice","Barcelona"],            answer:1, category:"Travel"  },
  { q:"What genre of music originated in Jamaica?",  options:["Salsa","Bossa Nova","Reggae","Calypso"],        answer:2, category:"Music"   },
  { q:"The Mona Lisa was painted by?",               options:["Picasso","Van Gogh","Da Vinci","Monet"],        answer:2, category:"Art"     },
  { q:"What does 'RPG' stand for in gaming?",        options:["Real Play Game","Role Playing Game","Run Play Go","Rapid Play Gaming"], answer:1, category:"Gaming" },
  { q:"Main ingredient in guacamole?",               options:["Mango","Avocado","Tomato","Lime"],              answer:1, category:"Food"   },
];

export const AUTO_REPLIES = [
  "Haha that's so true 😄",
  "Tell me more about that!",
  "Oh interesting!",
  "We should play the trivia game sometime ⚡",
  "I was thinking the same thing!",
  "That's so cool!",
];
