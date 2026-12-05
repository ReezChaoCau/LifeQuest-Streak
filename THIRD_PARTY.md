# Third-party tools, services, and open-source software

This document declares the external tools, hosted services, libraries, fonts, icons, and assisted assets used to build **LifeQuest**.

## AI-assisted development tools

| Tool | Type | Used for | License / terms |
| --- | --- | --- | --- |
| OpenAI ChatGPT / Codex | AI development tool | Code review and editing, debugging, test and SQL drafting, documentation, UI copy, and deployment guidance. All proposed changes were reviewed and integrated by the team. | [OpenAI Terms of Use](https://openai.com/policies/terms-of-use/) |
| Anthropic Claude | AI development tool | Code assistance, repository contributions, implementation support, and documentation reviewed by the team. | [Anthropic Consumer Terms](https://www.anthropic.com/legal/consumer-terms) |
| OpenAI image generation | AI image tool | Assisted creation and iteration of project-specific visual artwork, including the LifeQuest quest-world authentication artwork. The team selected and integrated the final asset. | [OpenAI Terms of Use](https://openai.com/policies/terms-of-use/) |

These AI tools are **development aids only**. They are not bundled into the application, do not run at runtime, and do not receive LifeQuest user data from the deployed app.

## Hosted service

| Service | Used for | License / terms |
| --- | --- | --- |
| Supabase | Email authentication, PostgreSQL database, Row Level Security, migrations, and per-account cloud saves. | [Supabase Terms](https://supabase.com/terms) · [supabase-js — MIT](https://github.com/supabase/supabase-js/blob/master/LICENSE) |

## Main open-source dependencies

| Software | Used for | License |
| --- | --- | --- |
| Expo SDK, Expo Router, Expo Notifications, Expo Media Library, Expo Sharing | Cross-platform application framework, routing, reminders, media export, and sharing | [MIT](https://github.com/expo/expo/blob/main/LICENSE) |
| React, React DOM, React Native, React Native Web | Component rendering for web and native platforms | [MIT](https://github.com/facebook/react/blob/main/LICENSE) · [MIT](https://github.com/facebook/react-native/blob/main/LICENSE) |
| Supabase JavaScript Client | Authentication and database access | [MIT](https://github.com/supabase/supabase-js/blob/master/LICENSE) |
| Zustand | Client-side state management | [MIT](https://github.com/pmndrs/zustand/blob/main/LICENSE) |
| Zod | Runtime schema validation | [MIT](https://github.com/colinhacks/zod/blob/main/LICENSE) |
| i18next and react-i18next | English and Vietnamese localization | [MIT](https://github.com/i18next/i18next/blob/master/LICENSE) |
| React Native Reanimated and Gesture Handler | Interface animation and gestures | [MIT](https://github.com/software-mansion/react-native-reanimated/blob/main/LICENSE) · [MIT](https://github.com/software-mansion/react-native-gesture-handler/blob/main/LICENSE) |
| React Native Screens, Safe Area Context, SVG and Worklets | Navigation primitives, safe-area layout, vector graphics, and worklet support | MIT |
| AsyncStorage | Local preferences, including the selected appearance theme | [MIT](https://github.com/react-native-async-storage/async-storage/blob/main/LICENSE) |
| html2canvas-pro and react-native-view-shot | Rendering recap cards to shareable images | [MIT](https://github.com/yorickshan/html2canvas-pro/blob/main/LICENSE) · [MIT](https://github.com/gre/react-native-view-shot/blob/master/LICENSE) |

Exact versions and the complete transitive dependency graph are recorded in [package-lock.json](package-lock.json).

## Fonts

| Font | Used for | License |
| --- | --- | --- |
| Be Vietnam Pro | Vietnamese-friendly interface typography | [SIL Open Font License 1.1](https://openfontlicense.org/) |
| Space Grotesk | Light theme and geometric display typography | [SIL Open Font License 1.1](https://openfontlicense.org/) |
| VT323 | Arcade theme typography | [SIL Open Font License 1.1](https://openfontlicense.org/) |
| Montserrat | Earlier interface iterations and retained project dependency | [SIL Open Font License 1.1](https://openfontlicense.org/) |

The font packages are distributed through the corresponding @expo-google-fonts/* packages.

## Icons and visual assets

| Asset | Used for | License / origin |
| --- | --- | --- |
| @expo/vector-icons | Navigation, equipment, gacha, streak, and general interface icons | Package: [MIT](https://github.com/expo/vector-icons/blob/master/LICENSE) |
| Material Community Icons | Equipment, gacha, and streak symbols | [Apache-2.0](https://github.com/Templarian/MaterialDesign/blob/master/LICENSE) |
| Ionicons | General interface and recap symbols | [MIT](https://github.com/ionic-team/ionicons/blob/main/LICENSE) |
| assets/lifequest-quest-world.png | LifeQuest authentication artwork | Project-specific, AI-assisted artwork created and selected by the team using OpenAI image generation |
| docs/screenshots/* | README and demonstration screenshots | Captured by the team from the LifeQuest application using sample data |
| App icons and splash assets in assets/ | Application identity | Created and adapted for the LifeQuest project by the team |

## Team responsibility

The team reviewed the generated code and content, made the product decisions, integrated all changes, and remains responsible for the submitted application. No third-party tool is credited as an author or copyright owner of the LifeQuest source code.
