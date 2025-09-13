# PokeHabit: Gamify Your Habits

This is a Next.js application built with Firebase Studio that turns your daily habits into a fun Pokémon-style game. Complete tasks to encounter, battle, and capture Pokémon, leveling up your partner along the way.

## Project Structure Overview

The application follows a standard Next.js App Router structure, organized for clarity and maintainability.

### `src/app/` - The Core Application

This directory is the heart of the Next.js application.

- **`page.tsx`**: The main entry point for the app. It renders the primary client component, `PokeHabitClient`.
- **`layout.tsx`**: The root layout that wraps all pages. It sets up the basic HTML structure, fonts, and the global `Toaster` component for notifications.
- **`globals.css`**: This file contains global styles, Tailwind CSS imports, and all the color theme variables (for light and dark modes) that define the app's look and feel.

### `src/components/` - React Components

This directory holds all the React components used to build the user interface.

- **`poke-habit/`**: Contains components specific to the PokeHabit game logic.
  - **`PokeHabitClient.tsx`**: The most important component, acting as the central hub for the entire application. It manages all game state (player data, Pokémon, tasks, coins) using the `useLocalStorageState` hook to save progress in the browser. It orchestrates all user interactions and game logic.
  - **`StarterSelection.tsx`**: The first screen a new user sees, allowing them to choose their starter Pokémon.
  - **`PlayerProfile.tsx`**: A card that displays the currently equipped Pokémon's name, level, sprite, and experience bar.
  - **`TaskList.tsx` & `TaskForm.tsx`**: Components for displaying the list of current habits and the form for adding new ones.
  - **Modals (`EncounterModal.tsx`, `BattleResultModal.tsx`, `ShopModal.tsx`)**: These are dialogs that pop up for key game events like encountering a Pokémon, seeing battle results, or buying items from the Poké Mart.
- **`ui/`**: This folder contains all the reusable UI components from **shadcn/ui**, such as `Button`, `Card`, `Dialog`, `Input`, etc. These are the foundational building blocks for the app's interface.

### `src/ai/` - Generative AI Logic

This is where the AI-powered features of the application are defined using Genkit.

- **`genkit.ts`**: This file configures and initializes Genkit, setting up the connection to the Google AI models (e.g., Gemini).
- **`flows/`**: This directory contains Genkit "Flows," which are server-side functions that interact with the AI model.
  - **`calculate-battle-outcome.ts`**: This flow takes the power levels of the player's Pokémon and a wild Pokémon as input. It then prompts the AI to determine the battle's outcome (win/lose/draw), coins earned, and XP gained, returning the result in a structured JSON format.

### `src/lib/` - Shared Code, Data, and Types

This directory contains shared logic, constants, and type definitions used across the application.

- **`constants.ts`**: A crucial file that holds all the static data for the game. This includes base stats for all Pokémon (`POKEMON_DATA`), the list of items available in the shop, and helper functions like `createPlayerPokemon` to generate a new Pokémon for the player.
- **`types.ts`**: Defines all the TypeScript types and interfaces (e.g., `PlayerState`, `Task`, `Pokemon`). This ensures data consistency and provides type safety throughout the project.
- **`utils.ts`**: Contains utility functions, most notably `cn` for conditionally combining Tailwind CSS class names.

### `src/hooks/` - Custom React Hooks

This directory contains custom hooks to encapsulate and reuse stateful logic.

- **`use-local-storage-state.ts`**: A hook that simplifies saving and retrieving state from the browser's `localStorage`. This is what makes your game progress persist even after you close the browser tab.
- **`use-toast.ts`**: A hook for managing and displaying toast notifications for events like successful purchases or battle outcomes.

## How It All Interacts: A Quick Flow

1.  A user opens the app, and `page.tsx` renders **`PokeHabitClient`**.
2.  `PokeHabitClient` uses the **`useLocalStorageState`** hook to load the player's saved game. If it's a new player, it shows the **`StarterSelection`** component.
3.  The user adds a new habit using **`TaskForm`**.
4.  When the user completes a task in **`TaskList`**, `PokeHabitClient` triggers an **`EncounterModal`** with a wild Pokémon.
5.  If the user clicks "Fight," `PokeHabitClient` calls the **`calculateBattleOutcome`** function from the AI flow in `src/ai/flows/`.
6.  This AI flow runs on the server, communicates with the Gemini model to get a structured result, and sends it back to the client.
7.  `PokeHabitClient` receives the battle outcome, updates the player's state (coins, XP, level-ups), and displays the results in the **`BattleResultModal`**.
