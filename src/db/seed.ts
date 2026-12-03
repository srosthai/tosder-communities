import "dotenv/config";
import { and, count, eq } from "drizzle-orm";
import { db, pool } from "./index";
import {
  destinations,
  profiles,
  templateActivities,
  templateDays,
  templateLikes,
  templateSaves,
  templateUsageEvents,
  templates,
  templateViews,
  trips,
} from "./schema";
import type { ItinerarySnapshot, ActivityType, TravelCategory } from "@/lib/types";
import { CAMBODIA_PROVINCES } from "@/data/cambodia-provinces";

const rankingMonthFor = (date: Date) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Phnom_Penh",
    year: "numeric",
    month: "2-digit",
  }).format(date);

const demoProfiles = [
  {
    id: "demo-dara",
    email: "dara@tosder.demo",
    displayName: "Dara Lim",
    avatarUrl: "/avatars/creator-1.jpg",
    bio: "Temple nerd and sunrise chaser. I write routes for travelers who would rather see three places well than eight badly.",
  },
  {
    id: "demo-sreyneang",
    email: "sreyneang@tosder.demo",
    displayName: "Sreyneang Keo",
    avatarUrl: "/avatars/creator-2.jpg",
    bio: "Island local, boat skeptic, and finder of the quiet end of every beach. My routes follow tide times and small kitchens.",
  },
  {
    id: "demo-vuthy",
    email: "vuthy@tosder.demo",
    displayName: "Vuthy Chhay",
    avatarUrl: "/avatars/creator-3.jpg",
    bio: "I ride the same roads until they turn into stories. Pepper farms, river bends, and guesthouses that remember your coffee.",
  },
  {
    id: "demo-chenda",
    email: "chenda@tosder.demo",
    displayName: "Chenda Meas",
    avatarUrl: "/avatars/creator-4.jpg",
    bio: "Bicycle routes, rice-field sunsets, and practical plans for families who would like everyone speaking at dinner.",
  },
  {
    id: "demo-rithy",
    email: "rithy@tosder.demo",
    displayName: "Rithy Nou",
    avatarUrl: "/avatars/creator-5.jpg",
    bio: "Weekend escape artist. Every route is tested with one small backpack and a strict limit on vehicle time.",
  },
  {
    id: "demo-sovann",
    email: "sovann@tosder.demo",
    displayName: "Sovann Prak",
    avatarUrl: "/avatars/creator-6.jpg",
    bio: "Temple guide turned route-maker. I plan around heat, crowds, and the shortest route to a cold drink.",
  },
];


type SeedActivity = {
  title: string;
  activityType: ActivityType;
  startTime: string;
  endTime: string;
  location: string;
  description: string;
  estimatedCost: number;
  destinationSlug?: string;
};

type SeedTemplate = {
  slug: string;
  title: string;
  creatorId: string;
  province: string;
  category: TravelCategory;
  coverImageUrl: string;
  description: string;
  estimatedBudget: number;
  days: Array<{
    title: string;
    description: string;
    activities: SeedActivity[];
  }>;
};

