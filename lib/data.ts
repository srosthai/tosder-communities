export type TravelStyle =
  | "Solo"
  | "Couple"
  | "Family"
  | "Friends"
  | "Slow travel";

export type TimeOfDay = "Morning" | "Afternoon" | "Evening";

export type Stop = {
  id: string;
  place: string;
  time: TimeOfDay;
  description: string;
  cost: number;
  tip?: string;
  duration?: string;
  mapUrl: string;
};

export type ItineraryDay = {
  day: number;
  title: string;
  note: string;
  stops: Stop[];
};

export type Creator = {
  id: string;
  name: string;
  avatar: string;
  location: string;
  rank: number;
  score: number;
  bio: string;
  joined: string;
  specialties: string[];
};

export type Template = {
  id: string;
  title: string;
  province: string;
  provinceSlug: string;
  days: number;
  nights: number;
  budget: number;
  style: TravelStyle;
  cover: string;
  coverAlt: string;
  coverCredit: string;
  coverCreditUrl: string;
  summary: string;
  creatorId: string;
  likes: number;
  saves: number;
  used: number;
  createdAt: string;
  featured?: boolean;
  tags: string[];
  itinerary: ItineraryDay[];
};

export type Province = {
  slug: string;
  name: string;
  khmer: string;
  image: string;
  imageAlt: string;
  count: number;
  note: string;
};

const maps = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

const s = (
  id: string,
  place: string,
  time: TimeOfDay,
  description: string,
  cost: number,
  tip?: string,
  duration?: string,
  mapQuery?: string,
): Stop => ({
  id,
  place,
  time,
  description,
  cost,
  tip,
  duration,
  mapUrl: maps(mapQuery ?? `${place}, Cambodia`),
});

export const creators: Creator[] = [
  {
    id: "dara-lim",
    name: "Dara Lim",
    avatar: "/avatars/creator-1.jpg",
    location: "Siem Reap",
    rank: 1,
    score: 9.8,
    bio: "Temple nerd, sunrise chaser, and a firm believer that the best route is the one with a long lunch in the middle. I write for travelers who would rather see three places well than eight badly.",
    joined: "March 2024",
    specialties: ["Angkor", "Solo routes", "Photography"],
  },
  {
    id: "sreyneang-keo",
    name: "Sreyneang Keo",
    avatar: "/avatars/creator-2.jpg",
    location: "Koh Rong",
    rank: 2,
    score: 9.5,
    bio: "Island local, boat skeptic, and finder of the quiet end of every beach. My routes are built around tide times, small kitchens, and leaving the phone in the bungalow.",
    joined: "June 2024",
    specialties: ["Islands", "Couples", "Slow days"],
  },
  {
    id: "vuthy-chhay",
    name: "Vuthy Chhay",
    avatar: "/avatars/creator-3.jpg",
    location: "Kampot",
    rank: 3,
    score: 9.1,
    bio: "I ride the same roads until they turn into stories. Pepper farms, river bends, and the kind of guesthouse where somebody remembers your coffee order.",
    joined: "January 2024",
    specialties: ["Slow travel", "Food", "Motorbike"],
  },
  {
    id: "chenda-meas",
    name: "Chenda Meas",
    avatar: "/avatars/creator-4.jpg",
    location: "Battambang",
    rank: 4,
    score: 8.7,
    bio: "Bicycle routes, rice-field sunsets, and practical plans for families who would like everyone to still be speaking at dinner. Local trains are always part of the answer.",
    joined: "August 2024",
    specialties: ["Families", "Cycling", "Countryside"],
  },
  {
    id: "rithy-nou",
    name: "Rithy Nou",
    avatar: "/avatars/creator-5.jpg",
    location: "Phnom Penh",
    rank: 5,
    score: 8.4,
    bio: "Weekend escape artist. I test every route with one small backpack and a strict rule: no more than two hours in a vehicle between good cups of coffee.",
    joined: "February 2025",
    specialties: ["Weekends", "Cities", "Coffee"],
  },
  {
    id: "sovann-prak",
    name: "Sovann Prak",
    avatar: "/avatars/creator-6.jpg",
    location: "Siem Reap",
    rank: 6,
    score: 8.2,
    bio: "Temple guide turned route-maker. I plan around heat, crowds, and the shortest possible distance back to a cold drink.",
    joined: "May 2025",
    specialties: ["Guides", "Families", "Angkor"],
  },
];

export const provinces: Province[] = [
  {
    slug: "siem-reap",
    name: "Siem Reap",
    khmer: "សៀមរាប",
    image: "/images/angkor-hero.webp",
    imageAlt: "The towers of Angkor Wat reflected in water at sunrise",
    count: 42,
    note: "Temples, rice fields, and the best breakfast streets in the north.",
  },
  {
    slug: "koh-rong",
    name: "Koh Rong",
    khmer: "កោះរ៉ុង",
    image: "/images/koh-rong.webp",
    imageAlt: "A quiet white beach meeting clear turquoise water on Koh Rong",
    count: 18,
    note: "Island time without the ferry-party itinerary.",
  },
  {
    slug: "kampot",
    name: "Kampot",
    khmer: "កំពត",
    image: "/images/kampot.webp",
    imageAlt: "Boats moored along the Kampot riverfront",
    count: 16,
    note: "Pepper farms, river sunsets, and very good noodles.",
  },
  {
    slug: "mondulkiri",
    name: "Mondulkiri",
    khmer: "មណ្ឌលគិរី",
    image: "/images/mondulkiri.webp",
    imageAlt: "A waterfall running through the green forest of Mondulkiri",
    count: 11,
    note: "Cool air, pine hills, and the long way around.",
  },
  {
    slug: "phnom-penh",
    name: "Phnom Penh",
    khmer: "ភ្នំពេញ",
    image: "/images/phnom-penh.webp",
    imageAlt: "The golden spires of the Royal Palace in Phnom Penh",
    count: 23,
    note: "Markets, galleries, and a coffee scene worth a detour.",
  },
  {
    slug: "battambang",
    name: "Battambang",
    khmer: "បាត់ដំបង",
    image: "/images/siem-reap-rice.webp",
    imageAlt: "Rice fields and palm trees in the Cambodian countryside",
    count: 9,
    note: "Flat roads, old shophouses, and bicycles by default.",
  },
  {
    slug: "kep",
    name: "Kep",
    khmer: "កែប",
    image: "/images/kep.webp",
    imageAlt: "Seafood skewers cooking over charcoal at the Kep crab market",
    count: 7,
    note: "Crab, pepper, and a coastline built for a slow lunch.",
  },
  {
    slug: "preah-vihear",
    name: "Preah Vihear",
    khmer: "ព្រះវិហារ",
    image: "/images/koh-ker.webp",
    imageAlt: "Ancient stone ruins surrounded by jungle at Koh Ker",
    count: 5,
    note: "Border temples, forest roads, and very few tour buses.",
  },
];

