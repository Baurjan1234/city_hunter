# 🗺️ City Hunter - Location Scavenger Hunt Game

A fast-paced geography game where players race against time to identify famous world landmarks using Google Maps!

## 🎮 Features

- **10 Rounds of Fun**: Identify iconic landmarks from around the world
- **Interactive Google Maps**: Click to place your guess on a real map
- **Smart Scoring System**:
  - Distance-based scoring (closer = more points)
  - Time bonuses for quick answers
  - Perfect guess (< 1km) = maximum points
- **Hint System**: Get help when stuck (with 50% point penalty)
- **Visual Feedback**: See how close you were with real-time distance calculations
- **Educational**: Learn about world-famous landmarks and their locations

## 🏗️ Built With

- **Next.js 16** - React framework
- **Google Maps API** - Interactive mapping
- **Tailwind CSS** - Styling
- **TypeScript** - Type safety

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ installed
- A Google Maps API key

### Installation

1. Clone the repository:

```bash
git clone <your-repo-url>
cd mini_game
```

2. Install dependencies:

```bash
pnpm install
```

3. Set up your Google Maps API key:

   - Go to [Google Cloud Console](https://console.cloud.google.com/google/maps-apis/)
   - Create a new project (or select an existing one)
   - Enable the **Maps JavaScript API**
   - Create an API key
   - Copy `.env.example` to `.env.local`:

   ```bash
   cp .env.example .env.local
   ```

   - Add your API key to `.env.local`:

   ```
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
   ```

4. Run the development server:

```bash
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 🎯 How to Play

1. **Read the Clue**: Each round presents a clue about a famous landmark
2. **Make Your Guess**: Click on the map where you think the location is
3. **Use Hints**: If you're stuck, reveal a hint (costs 50% of your score)
4. **Submit**: Click submit before time runs out (60 seconds per round)
5. **Score Points**:
   - Accuracy matters: The closer you are, the more points you get
   - Speed matters: Quick guesses earn time bonuses
   - Perfect guesses (< 1km away) earn maximum points!

## 🗺️ Landmarks Included

The game features 10 iconic locations:

- Eiffel Tower (France)
- Taj Mahal (India)
- Statue of Liberty (USA)
- Great Wall of China (China)
- Colosseum (Italy)
- Christ the Redeemer (Brazil)
- Big Ben (United Kingdom)
- Sydney Opera House (Australia)
- Pyramids of Giza (Egypt)
- Machu Picchu (Peru)

## 📊 Scoring System

- **Perfect guess** (< 1km): 1000 points + time bonus
- **Excellent** (< 10km): 800-900 points + time bonus
- **Great** (< 50km): 500-800 points + time bonus
- **Good** (< 100km): 300-600 points + time bonus
- **Decent** (< 500km): Up to 400 points
- **Way off** (> 5000km): Minimum 50 points

**Time Bonus**: Up to 200 extra points for quick answers
**Hint Penalty**: -50% of total score if hint is used

## 🛠️ Project Structure

```
src/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main page
│   └── globals.css         # Global styles
├── components/
│   └── CityHunterGame.tsx  # Main game component
├── data/
│   └── locations.ts        # Landmark data
└── utils/
    └── scoring.ts          # Scoring logic
```

## 🎨 Customization

### Adding More Locations

Edit `src/data/locations.ts` to add new landmarks:

```typescript
{
  id: 11,
  name: "Your Landmark",
  coordinates: { lat: 0.0, lng: 0.0 },
  clue: "Your clue here",
  hint: "Your hint here",
  country: "Country"
}
```

### Adjusting Game Settings

In `src/components/CityHunterGame.tsx`:

- `ROUND_TIME`: Change seconds per round (default: 60)
- `TOTAL_ROUNDS`: Change number of rounds (default: 10)

## 📝 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 🌟 Show Your Support

Give a ⭐️ if you enjoyed this game!
