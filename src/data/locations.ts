export interface Location {
  id: number;
  name: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  clue: string;
  hint: string;
  country: string;
}

export const locations: Location[] = [
  {
    id: 1,
    name: "Eiffel Tower",
    coordinates: { lat: 48.8584, lng: 2.2945 },
    clue: "This iconic iron lattice tower in Europe was built for the 1889 World's Fair and is now one of the most visited monuments in the world.",
    hint: "Located in Paris, France",
    country: "France",
  },
  {
    id: 2,
    name: "Taj Mahal",
    coordinates: { lat: 27.1751, lng: 78.0421 },
    clue: "This white marble mausoleum was built by an emperor in memory of his beloved wife. It's considered the jewel of Islamic art.",
    hint: "Located in Agra, India",
    country: "India",
  },
  {
    id: 3,
    name: "Statue of Liberty",
    coordinates: { lat: 40.6892, lng: -74.0445 },
    clue: "A colossal neoclassical sculpture gifted by France, standing on an island holding a torch and a tablet.",
    hint: "Located in New York Harbor, USA",
    country: "USA",
  },
  {
    id: 4,
    name: "Great Wall of China",
    coordinates: { lat: 40.4319, lng: 116.5704 },
    clue: "This ancient series of fortifications stretches thousands of miles and was built to protect against invasions.",
    hint: "Located in Northern China",
    country: "China",
  },
  {
    id: 5,
    name: "Colosseum",
    coordinates: { lat: 41.8902, lng: 12.4922 },
    clue: "An ancient amphitheater where gladiators once fought, this oval structure is one of the greatest works of Roman architecture.",
    hint: "Located in Rome, Italy",
    country: "Italy",
  },
  {
    id: 6,
    name: "Christ the Redeemer",
    coordinates: { lat: -22.9519, lng: -43.2105 },
    clue: "This massive Art Deco statue of Jesus stands atop a mountain overlooking a major South American city.",
    hint: "Located in Rio de Janeiro, Brazil",
    country: "Brazil",
  },
  {
    id: 7,
    name: "Big Ben",
    coordinates: { lat: 51.5007, lng: -0.1246 },
    clue: "This famous clock tower is part of the Palace of Westminster and its bells have rung across the city for over 150 years.",
    hint: "Located in London, England",
    country: "United Kingdom",
  },
  {
    id: 8,
    name: "Sydney Opera House",
    coordinates: { lat: -33.8568, lng: 151.2153 },
    clue: "This distinctive building with its white shell-like roof is a masterpiece of 20th-century architecture on a harbor.",
    hint: "Located in Sydney, Australia",
    country: "Australia",
  },
  {
    id: 9,
    name: "Pyramids of Giza",
    coordinates: { lat: 29.9792, lng: 31.1342 },
    clue: "These ancient wonders are the tombs of pharaohs, built over 4,500 years ago and are the last remaining of the Seven Wonders of the Ancient World.",
    hint: "Located near Cairo, Egypt",
    country: "Egypt",
  },
  {
    id: 10,
    name: "Machu Picchu",
    coordinates: { lat: -13.1631, lng: -72.545 },
    clue: "This 15th-century Inca citadel sits high in the Andes Mountains and remained hidden from the world until 1911.",
    hint: "Located in Peru",
    country: "Peru",
  },
];
