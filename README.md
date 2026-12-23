# AI WorkMate

A mobile app that helps employees learn to use AI tools at work in a safe and practical way.

AI WorkMate is an MVP made as an individual practical training project at LAB University of Applied Sciences.

## Features

- **AI Challenge of the Day** – one short, practical AI task every day. Mark it as done, add a note about what you learned and earn points.
- **Prompt Builder** – fill in role, task, goal, context and output format, and the app builds a clear prompt. Gives tips when information is missing. Prompts can be copied and saved.
- **AI Skills Path** – level, points and progress in four skill areas: Prompting, Checking AI output, Safe AI use and AI for productivity.
- **My AI Use Cases** – save the ways AI has helped you at work, with the tool used and the minutes saved.
- **AI Safety Check** – a short checklist to answer before pasting text into an AI tool. Shows whether it is safe and what to fix.
- **User accounts** – sign up, log in and log out. Each user only sees their own data.

The app does not connect to a real AI service. It teaches how to use AI tools, it does not run them.

## Tech stack

| Part | Technology |
| --- | --- |
| Mobile app | React Native with Expo (TypeScript, Expo Router) |
| Backend and database | Supabase (PostgreSQL, Auth, Row Level Security) |
| Testing on device | Expo Go on iPhone |
| Version control | Git and GitHub |

## Database

| Table | What it stores |
| --- | --- |
| `profiles` | Name and job role of each user |
| `skill_areas` | The four skill areas |
| `challenges` | Daily challenges with instructions, points and a safety tip |
| `challenge_completions` | Which challenges a user has completed, with a note |
| `saved_prompts` | Prompts saved from the Prompt Builder |
| `use_cases` | The user's own AI use cases |

Row Level Security is turned on, so a user can only read and change their own data.

## How to run the app

1. Install [Node.js](https://nodejs.org) and the **Expo Go** app on your phone.
2. Clone the repository and install the packages:

       git clone https://github.com/JuicyDawg/ai-workmate.git
       cd ai-workmate
       npm install

3. Create a file called `.env.local` in the project root with your own Supabase project details:

       EXPO_PUBLIC_SUPABASE_URL=your-supabase-project-url
       EXPO_PUBLIC_SUPABASE_KEY=your-supabase-publishable-key

4. Start the app:

       npx expo start --tunnel

5. Scan the QR code with your phone and the app opens in Expo Go.

## Project structure

    src/
      app/
        (tabs)/
          index.tsx       Home – AI Challenge of the Day
          prompts.tsx     Prompt Builder
          skills.tsx      AI Skills Path
          use-cases.tsx   My AI Use Cases
          profile.tsx     Profile and log out
          _layout.tsx     Bottom tab navigation
        login.tsx         Log in and sign up
        safety.tsx        AI Safety Check
        _layout.tsx       Shows login or the app depending on the session
      lib/
        supabase.ts       Supabase client

## Testing

The app was tested manually on an iPhone with Expo Go, using a test log of 26 test cases covering login, every feature, data privacy between users and usability. Issues found in testing were fixed and retested.

## Author

Nicolae Dobinda – LAB University of Applied Sciences, practical training project.
Supervisor: Rami Kivilahti.