const demoTemplates: SeedTemplate[] = [
  {
    slug: "one-perfect-day-in-siem-reap",
    title: "One Perfect Day in Siem Reap",
    creatorId: "demo-dara",
    province: "Siem Reap",
    category: "Temples",
    coverImageUrl: "/images/angkor-dawn.webp",
    description:
      "The classic first day, paced properly: sunrise at Angkor Wat, a real breakfast, the faces of Bayon, a shaded lunch, and Ta Prohm before the light goes.",
    estimatedBudget: 48,
    days: [
      {
        title: "Temples at first light",
        description:
          "Start before the tour buses. The middle of the day belongs to food and shade.",
        activities: [
          {
            title: "Angkor Wat sunrise",
            activityType: "Attraction",
            startTime: "05:00",
            endTime: "07:15",
            location: "Angkor Wat west causeway",
            description:
              "Enter from the west and walk past the reflecting pond. The north library steps are quieter than the main bank.",
            estimatedCost: 37,
            destinationSlug: "angkor-wat",
          },
          {
            title: "Local breakfast",
            activityType: "Food",
            startTime: "07:30",
            endTime: "08:20",
            location: "Psar Chas market",
            description:
              "Num banh chok or rice porridge at a stall with a fast turnover. Bring small riel notes.",
            estimatedCost: 3,
          },
          {
            title: "Bayon Temple",
            activityType: "Attraction",
            startTime: "09:00",
            endTime: "10:30",
            location: "Angkor Thom",
            description:
              "Walk the outer gallery first, then climb to the upper terrace while the stone is still cool.",
            estimatedCost: 0,
            destinationSlug: "bayon-temple",
          },
          {
            title: "Khmer lunch under the trees",
            activityType: "Food",
            startTime: "12:00",
            endTime: "13:30",
            location: "Siem Reap riverside",
            description:
              "Fish amok, morning glory, and a long cold drink. Skip the air-conditioned tourist rooms for a shaded local kitchen.",
            estimatedCost: 8,
          },
          {
            title: "Ta Prohm",
            activityType: "Attraction",
            startTime: "14:00",
            endTime: "15:30",
            location: "Ta Prohm east gate",
            description:
              "Tree roots, cool corridors, and the best place to sit out the hottest hour. Follow the one-way walkways.",
            estimatedCost: 0,
            destinationSlug: "ta-prohm",
          },
          {
            title: "Dinner and Pub Street",
            activityType: "Food",
            startTime: "18:30",
            endTime: "20:00",
            location: "Pub Street",
            description:
              "Eat one street back from the loudest corner, then walk through Pub Street for the spectacle.",
            estimatedCost: 7,
            destinationSlug: "pub-street",
          },
        ],
      },
    ],
  },
  {
    slug: "two-days-exploring-angkor",
    title: "Two Days Exploring Angkor",
    creatorId: "demo-sovann",
    province: "Siem Reap",
    category: "Temples",
    coverImageUrl: "/images/bayon.webp",
    description:
      "A two-day temple route for travelers who want the big circuit without turning the trip into a checklist. Includes a long lunch and a pool break.",
    estimatedBudget: 126,
    days: [
      {
        title: "The small circuit, backwards",
        description:
          "Use the pass early, then move against the main tour flow.",
        activities: [
          {
            title: "Ta Prohm before the crowd",
            activityType: "Attraction",
            startTime: "07:00",
            endTime: "08:30",
            location: "Ta Prohm",
            description:
              "Enter from the east while the light is still soft. The roots are the point; take your time.",
            estimatedCost: 37,
            destinationSlug: "ta-prohm",
          },
          {
            title: "Bayon and the faces",
            activityType: "Attraction",
            startTime: "09:00",
            endTime: "10:30",
            location: "Angkor Thom",
            description:
              "Count the faces, then walk the terrace for the view over the gates.",
            estimatedCost: 0,
            destinationSlug: "bayon-temple",
          },
          {
            title: "Riverside lunch",
            activityType: "Food",
            startTime: "12:30",
            endTime: "14:00",
            location: "Siem Reap",
            description:
              "A proper sit-down lunch, then back to the hotel for the hottest part of the day.",
            estimatedCost: 10,
          },
          {
            title: "Angkor Wat sunset",
            activityType: "Attraction",
            startTime: "16:00",
            endTime: "18:00",
            location: "Angkor Wat",
            description:
              "The temple is quieter late. Stay near the west causeway for the last light.",
            estimatedCost: 0,
            destinationSlug: "angkor-wat",
          },
        ],
      },
      {
        title: "The long way to the lake",
        description:
          "A slower morning and a village on stilts before the return to town.",
        activities: [
          {
            title: "Banteay Srei",
            activityType: "Attraction",
            startTime: "07:30",
            endTime: "09:30",
            location: "Banteay Srei",
            description:
              "The pink sandstone carvings are best in morning light. The drive is part of the day.",
            estimatedCost: 0,
          },
          {
            title: "Village lunch",
            activityType: "Food",
            startTime: "11:30",
            endTime: "12:30",
            location: "Kompong Khleang",
            description:
              "Simple rice and grilled fish before the boat. Cash only.",
            estimatedCost: 6,
          },
          {
            title: "Tonle Sap stilt village",
            activityType: "Adventure",
            startTime: "13:00",
            endTime: "15:30",
            location: "Kompong Khleang",
            description:
              "A slow boat through the flooded forest and the tall stilt houses. Agree on the route at the pier.",
            estimatedCost: 25,
          },
          {
            title: "Night market noodles",
            activityType: "Food",
            startTime: "18:00",
            endTime: "19:00",
            location: "Siem Reap Night Market",
            description:
              "Finish with kuy teav and a sugarcane juice. Keep the last riel for dinner.",
            estimatedCost: 6,
          },
        ],
      },
    ],
  },
  {
    slug: "phnom-penh-weekend-escape",
    title: "Phnom Penh Weekend Escape",
    creatorId: "demo-rithy",
    province: "Phnom Penh",
    category: "City",
    coverImageUrl: "/images/phnom-penh.webp",
    description:
      "Two long days of markets, museums, coffee, and the river. Built for a weekend when you want to understand the city, not just pass through it.",
    estimatedBudget: 92,
    days: [
      {
        title: "Old quarter to the river",
        description:
          "Walk the first half. The city is more legible on foot than from a tuk-tuk.",
        activities: [
          {
            title: "Central Market breakfast",
            activityType: "Food",
            startTime: "08:00",
            endTime: "09:30",
            location: "Central Market",
            description:
              "Art deco dome, cheap breakfast, and the city's trading rhythm. The north stalls are less touristy.",
            estimatedCost: 4,
          },
          {
            title: "National Museum",
            activityType: "Attraction",
            startTime: "10:00",
            endTime: "12:00",
            location: "National Museum of Cambodia",
            description:
              "A cool courtyard and the country's best collection of Khmer sculpture. The audio guide is worth it.",
            estimatedCost: 10,
          },
          {
            title: "Royal Palace",
            activityType: "Attraction",
            startTime: "14:00",
            endTime: "16:00",
            location: "Royal Palace",
            description:
              "Gold roofs and the Silver Pagoda. Cover shoulders and knees.",
            estimatedCost: 10,
            destinationSlug: "royal-palace",
          },
          {
            title: "Riverside sunset walk",
            activityType: "Food",
            startTime: "17:30",
            endTime: "19:30",
            location: "Phnom Penh riverside",
            description:
              "Follow the promenade north as the light goes gold, then eat one street back from the river.",
            estimatedCost: 8,
          },
        ],
      },
      {
        title: "The harder history, then good coffee",
        description:
          "Leave the afternoon open. The morning is heavy.",
        activities: [
          {
            title: "Tuol Sleng Genocide Museum",
            activityType: "Attraction",
            startTime: "08:30",
            endTime: "11:00",
            location: "Tuol Sleng",
            description:
              "A difficult but essential visit. Take the audio guide and give yourself time.",
            estimatedCost: 8,
          },
          {
            title: "Long lunch and coffee",
            activityType: "Food",
            startTime: "12:00",
            endTime: "14:00",
            location: "Tonle Bassac",
            description:
              "A simple rice-and-curry lunch, then a slow coffee. The city does not need to be rushed.",
            estimatedCost: 8,
          },
          {
            title: "Russian Market",
            activityType: "Shopping",
            startTime: "15:30",
            endTime: "17:30",
            location: "Russian Market",
            description:
              "Fabric, souvenirs, and a final bowl of noodles. Go before the evening rush.",
            estimatedCost: 5,
          },
        ],
      },
    ],
  },
  {
    slug: "koh-rong-island-adventure",
    title: "Koh Rong Island Adventure",
    creatorId: "demo-sreyneang",
    province: "Preah Sihanouk",
    category: "Beaches",
    coverImageUrl: "/images/koh-rong.webp",
    description:
      "South end of the island, no speakers, and one more morning in the water. A three-day route for travelers who like a little silence.",
    estimatedBudget: 184,
    days: [
      {
        title: "Ferry, then nothing",
        description:
          "Take the early boat. The afternoon transfer is where the weekend crowd lands.",
        activities: [
          {
            title: "Fast ferry to the island",
            activityType: "Transportation",
            startTime: "08:30",
            endTime: "10:30",
            location: "Sihanoukville pier",
            description:
              "Buy the ticket at the counter, not from a roadside agent. Sit on the open deck if the sea is calm.",
            estimatedCost: 28,
          },
          {
            title: "Long Set Beach check-in",
            activityType: "Accommodation",
            startTime: "12:00",
            endTime: "13:00",
            location: "Long Set Beach",
            description:
              "Drop bags, walk the full length of the beach, and pick the spot with the least furniture.",
            estimatedCost: 65,
          },
          {
            title: "Sunset swim and beach barbecue",
            activityType: "Food",
            startTime: "17:00",
            endTime: "19:30",
            location: "Long Set Beach",
            description:
              "Fresh fish, rice, and a plastic chair at the waterline. Confirm the price per kilo before the fish goes on the grill.",
            estimatedCost: 12,
          },
        ],
      },
      {
        title: "The long walk south",
        description:
          "A full day on foot with two swimming stops and nowhere to be.",
        activities: [
          {
            title: "Walk to Sok San village",
            activityType: "Adventure",
            startTime: "08:00",
            endTime: "10:30",
            location: "Sok San",
            description:
              "Follow the coast south for about two hours. The path is shaded in patches and crosses a small stream.",
            estimatedCost: 0,
          },
          {
            title: "Lazy Beach",
            activityType: "Rest",
            startTime: "11:00",
            endTime: "15:00",
            location: "Lazy Beach",
            description:
              "A deep bay with calm water and a small restaurant. This is the payoff for the walk.",
            estimatedCost: 8,
          },
          {
            title: "Night paddle",
            activityType: "Adventure",
            startTime: "19:30",
            endTime: "21:00",
            location: "Long Set Beach",
            description:
              "Bioluminescent plankton is best on a dark moon. Go with a local guide and no torch.",
            estimatedCost: 15,
          },
        ],
      },
      {
        title: "One last swim",
        description:
          "Book the afternoon ferry and keep the morning empty.",
        activities: [
          {
            title: "Morning swim",
            activityType: "Rest",
            startTime: "08:00",
            endTime: "09:30",
            location: "Long Set Beach",
            description:
              "The water is glass before nine. Walk to the north end where the sand is wider.",
            estimatedCost: 0,
          },
          {
            title: "Ferry back",
            activityType: "Transportation",
            startTime: "13:00",
            endTime: "15:00",
            location: "Sihanoukville pier",
            description:
              "Sit on the left side for the better view of the islands.",
            estimatedCost: 28,
          },
        ],
      },
    ],
  },
  {
    slug: "kampot-and-kep-road-trip",
    title: "Kampot and Kep Road Trip",
    creatorId: "demo-vuthy",
    province: "Kampot",
    category: "Food",
    coverImageUrl: "/images/kampot.webp",
    description:
      "A pepper farm, a river sunset, and a crab lunch in Kep. Three days of slow roads and very good food.",
    estimatedBudget: 162,
    days: [
      {
        title: "River town at walking pace",
        description: "Do not overplan Kampot. The town rewards wandering.",
        activities: [
          {
            title: "Kampot riverfront walk",
            activityType: "Attraction",
            startTime: "09:00",
            endTime: "10:30",
            location: "Kampot Old Bridge",
            description:
              "Start at the old bridge and walk south with the river on your left. The shophouses are the good part.",
            estimatedCost: 0,
          },
          {
            title: "La Plantation pepper farm",
            activityType: "Attraction",
            startTime: "14:00",
            endTime: "16:30",
            location: "La Plantation",
            description:
              "A guided walk through the pepper rows, then a tasting that will ruin supermarket pepper for you.",
            estimatedCost: 12,
          },
          {
            title: "Sunset boat",
            activityType: "Adventure",
            startTime: "17:00",
            endTime: "19:00",
            location: "Kampot River",
            description:
              "A small wooden boat, a cooler, and the sun dropping behind the mountains. Choose a boat with visible life jackets.",
            estimatedCost: 10,
          },
        ],
      },
      {
        title: "Mountain and market",
        description:
          "Ride early. The clouds usually arrive by lunch.",
        activities: [
          {
            title: "Bokor Mountain",
            activityType: "Adventure",
            startTime: "07:30",
            endTime: "11:30",
            location: "Bokor National Park",
            description:
              "The old hill station is eerie and the views open on the way up. Bring a jacket.",
            estimatedCost: 5,
            destinationSlug: "bokor-mountain",
          },
          {
            title: "Crab lunch in Kep",
            activityType: "Food",
            startTime: "12:30",
            endTime: "14:30",
            location: "Kep Crab Market",
            description:
              "Pick the crab yourself and agree on the weight. Ask for green pepper and a plate of rice.",
            estimatedCost: 18,
            destinationSlug: "kep-crab-market",
          },
          {
            title: "Kep sunset",
            activityType: "Rest",
            startTime: "17:00",
            endTime: "18:30",
            location: "Kep Beach",
            description:
              "A last swim and a walk on the pier before the road back.",
            estimatedCost: 0,
          },
        ],
      },
      {
        title: "One more coffee",
        description:
          "The best route out of Kampot includes a proper breakfast.",
        activities: [
          {
            title: "Riverside coffee",
            activityType: "Food",
            startTime: "08:00",
            endTime: "09:30",
            location: "Kampot Riverside",
            description:
              "A slow breakfast at one of the old-shop cafes. Order the iced coffee with condensed milk.",
            estimatedCost: 4,
          },
          {
            title: "Phnom Chhnork cave",
            activityType: "Attraction",
            startTime: "10:00",
            endTime: "11:30",
            location: "Phnom Chhnork",
            description:
              "A short climb to a small brick temple inside a limestone cave. Wear shoes with grip.",
            estimatedCost: 3,
          },
        ],
      },
    ],
  },
  {
    slug: "cambodia-culture-and-food-tour",
    title: "Cambodia Culture and Food Tour",
    creatorId: "demo-chenda",
    province: "Siem Reap",
    category: "Culture",
    coverImageUrl: "/images/siem-reap-rice.webp",
    description:
      "A four-day introduction to Cambodian food, craft, and daily life, with temple time kept short and generous meal breaks built in.",
    estimatedBudget: 268,
    days: [
      {
        title: "Market, craft, and a long dinner",
        description:
          "Start with the everyday city before the monuments.",
        activities: [
          {
            title: "Old market breakfast",
            activityType: "Food",
            startTime: "07:30",
            endTime: "09:00",
            location: "Psar Chas",
            description:
              "Follow the motorbike drivers to the busiest stall. Try num banh chok and a strong iced coffee.",
            estimatedCost: 4,
          },
          {
            title: "Artisans Angkor workshop",
            activityType: "Attraction",
            startTime: "10:00",
            endTime: "11:30",
            location: "Artisans Angkor",
            description:
              "Watch silk weaving and stone carving. The workshop is free; the shop is optional.",
            estimatedCost: 0,
          },
          {
            title: "Khmer cooking class",
            activityType: "Food",
            startTime: "15:00",
            endTime: "18:00",
            location: "Siem Reap",
            description:
              "Shop for herbs, make fish amok, and eat what you cooked. Choose a small class with a market visit.",
            estimatedCost: 25,
          },
        ],
      },
      {
        title: "Temples without the rush",
        description:
          "Two icons, a long lunch, and no sunset sprint.",
        activities: [
          {
            title: "Angkor Wat",
            activityType: "Attraction",
            startTime: "07:00",
            endTime: "10:00",
            location: "Angkor Wat",
            description:
              "Enter from the west and take the inner galleries slowly. The bas-reliefs are the story.",
            estimatedCost: 37,
            destinationSlug: "angkor-wat",
          },
          {
            title: "Lunch at a local kitchen",
            activityType: "Food",
            startTime: "12:00",
            endTime: "13:30",
            location: "Siem Reap",
            description:
              "A simple rice-and-curry lunch away from the temple road.",
            estimatedCost: 8,
          },
          {
            title: "Bayon at golden hour",
            activityType: "Attraction",
            startTime: "16:00",
            endTime: "17:30",
            location: "Bayon Temple",
            description:
              "The faces warm up as the light drops. Keep the visit short and enjoy the walk around the terrace.",
            estimatedCost: 0,
            destinationSlug: "bayon-temple",
          },
        ],
      },
      {
        title: "The lake and the evening market",
        description:
          "A slower day built around water and street food.",
        activities: [
          {
            title: "Tonle Sap boat",
            activityType: "Adventure",
            startTime: "09:00",
            endTime: "12:00",
            location: "Kompong Khleang",
            description:
              "A slow boat through the stilt village and flooded forest. Agree on the route and price at the pier.",
            estimatedCost: 25,
          },
          {
            title: "Afternoon rest",
            activityType: "Rest",
            startTime: "14:00",
            endTime: "16:00",
            location: "Siem Reap",
            description:
              "Pool, book, nap. The evening will be better for it.",
            estimatedCost: 0,
          },
          {
            title: "Night market food crawl",
            activityType: "Food",
            startTime: "18:00",
            endTime: "20:00",
            location: "Siem Reap Night Market",
            description:
              "Three small plates, one dessert, and a cold drink. Pick stalls with high turnover.",
            estimatedCost: 10,
          },
        ],
      },
      {
        title: "One last breakfast",
        description:
          "No temples. Just the town and a proper goodbye.",
        activities: [
          {
            title: "Riverside breakfast",
            activityType: "Food",
            startTime: "08:30",
            endTime: "10:00",
            location: "Siem Reap Riverside",
            description:
              "A slow breakfast and a final walk through the old market.",
            estimatedCost: 6,
          },
        ],
      },
    ],
  },
];

