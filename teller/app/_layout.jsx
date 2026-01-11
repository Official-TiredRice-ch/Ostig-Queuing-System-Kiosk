import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,

        // MUST be none (fade still flashes)
        animation: 'none',

        // Prevent screen from detaching
        detachPreviousScreen: false,

        contentStyle: {
          backgroundColor: '#0a3696',
        },
      }}
    />
  );
}
