# Example Refactor: Before & After

This document shows a real example of refactoring existing code to use the new styling system.

## Example 1: Button Component

### Before (Old Code)
```typescript
function ActionButton({
  label,
  tone,
  onPress,
}: {
  label: string;
  tone: 'primary' | 'neutral' | 'danger';
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        tone === 'primary' ? styles.btnPrimary : tone === 'danger' ? styles.btnDanger : styles.btnNeutral,
        pressed ? { opacity: 0.85 } : undefined,
      ]}
      accessibilityRole="button">
      <ThemedText
        style={tone === 'neutral' ? styles.btnNeutralText : styles.btnText}
        numberOfLines={1}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1,
    minWidth: 80,
    alignItems: 'center',
  },
  btnPrimary: {
    backgroundColor: '#0A7EA4',
    borderColor: '#0A7EA4',
  },
  btnNeutral: {
    backgroundColor: 'transparent',
    borderColor: '#00000022',
  },
  btnDanger: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  btnText: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 12,
  },
  btnNeutralText: {
    fontWeight: '900',
    fontSize: 12,
  },
});
```

### After (New Code)
```typescript
import { Button } from '@/components/ui';

// Usage:
<Button label="Save" variant="primary" onPress={handleSave} />
<Button label="Cancel" variant="secondary" onPress={handleCancel} />
<Button label="Delete" variant="danger" onPress={handleDelete} />
```

**Lines of code:** 60 → 3 (95% reduction!)

---

## Example 2: Card with Content

### Before (Old Code)
```typescript
const colorScheme = useColorScheme();
const theme = colorScheme ?? 'light';

const palette = useMemo(
  () => ({
    bg: theme === 'dark' ? '#0D1117' : '#F4F7FB',
    card: theme === 'dark' ? '#151B23' : '#FFFFFF',
    border: theme === 'dark' ? '#263040' : '#DDE6F4',
    ink: Colors[theme].text,
    muted: theme === 'dark' ? '#9BA1A6' : '#6B7280',
  }),
  [theme]
);

<View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}>
  <ThemedText type="subtitle" style={styles.cardTitle}>
    My Card
  </ThemedText>
  <ThemedText style={[styles.cardSubtitle, { color: palette.muted }]}>
    Card description
  </ThemedText>
</View>

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  cardTitle: {
    fontSize: 16,
  },
  cardSubtitle: {
    fontSize: 12,
    marginTop: 2,
  },
});
```

### After (New Code)
```typescript
import { Card } from '@/components/ui';
import { getThemedColors } from '@/constants/styles';

const colorScheme = useColorScheme();
const theme = colorScheme ?? 'light';
const palette = getThemedColors(theme);

<Card>
  <ThemedText type="subtitle">My Card</ThemedText>
  <ThemedText style={{ color: palette.muted, marginTop: 2 }}>
    Card description
  </ThemedText>
</Card>
```

**Improvement:** Cleaner, more maintainable, uses centralized palette

---

## Example 3: Input Field

### Before (Old Code)
```typescript
const colorScheme = useColorScheme();
const theme = colorScheme ?? 'light';

const palette = {
  border: theme === 'dark' ? '#263040' : '#DDE6F4',
  ink: Colors[theme].text,
  muted: theme === 'dark' ? '#9BA1A6' : '#6B7280',
};

<View style={styles.field}>
  <ThemedText style={styles.fieldLabel}>Email</ThemedText>
  <TextInput
    value={email}
    onChangeText={setEmail}
    style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
    placeholder="Enter email"
    placeholderTextColor={palette.muted}
  />
</View>

const styles = StyleSheet.create({
  field: {
    marginTop: 10,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
});
```

### After (New Code)
```typescript
import { Input } from '@/components/ui';

<Input
  label="Email"
  value={email}
  onChangeText={setEmail}
  placeholder="Enter email"
/>
```

**Lines of code:** 35 → 6 (83% reduction!)

---

## Example 4: Status Badge

### Before (Old Code)
```typescript
function StatusPill({ status }: { status: 'finished' | 'called' | 'held' }) {
  const tone =
    status === 'finished'
      ? { bg: '#22C55E33', fg: '#15803D' }
      : status === 'called'
      ? { bg: '#0A7EA433', fg: '#0A7EA4' }
      : { bg: '#F59E0B33', fg: '#B45309' };

  return (
    <View style={[styles.statusPill, { backgroundColor: tone.bg, borderColor: tone.fg }]}>
      <ThemedText style={[styles.statusPillText, { color: tone.fg }]} numberOfLines={1}>
        {status.toUpperCase()}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '900',
  },
});
```