// Real landmark coordinates, not province centroids. A photo is set only when
// a local image actually shows that place.
const demoStops: Record<string, { latitude: number; longitude: number; image?: string }> = {
  "one-perfect-day-in-siem-reap::Angkor Wat sunrise": { latitude: 13.412469, longitude: 103.866986, image: "/images/angkor-dawn.webp" },
  "one-perfect-day-in-siem-reap::Local breakfast": { latitude: 13.3539, longitude: 103.8551 },
  "one-perfect-day-in-siem-reap::Bayon Temple": { latitude: 13.4411, longitude: 103.859, image: "/images/bayon.webp" },
  "one-perfect-day-in-siem-reap::Khmer lunch under the trees": { latitude: 13.3558, longitude: 103.8558 },
  "one-perfect-day-in-siem-reap::Ta Prohm": { latitude: 13.4348, longitude: 103.8893, image: "/images/ta-prohm.webp" },
  "one-perfect-day-in-siem-reap::Dinner and Pub Street": { latitude: 13.3552, longitude: 103.8554, image: "/images/pub-street.webp" },
  "two-days-exploring-angkor::Ta Prohm before the crowd": { latitude: 13.4348, longitude: 103.8893, image: "/images/ta-prohm.webp" },
  "two-days-exploring-angkor::Bayon and the faces": { latitude: 13.4411, longitude: 103.859, image: "/images/bayon.webp" },
  "two-days-exploring-angkor::Riverside lunch": { latitude: 13.3562, longitude: 103.8565 },
  "two-days-exploring-angkor::Angkor Wat sunset": { latitude: 13.412469, longitude: 103.866986, image: "/images/angkor-dawn.webp" },
  "two-days-exploring-angkor::Banteay Srei": { latitude: 13.59889, longitude: 103.96278 },
  "two-days-exploring-angkor::Village lunch": { latitude: 13.105075, longitude: 104.125867 },
  "two-days-exploring-angkor::Tonle Sap stilt village": { latitude: 13.1058, longitude: 104.1264 },
  "two-days-exploring-angkor::Night market noodles": { latitude: 13.3542, longitude: 103.8602, image: "/images/pub-street.webp" },
  "phnom-penh-weekend-escape::Central Market breakfast": { latitude: 11.5694, longitude: 104.9206 },
  "phnom-penh-weekend-escape::National Museum": { latitude: 11.5656, longitude: 104.9294, image: "/images/phnom-penh.webp" },
  "phnom-penh-weekend-escape::Royal Palace": { latitude: 11.5639, longitude: 104.931, image: "/images/phnom-penh.webp" },
  "phnom-penh-weekend-escape::Riverside sunset walk": { latitude: 11.57, longitude: 104.9305, image: "/images/phnom-penh.webp" },
  "phnom-penh-weekend-escape::Tuol Sleng Genocide Museum": { latitude: 11.54944, longitude: 104.91778 },
  "phnom-penh-weekend-escape::Long lunch and coffee": { latitude: 11.548, longitude: 104.931 },
  "phnom-penh-weekend-escape::Russian Market": { latitude: 11.5402, longitude: 104.9125 },
  "koh-rong-island-adventure::Fast ferry to the island": { latitude: 10.609, longitude: 103.522 },
  "koh-rong-island-adventure::Long Set Beach check-in": { latitude: 10.682299, longitude: 103.286606, image: "/images/koh-rong.webp" },
  "koh-rong-island-adventure::Sunset swim and beach barbecue": { latitude: 10.6835, longitude: 103.2852, image: "/images/koh-rong.webp" },
  "koh-rong-island-adventure::Walk to Sok San village": { latitude: 10.69, longitude: 103.24, image: "/images/koh-rong.webp" },
  "koh-rong-island-adventure::Lazy Beach": { latitude: 10.6406, longitude: 103.2634, image: "/images/koh-rong.webp" },
  "koh-rong-island-adventure::Night paddle": { latitude: 10.6828, longitude: 103.286, image: "/images/koh-rong.webp" },
  "koh-rong-island-adventure::Morning swim": { latitude: 10.6842, longitude: 103.2845, image: "/images/koh-rong.webp" },
  "koh-rong-island-adventure::Ferry back": { latitude: 10.609, longitude: 103.522 },
  "kampot-and-kep-road-trip::Kampot riverfront walk": { latitude: 10.6108, longitude: 104.1798, image: "/images/kampot.webp" },
  "kampot-and-kep-road-trip::La Plantation pepper farm": { latitude: 10.609976, longitude: 104.316219 },
  "kampot-and-kep-road-trip::Sunset boat": { latitude: 10.6102, longitude: 104.1812, image: "/images/kampot.webp" },
  "kampot-and-kep-road-trip::Bokor Mountain": { latitude: 10.62, longitude: 104.023, image: "/images/bokor.webp" },
  "kampot-and-kep-road-trip::Crab lunch in Kep": { latitude: 10.487639, longitude: 104.288642, image: "/images/kep.webp" },
  "kampot-and-kep-road-trip::Kep sunset": { latitude: 10.4805, longitude: 104.293, image: "/images/kep.webp" },
  "kampot-and-kep-road-trip::Riverside coffee": { latitude: 10.611, longitude: 104.1815, image: "/images/kampot.webp" },
  "kampot-and-kep-road-trip::Phnom Chhnork cave": { latitude: 10.64278, longitude: 104.27012 },
  "cambodia-culture-and-food-tour::Old market breakfast": { latitude: 13.3539, longitude: 103.8551 },
  "cambodia-culture-and-food-tour::Artisans Angkor workshop": { latitude: 13.35263, longitude: 103.85186 },
  "cambodia-culture-and-food-tour::Khmer cooking class": { latitude: 13.3565, longitude: 103.8548 },
  "cambodia-culture-and-food-tour::Angkor Wat": { latitude: 13.412469, longitude: 103.866986, image: "/images/angkor-dawn.webp" },
  "cambodia-culture-and-food-tour::Lunch at a local kitchen": { latitude: 13.358, longitude: 103.8572 },
  "cambodia-culture-and-food-tour::Bayon at golden hour": { latitude: 13.4411, longitude: 103.859, image: "/images/bayon.webp" },
  "cambodia-culture-and-food-tour::Tonle Sap boat": { latitude: 13.105075, longitude: 104.125867 },
  "cambodia-culture-and-food-tour::Afternoon rest": { latitude: 13.361, longitude: 103.86 },
  "cambodia-culture-and-food-tour::Night market food crawl": { latitude: 13.3542, longitude: 103.8602, image: "/images/pub-street.webp" },
  "cambodia-culture-and-food-tour::Riverside breakfast": { latitude: 13.3548, longitude: 103.8562 },
};

