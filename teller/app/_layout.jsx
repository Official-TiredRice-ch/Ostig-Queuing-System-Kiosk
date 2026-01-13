import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,

        // Back to the working slide_from_right animation
        animation: 'slide_from_left',
        
        // Optimized for mobile performance
        animationDuration: 200,

        // Keep screens in memory for faster navigation
        detachPreviousScreen: false,

        // Consistent background to prevent flashes
        contentStyle: {
          backgroundColor: '#0a3696',
        },
        
        // Mobile-optimized settings
        gestureEnabled: true,
        gestureDirection: 'horizontal',
        animationTypeForReplace: 'push',
        
        // Prevent layout shifts
        freezeOnBlur: true,
      }}
    />
  );
}
