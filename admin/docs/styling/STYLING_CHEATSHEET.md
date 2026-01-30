# Admin App Styling Cheat Sheet

Quick reference for the most common styling patterns.

## 🎨 Import Essentials

```typescript
// Design tokens
import { Spacing, BorderRadius, FontSize, FontWeight } from '@/constants/styles';

// Colors
import { Colors } from '@/constants/theme';
import { getThemedColors } from '@/constants/styles';

// Theme hook
import { useColorScheme } from '@/hooks/use-color-scheme';

// UI Components
import { Button, Card, Input, Badge } from '@/components/ui';
```

## 📏 Spacing

```typescript
padding: Spacing.xs    // 4px
padding: Spacing.sm    // 8px
padding: Spacing.md    // 12px  ⭐ Most common
padding: Spacing.lg    // 16px
padding: Spacing.xl    // 20px
padding: Spacing.xxl   // 24px
padding: Spacing.xxxl  // 32px
```

## 🔲 Border Radius

```typescript
borderRadius: BorderRadius.sm    // 8px
borderRadius: BorderRadius.md    // 12px  ⭐ Most common
borderRadius: BorderRadius.lg    // 16px
borderRadius: BorderRadius.xl    // 20px
borderRadius: BorderRadius.full  // 999px (pills)
```

## 📝 Typography

```typescript
// Font Sizes
fontSize: FontSize.xs      // 11px
fontSize: FontSize.sm      // 12px
fontSize: FontSize.md      // 13px
fontSize: FontSize.base    // 14px  ⭐ Most common
fontSize: FontSize.lg      // 16px
fontSize: FontSize.title   // 26px

// Font Weights
fontWeight: FontWeight.normal     // '400'
fontWeight: FontWeight.semibold   // '600'
fontWeight: FontWeight.bold       // '700'  ⭐ Most common
fontWeight: FontWeight.black      // '900'
```

## 🎨 Colors

```typescript
const colorScheme = useColorScheme();
const theme = colorScheme ?? 'light';

// Method 1: Direct
backgroundColor: Colors[theme].primary
color: Colors[theme].text
borderColor: Colors[theme].border

// Method 2: Helper
const palette = getThemedColors(theme);
backgroundColor: palette.card
color: palette.ink
borderColor: palette.border
```

### Common Colors
```typescript
Colors[theme].primary      // #0A7EA4 (light) / #7DD3FC (dark)
Colors[theme].success      // #22C55E
Colors[theme].danger       // #DC2626
Colors[theme].warning      // #F59E0B
Colors[theme].text         // Primary text
Colors[theme].textMuted    // Secondary text
Colors[theme].border       // Default border
Colors[theme].bgPrimary    // Main background
Colors[theme].bgSecondary  // Card background
```

## 🔘 Button Component

```typescript
// Primary button
<Button label="Save" variant="primary" onPress={handleSave} />

// Secondary button
<Button label="Cancel" variant="secondary" onPress={handleCancel} />

// Danger button
<Button label="Delete" variant="danger" onPress={handleDelete} />

// Ghost button
<Button label="Skip" variant="ghost" onPress={handleSkip} />

// Sizes
<Button label="Small" size="sm" />
<Button label="Medium" size="md" />  // Default
<Button label="Large" size="lg" />

// Full width
<Button label="Submit" fullWidth onPress={handleSubmit} />
```

## 🃏 Card Component

```typescript
// Default card
<Card>
  <Text>Content</Text>
</Card>

// Custom padding
<Card padding="sm">   // 8px
<Card padding="md">   // 12px (default)
<Card padding="lg">   // 16px
<Card padding="xl">   // 20px
```

## 📝 Input Component

```typescript
// Basic input
<Input
  value={name}
  onChangeText={setName}
  placeholder="Enter name"
/>

// With label
<Input
  label="Email"
  value={email}
  onChangeText={setEmail}
  placeholder="Enter email"
/>

// With error
<Input
  label="Password"
  value={password}
  onChangeText={setPassword}
  error={passwordError}
  secureTextEntry
/>
```

## 🏷️ Badge Component

```typescript
<Badge label="Active" variant="success" />
<Badge label="Pending" variant="warning" />
<Badge label="Error" variant="danger" />
<Badge label="Info" variant="info" />
<Badge label="Default" variant="neutral" />
```

## 📱 Responsive Design

```typescript
import { useWindowDimensions } from 'react-native';
import { isWideScreen, isNarrowScreen, Breakpoints } from '@/constants/styles';

const { width } = useWindowDimensions();

// Check screen size
const isWide = isWideScreen(width);      // >= 1100px
const isNarrow = isNarrowScreen(width);  // < 720px

// Conditional layout
<View style={{ flexDirection: isWide ? 'row' : 'column' }}>

// Breakpoints
width >= Breakpoints.mobile    // 420px
width >= Breakpoints.tablet    // 720px
width >= Breakpoints.desktop   // 980px
width >= Breakpoints.wide      // 1100px
```

## 🎭 Themed Component Pattern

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
      <ThemedText>Content</ThemedText>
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

## 🎯 Common Patterns

### Hover/Press State
```typescript
<Pressable
  onPress={handlePress}
  style={({ pressed }) => [
    styles.button,
    pressed && { opacity: 0.85 }
  ]}>
```

### Flex Layout
```typescript
// Row with gap
<View style={{ flexDirection: 'row', gap: Spacing.md }}>

// Column with gap
<View style={{ flexDirection: 'column', gap: Spacing.sm }}>

// Center content
<View style={{ alignItems: 'center', justifyContent: 'center' }}>
```

### Conditional Styling
```typescript
<View style={[
  styles.base,
  isActive && styles.active,
  isDisabled && styles.disabled,
]}>
```

## ⚡ Quick Wins

### Replace This:
```typescript
padding: 12
borderRadius: 16
fontSize: 14
fontWeight: '900'
backgroundColor: '#0A7EA4'
```

### With This:
```typescript
padding: Spacing.md
borderRadius: BorderRadius.lg
fontSize: FontSize.base
fontWeight: FontWeight.black
backgroundColor: Colors[theme].primary
```

## 🚫 Don't Do This

```typescript
// ❌ Hardcoded colors
backgroundColor: '#0A7EA4'
color: '#FFFFFF'

// ❌ Magic numbers
padding: 12
fontSize: 14

// ❌ Inline styles everywhere
<View style={{ padding: 12, borderRadius: 16 }}>

// ❌ Not using theme
backgroundColor: '#FFFFFF'  // Won't work in dark mode
```

## ✅ Do This Instead

```typescript
// ✅ Use theme colors
backgroundColor: Colors[theme].primary
color: palette.ink

// ✅ Use design tokens
padding: Spacing.md
fontSize: FontSize.base

// ✅ Use StyleSheet
const styles = StyleSheet.create({
  container: {
    padding: Spacing.md,
    borderRadius: BorderRadius.lg,
  },
});

// ✅ Use themed colors
backgroundColor: palette.card  // Works in both modes
```

## 📚 More Info

- Full guide: `STYLING_GUIDE.md`
- Improvements: `STYLING_IMPROVEMENTS.md`
- Design tokens: `constants/styles.ts`
- Theme colors: `constants/theme.ts`