function clockLabel(value: string) {
  const [hourText, minute = "00"] = value.split(":");
  const hour = Number(hourText);
  if (!Number.isFinite(hour)) return value;
  const period = hour >= 12 ? "PM" : "AM";
  return `${hour % 12 || 12}:${minute} ${period}`;
}

function demoActivityMedia(templateSlug: string, activity: SeedActivity) {
  const stop = demoStops[`${templateSlug}::${activity.title}`];
  if (!stop) throw new Error(`Missing map coordinates for ${templateSlug} / ${activity.title}`);
  const point = `${stop.latitude.toFixed(6)},${stop.longitude.toFixed(6)}`;
  return {
    mapUrl: `https://www.google.com/maps/search/?api=1&query=${point}`,
    coverImageUrl: stop.image ?? "",
    timeLabel: `${clockLabel(activity.startTime)} – ${clockLabel(activity.endTime)}`,
  };
}

async function refreshDemoTemplates() {
  let matched = 0;
  let updated = 0;
  let missing = 0;
  for (const seed of demoTemplates) {
    const [template] = await db.select({ id: templates.id }).from(templates)
      .where(and(eq(templates.slug, seed.slug), eq(templates.creatorId, seed.creatorId))).limit(1);
    if (!template) {
      missing += seed.days.reduce((total, day) => total + day.activities.length, 0);
      continue;
    }
    const days = await db.select().from(templateDays).where(eq(templateDays.templateId, template.id));
    for (const [dayIndex, day] of seed.days.entries()) {
      const row = days.find((entry) => entry.dayNumber === dayIndex + 1);
      if (!row) {
        missing += day.activities.length;
        continue;
      }
      const activities = await db.select().from(templateActivities).where(eq(templateActivities.templateDayId, row.id));
      for (const [index, activity] of day.activities.entries()) {
        const existing = activities.find((entry) => entry.sortOrder === index && entry.title === activity.title);
        if (!existing) {
          missing += 1;
          continue;
        }
        matched += 1;
        const media = demoActivityMedia(seed.slug, activity);
        const coverImageUrl = media.coverImageUrl || existing.coverImageUrl;
        if (
          media.mapUrl !== existing.mapUrl ||
          media.timeLabel !== existing.timeLabel ||
          coverImageUrl !== existing.coverImageUrl ||
          existing.destinationId !== null
        ) {
          await db.update(templateActivities).set({
            mapUrl: media.mapUrl,
            timeLabel: media.timeLabel,
            coverImageUrl,
            destinationId: null,
          }).where(eq(templateActivities.id, existing.id));
          updated += 1;
        }
      }
    }
  }
  console.log(JSON.stringify({ matchedDemoActivities: matched, updatedDemoActivities: updated, missingDemoActivities: missing }));
}

