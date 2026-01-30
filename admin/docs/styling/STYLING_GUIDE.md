# Admin App Styling Guide

## Overview
This guide provides a comprehensive overview of the styling system for the admin app. All styles are centralized and consistent across light and dark themes.

## File Structure

```
admin/
├── constants/
│   ├── theme.ts          # Color definitions for light/dark modes
│   └── styles.ts         # Spacing, typography, and common styles
└── components/
    └── ui/
        ├── button.tsx    # Reusable button component
        ├── card.tsx      # Reusable card component
        └── input.tsx     # Reusable input component
```

## Design Tokens

### Spacing Scale
Use the `Spacing` constant from `@/constants/styles`:

```typescript
import { Spacing } from '@/constants/styles';

// Available values:
Spacing.xs    // 4px
Spacing.sm    // 8px
Spacing.md    // 12px
Spacing.lg    // 16px
Spacing.xl    // 20px
Spacing.xxl   // 24px
Spacing.xxxl  // 32px
```

### Border Radius
Use the `BorderRadius` constant:

```typescript
import { BorderRadius } from '@/constants/styles';

BorderRadius.sm    // 8px
BorderRadius.md    // 12px
BorderRadius.lg    // 16px
BorderRadius.xl    // 20px
BorderRadius.full  // 999px (fully rounded)
```

### Typography
Use the `FontSize` and `FontWeight` constants:

```typescript
import { FontSize, FontWeight } from '@/constants/styles';

// Font sizes
FontSize.xs      // 11px
FontSize.sm      // 12px
FontSize.md      // 13px
FontSize.base    // 14px
FontSize.lg      // 16px
FontSize.xl      // 18px
FontSize.xxl     // 20px
FontSize.xxxl    // 24px
FontSize.title   // 26px
FontSize.hero    // 32px

// Font weights
FontWeight.normal     // '400'
FontWeight.medium     // '500'
FontWeight.semibold   // '600'
FontWeight.bold       // '700'
FontWeight.extrabold  // '800'
FontWeight.black      // '900'
```

## Theme Colors

### Using Theme Colors
Always use the `getThemedColors` helper or `Colors` from theme:

```typescript
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getThemedColors } from '@/constants/styles';
import { Colors } from '@/constants/theme';

const colorScheme = useColorScheme();
const theme = colorScheme ?? 'light';
const palette = getThemedColors(theme);

// Or use Colors directly
const textColor = Colors[theme].text;
```

### Available Colors

#### Base Colors
- `bg` - Primary background
- `card` - Card background
- `border` - Default border color
- `ink` - Primary text color
- `muted` - Muted text color
- `accent` - Accent color

#### Semantic Colors
- `primary` / `primaryDark` - Primary action color
- `success` / `successDark` - Success state
- `danger` / `dangerDark` - Error/danger state
- `warning` / `warningDark` - Warning state

#### Background Variants
- `bgSubtle` - Subtle background
- `bgHover` - Hover state background

#### Border Variants
- `borderLight` - Light border
- `borderHeavy` - Heavy border

## Reusable Components

### Button Component

```typescript
import { Button } from '@/components/ui/button';

<Button
  label="Click Me"
  variant="primary"  // 'primary' | 'secondary' | 'danger' | 'ghost'
  size="md"          // 'sm' | 'md' | 'lg'
  fullWidth={false}
  onPress={() => {}}
/>
```

### Card Component

```typescript
import { Card } from '@/components/ui/card';

<Card padding="md">
  {/* Your content */}
</Card>
```

### Input Component

```typescript
import { Input } from '@/components/ui/input';

<Input
  label="Email"
  placeholder="Enter email"
  value={email}
  onChangeText={setEmail}
  error={emailError}
/>
```

## Responsive Design

### Breakpoints

```typescript
import { Breakpoints, isWideScreen, isNarrowScreen } from '@/constants/styles';

const { width } = useWindowDimensions();

// Check screen size
const isWide = isWideScreen(width);      // >= 1100px
const isNarrow = isNarrowScreen(width);  // < 720px

// Available breakpoints
Breakpoints.mobile   // 420px
Breakpoints.tablet   // 720px
Breakpoints.desktop  // 980px
Breakpoints.wide     // 1100px
```

### Responsive Padding

```typescript
import { getResponsivePadding } from '@/constants/styles';

const { width } = useWindowDimensions();
const padding = getResponsivePadding(width);
```

## Common Patterns

### Creating a Themed Component

```typescript
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getThemedColors, Spacing, BorderRadius } from '@/constants/styles';

export function MyComponent() {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const palette = getThemedColors(theme);

  return (
    <View style={[
      styles.container,
      {
        backgroundColor: palette.card,
        borderColor: palette.border,
      }
    ]}>
      {/* Content */}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 1,
  },
});
```

### Hover States

```typescript
<Pressable
  onPress={handlePress}
  style={({ pressed }) => [
    styles.button,
    pressed && { opacity: Opacity.hover }
  ]}>
  <Text>Press Me</Text>
</Pressable>
```

## Best Practices

1. **Always use design tokens** - Never hardcode values like `padding: 12` or `fontSize: 14`
2. **Use themed colors** - Always get colors from the theme system
3. **Responsive by default** - Use `useWindowDimensions` for responsive layouts
4. **Reuse components** - Use the UI components instead of creating custom ones
5. **Consistent spacing** - Use the spacing scale for margins and padding
6. **Semantic naming** - Use semantic color names (primary, danger) not specific colors (red, blue)

## Migration Guide

### Before (Hardcoded)
```typescript
const styles = StyleSheet.create({
  button: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#0A7EA4',
  },
  text: {
    fontSize: 14,
    fontWeight: '900',
    color: '#FFFFFF',
  },
});
```

### After (Using Design System)
```typescript
import { Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/styles';
import { Colors } from '@/constants/theme';

const styles = StyleSheet.create({
  button: {
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.light.primary,
  },
  text: {
    fontSize: FontSize.base,
    fontWeight: FontWeight.black,
    color: '#FFFFFF',
  },
});
```

## Dark Mode Support

All components automatically support dark mode when using the theme system:

```typescript
// This automatically adapts to light/dark mode
const colorScheme = useColorScheme();
const theme = colorScheme ?? 'light';
const palette = getThemedColors(theme);

<View style={{ backgroundColor: palette.card }}>
  <ThemedText>This text adapts to the theme</ThemedText>
</View>
```

## Common Issues

### Issue: Colors don't change in dark mode
**Solution**: Make sure you're using `getThemedColors(theme)` or `Colors[theme]` instead of hardcoded colors.

### Issue: Inconsistent spacing
**Solution**: Use the `Spacing` constant instead of hardcoded pixel values.

### Issue: Component doesn't respond to theme changes
**Solution**: Ensure you're using `useColorScheme()` hook and passing the theme to your styles.

## Resources

- [React Native StyleSheet](https://reactnative.dev/docs/stylesheet)
- [Expo Router Theming](https://docs.expo.dev/develop/user-interface/color-themes/)
- [Design System Best Practices](https://www.designsystems.com/)