export const templates: Template[] = [
  {
    id: "temples-before-the-tour-buses",
    title: "Temples before the tour buses",
    province: "Siem Reap",
    provinceSlug: "siem-reap",
    days: 3,
    nights: 2,
    budget: 145,
    style: "Solo",
    cover: "/images/angkor-dawn.webp",
    coverAlt: "Angkor Wat at dawn with its towers reflected in the pond",
    coverCredit: "David Sim / CC BY 2.0",
    coverCreditUrl:
      "https://commons.wikimedia.org/wiki/File:Dawn_at_the_temple_Ankor_Wat_at_sunrise,_Siem_Reap,_Cambodia.jpg",
    summary:
      "The big three temples, run backwards. Start east, sleep through the worst heat, and reach Angkor Wat before the first coach arrives.",
    creatorId: "dara-lim",
    likes: 324,
    saves: 187,
    used: 64,
    createdAt: "2026-11-18",
    featured: true,
    tags: ["Angkor", "Sunrise", "Walking"],
    itinerary: [
      {
        day: 1,
        title: "Arrive, then head east",
        note: "Keep the first day small. You will thank yourself at 4:40am tomorrow.",
        stops: [
          s(
            "sr-1",
            "Psar Chas market breakfast",
            "Morning",
            "Start with num banh chok from a stall near the old market. Sit where the motorbike drivers sit; the table turnover tells you everything.",
            3,
            "Carry small riel notes. Most stalls cannot break a $20.",
            "45 min",
            "Psar Chas, Siem Reap",
          ),
          s(
            "sr-2",
            "Banteay Srei",
            "Afternoon",
            "The pink sandstone carvings are best in low afternoon light. It is a 45-minute drive from town, so use the ride to cool down.",
            37,
            "The $37 Angkor pass covers this temple and the next two days.",
            "2 hours",
            "Banteay Srei, Cambodia",
          ),
          s(
            "sr-3",
            "Riverside dinner at Sivatha",
            "Evening",
            "Grilled fish, morning glory, and a slow walk back along the river. Avoid the loudest corner of Pub Street.",
            8,
            "Ask for the local menu, not the tourist one.",
            "1.5 hours",
            "Sivatha Boulevard, Siem Reap",
          ),
        ],
      },
      {
        day: 2,
        title: "The big circuit, backwards",
        note: "Sunrise at Angkor Wat, then move against the usual clockwise flow.",
        stops: [
          s(
            "sr-4",
            "Angkor Wat sunrise",
            "Morning",
            "Enter from the west causeway before 5:20am and walk past the reflecting pond to the north library steps. Most people stop at the first water.",
            0,
            "The one-day pass is already in your pocket. Bring a light rain shell and a headlamp.",
            "3 hours",
            "Angkor Wat, Cambodia",
          ),
          s(
            "sr-5",
            "Ta Prohm",
            "Afternoon",
            "Tree roots, cool corridors, and a good place to sit out the hottest hour. Enter from the east gate to avoid the main tour flow.",
            0,
            "The wooden walkways are one-way in places. Follow the arrows rather than backtracking.",
            "1.5 hours",
            "Ta Prohm, Cambodia",
          ),
          s(
            "sr-6",
            "Phare circus",
            "Evening",
            "A genuinely good hour of acrobatics, live music, and Khmer storytelling. Book the 8pm show and eat at the attached cafe.",
            18,
            "Seats are first-come within the tent. Arrive 20 minutes early.",
            "2 hours",
            "Phare Circus, Siem Reap",
          ),
        ],
      },
      {
        day: 3,
        title: "A slow morning, then the lake",
        note: "No alarms. Let the last morning belong to the town, not a checklist.",
        stops: [
          s(
            "sr-7",
            "Bayon and the faces",
            "Morning",
            "Go at 7:30am while the towers are still cool. Walk the outer gallery first, then climb to the upper terrace as the light comes across the faces.",
            0,
            "The upper level has steep steps and queues. It is worth it, but not in flip-flops.",
            "1.5 hours",
            "Bayon Temple, Cambodia",
          ),
          s(
            "sr-8",
            "Tonle Sap stilt village",
            "Afternoon",
            "Take the road to Kompong Khleang rather than the closest floating village. The ride is longer, the village is real, and the boats are fewer.",
            25,
            "Agree on the boat price before boarding and skip any stop with caged animals.",
            "3 hours",
            "Kompong Khleang, Cambodia",
          ),
          s(
            "sr-9",
            "Night market noodles",
            "Evening",
            "Finish with kuy teav and a cold sugarcane juice. Buy your bus ticket from a proper agent, not a hotel desk.",
            6,
            "The night market is cash-only. Keep the last of your riel for dinner.",
            "1 hour",
            "Siem Reap Night Market",
          ),
        ],
      },
    ],
  },
  {
    id: "koh-rong-without-the-party",
    title: "Koh Rong without the party",
    province: "Koh Rong",
    provinceSlug: "koh-rong",
    days: 4,
    nights: 3,
    budget: 210,
    style: "Couple",
    cover: "/images/lazy-beach.webp",
    coverAlt: "Two chairs under a tree on a quiet beach at Koh Rong Sanloem",
    coverCredit: "Treehill / CC BY-SA 4.0",
    coverCreditUrl:
      "https://commons.wikimedia.org/wiki/File:Lazy_Beach,_Koh_Rong_Sanloem.jpg",
    summary:
      "South end of the island, no speakers, and a ferry time that gives you one more morning in the water. Built for two people who like a little silence.",
    creatorId: "sreyneang-keo",
    likes: 287,
    saves: 205,
    used: 51,
    createdAt: "2026-11-15",
    tags: ["Island", "Beach", "Couples"],
    itinerary: [
      {
        day: 1,
        title: "Ferry, then nothing",
        note: "Take the early boat. The afternoon transfer is where the weekend crowd lands.",
        stops: [
          s(
            "kr-1",
            "Sihanoukville pier",
            "Morning",
            "Buy the fast-ferry ticket at the counter, not from a roadside agent. Sit on the open deck if the sea is calm.",
            28,
            "Keep your return ticket in your phone case. The signal on the island is patchy.",
            "2 hours",
            "Sihanoukville Autonomous Port",
          ),
          s(
            "kr-2",
            "Long Set Beach bungalow check-in",
            "Afternoon",
            "Drop bags, walk the full length of the beach, and pick the spot with the least furniture. Most bungalows are simple and that is the point.",
            70,
            "Ask for a fan room away from the generator.",
            "1 hour",
            "Long Set Beach, Koh Rong",
          ),
          s(
            "kr-3",
            "Sunset swim and beach barbecue",
            "Evening",
            "Fresh fish, rice, and a plastic chair at the waterline. Bring a torch for the walk back.",
            12,
            "Confirm the price per kilo before the fish goes on the grill.",
            "2 hours",
            "Long Set Beach, Koh Rong",
          ),
        ],
      },
      {
        day: 2,
        title: "The long walk south",
        note: "A full day on foot, with two swimming stops and nowhere to be.",
        stops: [
          s(
            "kr-4",
            "Walk to Sok San village",
            "Morning",
            "Follow the coast south for about two hours. The path is shaded in patches and crosses a small stream.",
            0,
            "Start before 8am. There is no reliable water source until the village.",
            "2.5 hours",
            "Sok San Village, Koh Rong",
          ),
          s(
            "kr-5",
            "Lazy Beach",
            "Afternoon",
            "A deep bay with calm water and a small restaurant. This is the payoff for the walk.",
            8,
            "Bring cash; the nearest ATM is back on the mainland.",
            "3 hours",
            "Lazy Beach, Koh Rong Sanloem",
          ),
          s(
            "kr-6",
            "Night paddle",
            "Evening",
            "Bioluminescent plankton is best on a dark moon. Go with a local guide and no torch.",
            15,
            "Do not touch the coral. Float, look, and let the water do the work.",
            "1.5 hours",
            "Long Set Beach, Koh Rong",
          ),
        ],
      },
      {
        day: 3,
        title: "A boat, a book, a nap",
        note: "The unplanned day is part of the route.",
        stops: [
          s(
            "kr-7",
            "Snorkel trip to the small islands",
            "Morning",
            "A half-day boat around the northern coves. Choose a small boat with a maximum of eight passengers.",
            20,
            "Reef-safe sunscreen only. Better yet, wear a shirt.",
            "3 hours",
            "Koh Rong, Cambodia",
          ),
          s(
            "kr-8",
            "Hammock afternoon",
            "Afternoon",
            "Read, sleep, repeat. The bungalow has nowhere to be.",
            0,
            undefined,
            "3 hours",
            "Long Set Beach, Koh Rong",
          ),
          s(
            "kr-9",
            "Koh Touch night market",
            "Evening",
            "If you want a little noise, take a shared boat to Koh Touch for noodles and people-watching, then come back to the quiet side.",
            14,
            "The last shared boat back leaves around 9pm. Confirm the time on arrival.",
            "2 hours",
            "Koh Touch, Koh Rong",
          ),
        ],
      },
      {
        day: 4,
        title: "One last swim",
        note: "Book the afternoon ferry and keep the morning empty.",
        stops: [
          s(
            "kr-10",
            "Morning swim at Long Set",
            "Morning",
            "The water is glass before 9am. Walk to the north end where the sand is wider.",
            0,
            undefined,
            "1 hour",
            "Long Set Beach, Koh Rong",
          ),
          s(
            "kr-11",
            "Ferry back to Sihanoukville",
            "Afternoon",
            "Take the 1pm boat. You will be back on the mainland before the afternoon rain.",
            28,
            "Sit on the left side for the better view of the islands.",
            "2 hours",
            "Sihanoukville Autonomous Port",
          ),
        ],
      },
    ],
  },
  {
    id: "the-slow-kampot-loop",
    title: "The slow Kampot loop",
    province: "Kampot",
    provinceSlug: "kampot",
    days: 3,
    nights: 2,
    budget: 110,
    style: "Slow travel",
    cover: "/images/kampot.webp",
    coverAlt: "Wooden boats on the Kampot River with the bridge in the distance",
    coverCredit: "Adam Jones / CC BY-SA 2.0",
    coverCreditUrl:
      "https://commons.wikimedia.org/wiki/File:Kampot_Riverfront_Scene_-_Kampot_-_Cambodia_(48501740381).jpg",
    summary:
      "A river town at walking pace: pepper farm, a long lunch, and a sunset boat that leaves when it leaves.",
    creatorId: "vuthy-chhay",
    likes: 198,
    saves: 156,
    used: 42,
    createdAt: "2026-11-11",
    tags: ["River", "Food", "Slow"],
    itinerary: [
      {
        day: 1,
        title: "Riverfront, immediately",
        note: "Do not overplan Kampot. The town rewards wandering.",
        stops: [
          s(
            "kp-1",
            "Kampot riverfront walk",
            "Morning",
            "Start at the old bridge and walk south with the river on your left. The shophouses are the good part.",
            0,
            undefined,
            "1 hour",
            "Kampot Old Bridge",
          ),
          s(
            "kp-2",
            "La Plantation pepper farm",
            "Afternoon",
            "A guided walk through the pepper rows, then a tasting that will ruin supermarket pepper for you.",
            12,
            "Book the 2pm tour the day before. The road is dusty; bring a buff.",
            "3 hours",
            "La Plantation, Kampot",
          ),
          s(
            "kp-3",
            "Sunset boat",
            "Evening",
            "A small wooden boat, a cooler of drinks, and the sun dropping behind the mountains. Two hours is enough.",
            10,
            "Choose a boat with life jackets visible, not stored under a seat.",
            "2 hours",
            "Kampot River",
          ),
        ],
      },
      {
        day: 2,
        title: "Mountains and a long lunch",
        note: "Rent a scooter only if you are comfortable on unpaved roads.",
        stops: [
          s(
            "kp-4",
            "Bokor National Park",
            "Morning",
            "Ride up early before the clouds thicken. The old hill station is eerie, and the views open on the way up.",
            5,
            "Bring a jacket. It is noticeably cooler at the top.",
            "4 hours",
            "Bokor National Park, Cambodia",
          ),
          s(
            "kp-5",
            "Crab shacks at Kep",
            "Afternoon",
            "Thirty minutes south for crab cooked with Kampot pepper. Pick the tank yourself and agree on the weight.",
            18,
            "Kep is a lunch stop, not an overnight. The market closes early.",
            "2 hours",
            "Kep Crab Market, Cambodia",
          ),
          s(
            "kp-6",
            "Night market noodles",
            "Evening",
            "Back in town, follow the smoke to the noodle stalls near the durian roundabout.",
            5,
            undefined,
            "1 hour",
            "Kampot Night Market",
          ),
        ],
      },
      {
        day: 3,
        title: "One more coffee",
        note: "The best route out of Kampot includes a proper breakfast.",
        stops: [
          s(
            "kp-7",
            "Riverside coffee",
            "Morning",
            "A slow breakfast at one of the old-shop cafes. Order the iced coffee with condensed milk.",
            4,
            "Most cafes open at 7am and close by 11am.",
            "1 hour",
            "Kampot Riverside",
          ),
          s(
            "kp-8",
            "Phnom Chhnork cave",
            "Afternoon",
            "A short climb to a small brick temple inside a limestone cave. Go before the tour vans.",
            3,
            "Wear shoes with grip. The steps are uneven and can be slippery.",
            "1.5 hours",
            "Phnom Chhnork, Kampot",
          ),
        ],
      },
    ],
  },
  {
    id: "red-roads-to-mondulkiri",
    title: "Red roads to Mondulkiri",
    province: "Mondulkiri",
    provinceSlug: "mondulkiri",
    days: 5,
    nights: 4,
    budget: 260,
    style: "Friends",
    cover: "/images/mondulkiri.webp",
    coverAlt: "Bou Sra waterfall flowing through forest in Mondulkiri",
    coverCredit: "Dtfman / CC BY-SA 3.0",
    coverCreditUrl:
      "https://commons.wikimedia.org/wiki/File:Bou_Sra_Waterfall,_Mondulkiri,_Cambodia.jpg",
    summary:
      "A five-day loop for people who like dust, waterfalls, and the feeling of being far from the coast. Built for a small group with a shared van.",
    creatorId: "rithy-nou",
    likes: 176,
    saves: 121,
    used: 29,
    createdAt: "2026-11-08",
    tags: ["Waterfalls", "Road trip", "Nature"],
    itinerary: [
      {
        day: 1,
        title: "Phnom Penh to Sen Monorom",
        note: "A long driving day. Leave early and split the driving.",
        stops: [
          s(
            "mk-1",
            "Depart Phnom Penh",
            "Morning",
            "Take the National Road 6 east, then turn north at Chhlong. The road is sealed most of the way and the last section is red dust.",
            0,
            "Download offline maps. There are long stretches with no signal.",
            "5 hours",
            "Chhlong, Kratie",
          ),
          s(
            "mk-2",
            "Sen Monorom check-in",
            "Afternoon",
            "A simple guesthouse or eco-lodge on the edge of town. Drop bags and walk to the market for fruit.",
            45,
            "Book ahead in the cool season; rooms are limited.",
            "1 hour",
            "Sen Monorom, Mondulkiri",
          ),
          s(
            "mk-3",
            "Market dinner",
            "Evening",
            "Grilled chicken, sticky rice, and a table on the pavement. Sleep early.",
            7,
            undefined,
            "1.5 hours",
            "Sen Monorom Market",
          ),
        ],
      },
      {
        day: 2,
        title: "Waterfall day",
        note: "Two waterfalls, one very good swim, and a picnic.",
        stops: [
          s(
            "mk-4",
            "Bou Sra waterfall",
            "Morning",
            "The main fall is loud and easy to reach. Walk the lower path for a quieter pool.",
            4,
            "The rocks are slippery. Go barefoot only at the edges.",
            "3 hours",
            "Bou Sra Waterfall, Cambodia",
          ),
          s(
            "mk-5",
            "Local coffee stop",
            "Afternoon",
            "Mondulkiri coffee is grown in the hills. Find a roadside stall and take your time.",
            3,
            undefined,
            "1 hour",
            "Sen Monorom, Cambodia",
          ),
          s(
            "mk-6",
            "Sunset at the hill viewpoint",
            "Evening",
            "A short drive east of town for the last light over the pine hills.",
            0,
            "Bring a layer. It gets cold quickly after sunset.",
            "1.5 hours",
            "Sen Monorom viewpoint",
          ),
        ],
      },
      {
        day: 3,
        title: "Into the forest",
        note: "A guided day with the Bunong community, arranged locally.",
        stops: [
          s(
            "mk-7",
            "Community forest walk",
            "Morning",
            "A local guide explains the forest medicines, resin trees, and the community's land. Go with a group that pays guides directly.",
            25,
            "Ask before photographing people or homes.",
            "4 hours",
            "Mondulkiri, Cambodia",
          ),
          s(
            "mk-8",
            "Elephant sanctuary afternoon",
            "Afternoon",
            "Choose a sanctuary that does not offer riding. The good ones let the elephants decide where the walk goes.",
            40,
            "Book directly with the sanctuary, not a hotel reseller.",
            "3 hours",
            "Mondulkiri Project",
          ),
          s(
            "mk-9",
            "Bonfire dinner",
            "Evening",
            "Back at the lodge for rice, grilled vegetables, and an early night.",
            10,
            undefined,
            "2 hours",
            "Sen Monorom, Mondulkiri",
          ),
        ],
      },
      {
        day: 4,
        title: "The long way back",
        note: "A different road south, with a river stop.",
        stops: [
          s(
            "mk-10",
            "Chrey Thom waterfall",
            "Morning",
            "A smaller fall with fewer visitors. The road in is rough but manageable in a pickup.",
            3,
            "Ask locally about the road condition before leaving town.",
            "2 hours",
            "Chrey Thom Waterfall, Mondulkiri",
          ),
          s(
            "mk-11",
            "Kratie river stop",
            "Afternoon",
            "Break the drive at Kratie for a late lunch by the Mekong.",
            8,
            undefined,
            "2 hours",
            "Kratie, Cambodia",
          ),
          s(
            "mk-12",
            "Phnom Penh arrival",
            "Evening",
            "Back in the city, drop the van and find the nearest cold beer.",
            6,
            undefined,
            "1 hour",
            "Phnom Penh, Cambodia",
          ),
        ],
      },
      {
        day: 5,
        title: "A city morning",
        note: "Keep one day in Phnom Penh before flying out.",
        stops: [
          s(
            "mk-13",
            "Russian Market breakfast",
            "Morning",
            "Strong coffee, noodles, and a walk through the stalls before the heat.",
            4,
            "Go before 9am for the best light and the least crowd.",
            "1.5 hours",
            "Russian Market, Phnom Penh",
          ),
          s(
            "mk-14",
            "National Museum",
            "Afternoon",
            "A cool, calm collection of Khmer sculpture. A good last stop before the airport.",
            10,
            "The audio guide is worth the extra few dollars.",
            "2 hours",
            "National Museum of Cambodia",
          ),
        ],
      },
    ],
  },
  {
    id: "phnom-penh-in-two-long-days",
    title: "Phnom Penh in two long days",
    province: "Phnom Penh",
    provinceSlug: "phnom-penh",
    days: 2,
    nights: 1,
    budget: 70,
    style: "Solo",
    cover: "/images/phnom-penh.webp",
    coverAlt: "The golden spires of the Royal Palace against a blue sky",
    coverCredit: "Marcin Konsek / CC BY-SA 4.0",
    coverCreditUrl:
      "https://commons.wikimedia.org/wiki/File:2016_Phnom_Penh,_Pa%C5%82ac_Kr%C3%B3lewski,_Pawilon_Chanchhaya_(02).jpg",
    summary:
      "A compact city route built around markets, museums, and the best iced coffee in the old quarter. No rush, no tuk-tuk every ten minutes.",
    creatorId: "dara-lim",
    likes: 214,
    saves: 143,
    used: 38,
    createdAt: "2026-10-30",
    tags: ["City", "Food", "Museums"],
    itinerary: [
      {
        day: 1,
        title: "Old quarter to the river",
        note: "Walk the first half. The city is more legible on foot than from the back of a tuk-tuk.",
        stops: [
          s(
            "pp-1",
            "Central Market",
            "Morning",
            "Art deco dome, cheap breakfast, and a good introduction to the city's trading rhythm.",
            3,
            "The food stalls on the north side are better than the tourist rows.",
            "1.5 hours",
            "Central Market, Phnom Penh",
          ),
          s(
            "pp-2",
            "National Museum",
            "Afternoon",
            "A cool courtyard and the country's best collection of Khmer sculpture.",
            10,
            "Closed for lunch. Go at 2pm.",
            "2 hours",
            "National Museum of Cambodia",
          ),
          s(
            "pp-3",
            "Riverside sunset walk",
            "Evening",
            "Follow the promenade north as the light goes gold. Eat at a small Khmer restaurant one street back.",
            9,
            undefined,
            "2 hours",
            "Riverside, Phnom Penh",
          ),
        ],
      },
      {
        day: 2,
        title: "The harder history, then the good coffee",
        note: "Leave the afternoon open. The morning is heavy.",
        stops: [
          s(
            "pp-4",
            "Tuol Sleng Genocide Museum",
            "Morning",
            "A difficult but essential visit. Take the audio guide and give yourself time.",
            8,
            "Go early and plan something light afterwards.",
            "2.5 hours",
            "Tuol Sleng Genocide Museum",
          ),
          s(
            "pp-5",
            "Lunch at a local kitchen",
            "Afternoon",
            "A simple rice-and-curry lunch, then a long coffee. The city does not need to be rushed.",
            7,
            undefined,
            "1.5 hours",
            "Phnom Penh, Cambodia",
          ),
          s(
            "pp-6",
            "Russian Market",
            "Evening",
            "Souvenirs, fabric, and a final bowl of noodles before the bus.",
            5,
            "The market is busiest at 5pm. Go at 4pm.",
            "2 hours",
            "Russian Market, Phnom Penh",
          ),
        ],
      },
    ],
  },
  {
    id: "battambang-by-bicycle",
    title: "Battambang by bicycle",
    province: "Battambang",
    provinceSlug: "battambang",
    days: 2,
    nights: 1,
    budget: 65,
    style: "Couple",
    cover: "/images/siem-reap-rice.webp",
    coverAlt: "A patchwork of rice fields and palm trees in the Cambodian countryside",
    coverCredit: "LBM1948 / CC BY-SA 4.0",
    coverCreditUrl:
      "https://commons.wikimedia.org/wiki/File:Siem_Reap,_varios_05.jpg",
    summary:
      "A flat, generous loop through rice fields, a bamboo train, and a village lunch. The kind of day that makes you want to stay another night.",
    creatorId: "chenda-meas",
    likes: 156,
    saves: 98,
    used: 22,
    createdAt: "2026-10-26",
    tags: ["Cycling", "Countryside", "Couples"],
    itinerary: [
      {
        day: 1,
        title: "Town, then the rice fields",
        note: "Rent bikes the night before and check the brakes.",
        stops: [
          s(
            "bb-1",
            "Old shophouse breakfast",
            "Morning",
            "Find a noodle stall near the market and watch the town wake up.",
            4,
            undefined,
            "1 hour",
            "Battambang Market",
          ),
          s(
            "bb-2",
            "Bicycle loop to Wat Kor",
            "Afternoon",
            "A flat 12km loop through villages and rice fields. Stop for palm sugar and a cold drink.",
            5,
            "Start by 3pm to be back before dark.",
            "3 hours",
            "Wat Kor, Battambang",
          ),
          s(
            "bb-3",
            "Riverside dinner",
            "Evening",
            "Simple grilled fish and rice near the river. The town gets quiet early.",
            8,
            undefined,
            "1.5 hours",
            "Battambang Riverside",
          ),
        ],
      },
      {
        day: 2,
        title: "Bamboo train and a long lunch",
        note: "Ride the bamboo train early, then let the afternoon slow down.",
        stops: [
          s(
            "bb-4",
            "Bamboo train",
            "Morning",
            "A short, strange, wonderful ride on a wooden platform. Go at 8am before the tour groups.",
            5,
            "Bring a hat. There is no shade on the track.",
            "1.5 hours",
            "Bamboo Train, Battambang",
          ),
          s(
            "bb-5",
            "Village lunch",
            "Afternoon",
            "A family-run kitchen on the road back to town. Ask what was cooked that morning.",
            6,
            "Bring cash. There are no card machines on the loop.",
            "1.5 hours",
            "Battambang countryside",
          ),
          s(
            "bb-6",
            "Phnom Sampeau sunset",
            "Evening",
            "Ride up for the view and the bats leaving the cave at dusk. A strange, memorable end to the day.",
            3,
            "The road up is steep. Walk the last section if you are unsure.",
            "2 hours",
            "Phnom Sampeau, Battambang",
          ),
        ],
      },
    ],
  },
  {
    id: "kep-crab-and-pepper",
    title: "Kep, crab & pepper",
    province: "Kep",
    provinceSlug: "kep",
    days: 2,
    nights: 1,
    budget: 95,
    style: "Couple",
    cover: "/images/kep-beach.webp",
    coverAlt: "A quiet stretch of Kep beach with the national park hills behind",
    coverCredit: "PsamatheM / CC BY-SA 4.0",
    coverCreditUrl:
      "https://commons.wikimedia.org/wiki/File:06-Kep_Beach_Cambodia-nX-19.jpg",
    summary:
      "A two-day eating route with a swim in between. Crab at the market, pepper from the farm, and a sunset that does most of the work.",
    creatorId: "sreyneang-keo",
    likes: 171,
    saves: 124,
    used: 27,
    createdAt: "2026-10-19",
    tags: ["Seafood", "Coast", "Weekend"],
    itinerary: [
      {
        day: 1,
        title: "Market lunch, then the sea",
        note: "Arrive hungry. This is the whole point.",
        stops: [
          s(
            "kep-1",
            "Kep crab market",
            "Morning",
            "Pick a crab from the tanks, agree on the weight, and have it cooked with green pepper. Eat with rice and a cold drink.",
            18,
            "The market is busiest at noon. Go at 11am for the best pick.",
            "2 hours",
            "Kep Crab Market, Cambodia",
          ),
          s(
            "kep-2",
            "Kep National Park walk",
            "Afternoon",
            "A shaded loop through the old hill station with sea views and a lot of butterflies.",
            0,
            "Wear trainers. The path is rocky in places.",
            "2 hours",
            "Kep National Park, Cambodia",
          ),
          s(
            "kep-3",
            "Sunset at the pier",
            "Evening",
            "A simple end: sit on the pier, watch the fishing boats, and eat a final plate of prawns.",
            9,
            undefined,
            "1.5 hours",
            "Kep Pier, Cambodia",
          ),
        ],
      },
      {
        day: 2,
        title: "Pepper farm and a slow exit",
        note: "Do not leave without buying a small bag of pepper.",
        stops: [
          s(
            "kep-4",
            "Pepper farm tour",
            "Morning",
            "A short tour of the vines and a tasting of white, black, and red pepper. The farm cafe does a good breakfast.",
            8,
            "Ask about the drying process; it is the most interesting part.",
            "2 hours",
            "Kep pepper farm, Cambodia",
          ),
          s(
            "kep-5",
            "Beach swim at Kep",
            "Afternoon",
            "A last swim before the road back to Kampot or Phnom Penh.",
            0,
            undefined,
            "1.5 hours",
            "Kep Beach, Cambodia",
          ),
        ],
      },
    ],
  },
  {
    id: "the-quiet-temples-of-koh-ker",
    title: "The quiet temples of Koh Ker",
    province: "Preah Vihear",
    provinceSlug: "preah-vihear",
    days: 2,
    nights: 1,
    budget: 120,
    style: "Solo",
    cover: "/images/koh-ker.webp",
    coverAlt: "Ancient stone ruins surrounded by jungle at Koh Ker",
    coverCredit: "PsamatheM / CC BY-SA 4.0",
    coverCreditUrl:
      "https://commons.wikimedia.org/wiki/File:04-Koh_Ker-nX-14.jpg",
    summary:
      "Skip the Angkor crowds for a day. A jungle temple complex, a homestay, and a route that works with a shared car and an early start.",
    creatorId: "vuthy-chhay",
    likes: 143,
    saves: 109,
    used: 19,
    createdAt: "2026-10-12",
    tags: ["Temples", "Off the path", "Jungle"],
    itinerary: [
      {
        day: 1,
        title: "The road north",
        note: "A long morning in the car, a quiet afternoon among ruins.",
        stops: [
          s(
            "kk-1",
            "Depart Siem Reap",
            "Morning",
            "Take a shared car from the bus station. The road is sealed most of the way and the last stretch is red dirt.",
            15,
            "Agree on the return time before you leave.",
            "2.5 hours",
            "Koh Ker, Cambodia",
          ),
          s(
            "kk-2",
            "Prasat Thom",
            "Afternoon",
            "The seven-tiered pyramid is the centerpiece. Climb the wooden stairs slowly and look out over the forest.",
            10,
            "The steps are steep and exposed. Avoid the middle of the day.",
            "2 hours",
            "Prasat Thom, Koh Ker",
          ),
          s(
            "kk-3",
            "Homestay dinner",
            "Evening",
            "Rice, grilled chicken, and the kind of quiet you do not get in town.",
            8,
            undefined,
            "1.5 hours",
            "Koh Ker village",
          ),
        ],
      },
      {
        day: 2,
        title: "Temples in the trees",
        note: "Start early, before the day-trippers arrive from Siem Reap.",
        stops: [
          s(
            "kk-4",
            "Prasat Linga",
            "Morning",
            "A small, atmospheric temple with lingas in the stream bed and almost no one around.",
            0,
            "The path is uneven. Watch your footing near the water.",
            "1.5 hours",
            "Prasat Linga, Koh Ker",
          ),
          s(
            "kk-5",
            "Village lunch",
            "Afternoon",
            "A simple meal before the drive back. Ask the homestay to pack water.",
            5,
            undefined,
            "1 hour",
            "Koh Ker village",
          ),
          s(
            "kk-6",
            "Return to Siem Reap",
            "Evening",
            "The same shared car, the same red road, and a very good shower at the end.",
            15,
            "Keep the driver's number. Signal is patchy on the way.",
            "2.5 hours",
            "Siem Reap, Cambodia",
          ),
        ],
      },
    ],
  },
  {
    id: "tonle-sap-in-the-rainy-season",
    title: "Tonle Sap in the rainy season",
    province: "Siem Reap",
    provinceSlug: "siem-reap",
    days: 2,
    nights: 1,
    budget: 85,
    style: "Family",
    cover: "/images/tonle-sap.webp",
    coverAlt: "A small boat on the wide, calm water of Tonle Sap lake",
    coverCredit: "Jakub Hałun / CC BY-SA 4.0",
    coverCreditUrl:
      "https://commons.wikimedia.org/wiki/File:20171129_Tonle_Sap_Cambodia_6072_DxO.jpg",
    summary:
      "A short family route that treats the lake as the destination, not a photo stop. One night, one boat, and a lot of snacks.",
    creatorId: "chenda-meas",
    likes: 128,
    saves: 86,
    used: 14,
    createdAt: "2026-09-28",
    tags: ["Lake", "Family", "Slow"],
    itinerary: [
      {
        day: 1,
        title: "Lake day",
        note: "Pack light. There is not much shade on the water.",
        stops: [
          s(
            "ts-1",
            "Drive to Kompong Khleang",
            "Morning",
            "A 90-minute drive through the rice fields. Stop at the market to buy fruit and water.",
            20,
            "Bring a hat and a change of clothes for the kids.",
            "2 hours",
            "Kompong Khleang, Cambodia",
          ),
          s(
            "ts-2",
            "Boat through the stilt village",
            "Afternoon",
            "A slow boat through the flooded forest and the tall stilt houses. The rainy season is the only time the village looks like this.",
            30,
            "Agree on the route and price at the pier before boarding.",
            "2.5 hours",
            "Kompong Khleang, Cambodia",
          ),
          s(
            "ts-3",
            "Sunset at the lake",
            "Evening",
            "Stay for the last light over the water, then drive back to town.",
            5,
            undefined,
            "1 hour",
            "Tonle Sap, Cambodia",
          ),
        ],
      },
      {
        day: 2,
        title: "A gentle morning",
        note: "No early start. The lake is done; the town is easy.",
        stops: [
          s(
            "ts-4",
            "Breakfast at the old market",
            "Morning",
            "Noodles, pastries, and a slow walk through the stalls.",
            6,
            undefined,
            "1.5 hours",
            "Psar Chas, Siem Reap",
          ),
          s(
            "ts-5",
            "Artisans Angkor",
            "Afternoon",
            "A free workshop visit where you can watch silk weaving and stone carving. Good for a hot afternoon.",
            0,
            "The shop is optional. The workshop is the interesting part.",
            "1.5 hours",
            "Artisans Angkor, Siem Reap",
          ),
        ],
      },
    ],
  },
  {
    id: "angkor-with-kids",
    title: "Angkor with kids, without the meltdown",
    province: "Siem Reap",
    provinceSlug: "siem-reap",
    days: 3,
    nights: 2,
    budget: 180,
    style: "Family",
    cover: "/images/bayon.webp",
    coverAlt: "The carved stone faces of Bayon temple under a blue sky",
    coverCredit: "Krzysztof Golik / CC BY-SA 4.0",
    coverCreditUrl:
      "https://commons.wikimedia.org/wiki/File:Bayon_temple_02.jpg",
    summary:
      "Three short temple mornings, one pool afternoon, and a route built around snacks, shade, and the shortest possible car rides.",
    creatorId: "sovann-prak",
    likes: 119,
    saves: 92,
    used: 17,
    createdAt: "2026-09-14",
    tags: ["Angkor", "Family", "Short days"],
    itinerary: [
      {
        day: 1,
        title: "Pool, then a small temple",
        note: "Do not start with Angkor Wat. Start with lunch.",
        stops: [
          s(
            "ak-1",
            "Hotel pool morning",
            "Morning",
            "Let everyone settle in. The heat is the enemy, not the schedule.",
            0,
            undefined,
            "2 hours",
            "Siem Reap, Cambodia",
          ),
          s(
            "ak-2",
            "Ta Prohm",
            "Afternoon",
            "The tree roots are a hit with children. Go at 3:30pm when the light softens and the tour groups thin.",
            37,
            "Bring a torch for the dark corridors. It makes the visit more fun.",
            "1.5 hours",
            "Ta Prohm, Cambodia",
          ),
          s(
            "ak-3",
            "Night market dinner",
            "Evening",
            "Stick to the food stalls with high turnover. Buy a silly souvenir and go home early.",
            10,
            undefined,
            "1.5 hours",
            "Siem Reap Night Market",
          ),
        ],
      },
      {
        day: 2,
        title: "The short temple loop",
        note: "Two temples, one snack stop, back at the pool by 1pm.",
        stops: [
          s(
            "ak-4",
            "Angkor Wat at 7am",
            "Morning",
            "Enter from the west and keep the visit to the inner galleries. Skip the long climb.",
            0,
            "The pass from yesterday is still valid.",
            "2 hours",
            "Angkor Wat, Cambodia",
          ),
          s(
            "ak-5",
            "Bayon",
            "Afternoon",
            "The faces are easy to spot and the temple is compact. Play a counting game with the kids.",
            0,
            "Do not climb the upper level with small children; the steps are very steep.",
            "1 hour",
            "Bayon Temple, Cambodia",
          ),
          s(
            "ak-6",
            "Pool and early dinner",
            "Evening",
            "Back to the hotel. Order room service if everyone is tired.",
            12,
            undefined,
            "2 hours",
            "Siem Reap, Cambodia",
          ),
        ],
      },
      {
        day: 3,
        title: "One last easy morning",
        note: "No temples. A craft stop and the airport.",
        stops: [
          s(
            "ak-7",
            "Artisans Angkor workshop",
            "Morning",
            "A short, air-conditioned look at silk weaving and carving. The kids can try a small craft.",
            0,
            undefined,
            "1.5 hours",
            "Artisans Angkor, Siem Reap",
          ),
          s(
            "ak-8",
            "Lunch and airport run",
            "Afternoon",
            "A final plate of fried rice, then the short drive to the airport.",
            8,
            undefined,
            "1 hour",
            "Siem Reap International Airport",
          ),
        ],
      },
    ],
  },
];