async function main() {
  if (process.argv.includes("--refresh-demo")) {
    await refreshDemoTemplates();
    await pool.end();
    return;
  }
  const existing = await db.select({ value: count() }).from(templates);
  if ((existing[0]?.value ?? 0) > 0) {
    console.log("Seed skipped: templates already exist.");
    await pool.end();
    return;
  }

  await db.insert(profiles).values(demoProfiles).onConflictDoNothing();

  await db
    .insert(destinations)
    .values(
      CAMBODIA_PROVINCES.map((province) => ({
        name: province.name,
        slug: province.slug,
        province: province.name,
        category: province.category,
        description: province.description,
        coverImageUrl: province.coverImageUrl,
        latitude: province.latitude,
        longitude: province.longitude,
        status: "published" as const,
        isFeatured: province.featured,
        address: province.capital,
        travelTips: province.travelTips,
        code: province.code,
        nameKm: province.nameKm,
        capital: province.capital,
        region: province.region,
        areaKm2: province.areaKm2,
        population: province.population,
        populationYear: province.populationYear,
        borders: province.borders,
      })),
    )
    .onConflictDoNothing();

  const destinationRows = await db.select().from(destinations);
  const destinationBySlug = new Map(
    destinationRows.map((destination) => [destination.slug, destination]),
  );

  for (const seed of demoTemplates) {
    const [template] = await db
      .insert(templates)
      .values({
        creatorId: seed.creatorId,
        title: seed.title,
        slug: seed.slug,
        description: seed.description,
        province: seed.province,
        category: seed.category,
        coverImageUrl: seed.coverImageUrl,
        estimatedBudget: seed.estimatedBudget.toFixed(2),
        durationDays: seed.days.length,
        status: "published",
        publishedAt: new Date(),
      })
      .returning();

    for (const [dayIndex, day] of seed.days.entries()) {
      const [dayRow] = await db
        .insert(templateDays)
        .values({
          templateId: template.id,
          dayNumber: dayIndex + 1,
          title: day.title,
          description: day.description,
        })
        .returning();

      await db.insert(templateActivities).values(
        day.activities.map((activity, activityIndex) => ({
          templateDayId: dayRow.id,
          title: activity.title,
          activityType: activity.activityType,
          startTime: activity.startTime,
          endTime: activity.endTime,
          location: activity.location,
          destinationId: null,
          description: activity.description,
          ...demoActivityMedia(seed.slug, activity),
          estimatedCost: activity.estimatedCost.toFixed(2),
          sortOrder: activityIndex,
        })),
      );
    }
  }

  const profileRows = await db.select().from(profiles);
  const templateRows = await db.select().from(templates);
  const rankingMonth = rankingMonthFor(new Date());

  for (const template of templateRows) {
    const seed = demoTemplates.find((item) => item.slug === template.slug);
    if (!seed) continue;
    const others = profileRows.filter((profile) => profile.id !== template.creatorId);
    const creator = profileRows.find((profile) => profile.id === template.creatorId);

    for (const profile of others.slice(0, 4)) {
      await db
        .insert(templateLikes)
        .values({ templateId: template.id, userId: profile.id })
        .onConflictDoNothing();
    }
    for (const profile of others.slice(1, 4)) {
      await db
        .insert(templateSaves)
        .values({ templateId: template.id, userId: profile.id })
        .onConflictDoNothing();
    }
    for (let index = 0; index < 24; index += 1) {
      const profile = others[index % others.length];
      await db.insert(templateViews).values({
        templateId: template.id,
        userId: profile.id,
      });
    }

    const copyUsers = others.slice(0, template.creatorId === "demo-dara" ? 4 : 2);
    const snapshot: ItinerarySnapshot = {
      version: 1,
      days: seed.days.map((day, dayIndex) => ({
        dayNumber: dayIndex + 1,
        title: day.title,
        description: day.description,
        activities: day.activities.map((activity, activityIndex) => ({
          title: activity.title,
          activityType: activity.activityType,
          startTime: activity.startTime,
          endTime: activity.endTime,
          location: activity.location,
          destinationName: activity.destinationSlug
            ? destinationBySlug.get(activity.destinationSlug)?.name ?? null
            : null,
          description: activity.description,
          estimatedCost: activity.estimatedCost,
          sortOrder: activityIndex,
        })),
      })),
      source: {
        templateId: template.id,
        templateTitle: template.title,
        creatorId: template.creatorId,
        creatorName: creator?.displayName ?? "TosDer creator",
      },
    };

    for (const profile of copyUsers) {
      const [trip] = await db
        .insert(trips)
        .values({
          userId: profile.id,
          sourceTemplateId: template.id,
          sourceCreatorId: template.creatorId,
          title: `${template.title} — my copy`,
          itineraryData: snapshot,
        })
        .returning();

      await db
        .insert(templateUsageEvents)
        .values({
          templateId: template.id,
          creatorId: template.creatorId,
          userId: profile.id,
          tripId: trip.id,
          rankingMonth,
        })
        .onConflictDoNothing();
    }
  }

  console.log("Seeded profiles, destinations, templates, engagement, demo trips, and usage events.");
  await pool.end();
}

main().catch(async (error) => {
  console.error(error);
  await pool.end();
  process.exit(1);
});
