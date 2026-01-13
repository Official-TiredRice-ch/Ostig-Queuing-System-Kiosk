import { Stack } from 'expo-router';

export default function PriorityLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        
        // Keep the working slide_from_right for Priority
        animation: 'slide_from_right',
        
        // Same settings as the working version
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