export const getCreator = (id: string) =>
  creators.find((creator) => creator.id === id);

export const getTemplate = (id: string) =>
  templates.find((template) => template.id === id);

export const getProvince = (slug: string) =>
  provinces.find((province) => province.slug === slug);

export const getTemplatesByCreator = (creatorId: string) =>
  templates.filter((template) => template.creatorId === creatorId);

export const getCreatorStats = (creatorId: string) => {
  const routes = getTemplatesByCreator(creatorId);
  const likes = routes.reduce((total, route) => total + route.likes, 0);
  const saves = routes.reduce((total, route) => total + route.saves, 0);
  return { routes, likes, saves };
};

export const getRelatedTemplates = (template: Template, limit = 3) => {
  const sameProvince = templates.filter(
    (item) =>
      item.id !== template.id && item.provinceSlug === template.provinceSlug,
  );
  const sameStyle = templates.filter(
    (item) =>
      item.id !== template.id &&
      item.provinceSlug !== template.provinceSlug &&
      item.style === template.style,
  );
  return [...sameProvince, ...sameStyle, ...templates.filter((item) => item.id !== template.id)]
    .filter(
      (item, index, list) =>
        list.findIndex((candidate) => candidate.id === item.id) === index,
    )
    .slice(0, limit);
};

export const latestTemplates = [...templates].sort(
  (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
);

export const travelStyles: TravelStyle[] = [
  "Solo",
  "Couple",
  "Family",
  "Friends",
  "Slow travel",
];

export const dayTotal = (day: ItineraryDay) =>
  day.stops.reduce((total, stop) => total + stop.cost, 0);

export const itineraryTotal = (itinerary: ItineraryDay[]) =>
  itinerary.reduce((total, day) => total + dayTotal(day), 0);

export const money = (value: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