### After (New Code)
```typescript
import { Badge } from '@/components/ui';

function StatusPill({ status }: { status: 'finished' | 'called' | 'held' }) {
  const variant = 
    status === 'finished' ? 'success' :
    status === 'called' ? 'info' : 'warning';
  
  return <Badge label={status.toUpperCase()} variant={variant} />;
}
```

**Lines of code:** 30 → 8 (73% reduction!)

---

## Example 5: Responsive Layout

### Before (Old Code)
```typescript
const { width } = useWindowDimensions();
const isWide = width >= 1100;
const isNarrow = width < 720;

<View style={[styles.grid, { flexDirection: isWide ? 'row' : 'column' }]}>
  <View style={[styles.leftCol, { flex: isWide ? 0.9 : undefined }]}>
    {/* Left content */}
  </View>
  <View style={[styles.rightCol, { flex: isWide ? 1.35 : undefined }]}>
    {/* Right content */}
  </View>
</View>

const styles = StyleSheet.create({
  grid: {
    gap: 12,
    flex: 1,
  },
  leftCol: {
    minWidth: 0,
  },
  rightCol: {
    minWidth: 0,
  },
});
```

### After (New Code)
```typescript
import { useWindowDimensions } from 'react-native';
import { isWideScreen, Spacing } from '@/constants/styles';

const { width } = useWindowDimensions();
const isWide = isWideScreen(width);

<View style={[styles.grid, { flexDirection: isWide ? 'row' : 'column' }]}>
  <View style={{ flex: isWide ? 0.9 : 1, minWidth: 0 }}>
    {/* Left content */}
  </View>
  <View style={{ flex: isWide ? 1.35 : 1, minWidth: 0 }}>
    {/* Right content */}
  </View>
</View>

const styles = StyleSheet.create({
  grid: {
    gap: Spacing.md,
    flex: 1,
  },
});
```

**Improvement:** Uses centralized breakpoint helper and spacing constant

---

## Example 6: Complete Screen Header

### Before (Old Code)
```typescript
const colorScheme = useColorScheme();
const theme = colorScheme ?? 'light';
const { width } = useWindowDimensions();
const contentPadding = width < 420 ? 12 : 16;

const palette = useMemo(
  () => ({
    bg: theme === 'dark' ? '#0D1117' : '#F4F7FB',
    muted: theme === 'dark' ? '#9BA1A6' : '#6B7280',
  }),
  [theme]
);

<View style={[styles.screen, { backgroundColor: palette.bg, padding: contentPadding }]}>
  <View style={styles.header}>
    <ThemedText type="title" style={styles.headerTitle}>
      Settings
    </ThemedText>
    <ThemedText style={[styles.headerSubtitle, { color: palette.muted }]}>
      Admin configuration and controls.
    </ThemedText>
  </View>
</View>

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingVertical: 12,
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 26,
    lineHeight: 30,
  },
  headerSubtitle: {
    marginTop: 6,
    fontSize: 14,
  },
});
```

### After (New Code)
```typescript
import { useColorScheme } from '@/hooks/use-color-scheme';
import { getThemedColors, getResponsivePadding, Spacing, FontSize } from '@/constants/styles';
import { useWindowDimensions } from 'react-native';

const colorScheme = useColorScheme();
const theme = colorScheme ?? 'light';
const palette = getThemedColors(theme);
const { width } = useWindowDimensions();
const padding = getResponsivePadding(width);

<View style={[styles.screen, { backgroundColor: palette.bg, padding }]}>
  <View style={styles.header}>
    <ThemedText type="title">Settings</ThemedText>
    <ThemedText style={[styles.subtitle, { color: palette.muted }]}>
      Admin configuration and controls.
    </ThemedText>
  </View>
</View>

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingVertical: Spacing.md,
    marginBottom: Spacing.md,
  },
  subtitle: {
    marginTop: Spacing.xs + 2,
    fontSize: FontSize.base,
  },
});
```

**Improvement:** Uses design tokens and helper functions

---

## Summary

### Key Improvements

1. **Less Code**: 60-95% reduction in component code
2. **More Consistent**: All components use the same design tokens
3. **Better Maintainability**: Changes to design system propagate automatically
4. **Easier to Read**: Clear, semantic component names
5. **Type Safe**: Full TypeScript support
6. **Dark Mode**: Automatic theme support

### Migration Strategy

You don't need to refactor everything at once:

1. **New Features**: Use new components from the start
2. **Bug Fixes**: When fixing bugs, refactor the component
3. **Updates**: When adding features, refactor the screen
4. **Gradual**: One component/screen at a time

### Next Steps

1. Start using `Button`, `Card`, `Input`, `Badge` in new code
2. Replace hardcoded values with design tokens when updating existing code
3. Use `getThemedColors()` for consistent theming
4. Refer to [STYLING_CHEATSHEET.md](./STYLING_CHEATSHEET.md) for quick reference
