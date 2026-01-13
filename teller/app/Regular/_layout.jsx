import { Stack } from 'expo-router';

export default function RegularLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        
        // Use working slide_from_right for Regular (no crash)
        animation: 'slide_from_right',
        
        // Working settings
        animationDuration: 200,
        detachPreviousScreen: false,
        contentStyle: {
          backgroundColor: '#0a3696',
        },
        gestureEnabled: true,
        gestureDirection: 'horizontal',
        animationTypeForReplace: 'push',
        freezeOnBlur: true,
      }}
    />
  );
}