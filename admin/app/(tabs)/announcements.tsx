import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type AnnouncementItem = {
  id: string;
  text: string;
  visible: boolean;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function MiniSlider({
  value,
  min,
  max,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
}) {
  const pct = ((clamp(value, min, max) - min) / (max - min)) * 100;

  return (
    <View style={styles.sliderRow}>
      <Pressable
        onPress={() => onChange(clamp(value - 1, min, max))}
        style={styles.sliderButton}
        accessibilityRole="button">
        <ThemedText style={styles.sliderButtonText}>-</ThemedText>
      </Pressable>
      <View style={styles.sliderTrack}>
        <View style={[styles.sliderFill, { width: `${pct}%` }]} />
      </View>
      <Pressable
        onPress={() => onChange(clamp(value + 1, min, max))}
        style={styles.sliderButton}
        accessibilityRole="button">
        <ThemedText style={styles.sliderButtonText}>+</ThemedText>
      </Pressable>
    </View>
  );
}

function Swatch({ color }: { color: string }) {
  return <View style={[styles.swatch, { backgroundColor: color }]} />;
}

function ActionPill({
  label,
  variant,
  onPress,
}: {
  label: string;
  variant: 'primary' | 'ghost';
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.pill,
        variant === 'primary' ? styles.pillPrimary : styles.pillGhost,
        pressed ? { opacity: 0.85 } : undefined,
      ]}
      accessibilityRole="button">
      <ThemedText style={variant === 'primary' ? styles.pillPrimaryText : styles.pillGhostText}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export default function AnnouncementsScreen() {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const { width } = useWindowDimensions();
  const isWide = width >= 980;
  const contentPadding = width < 420 ? 12 : 16;

  const [speed, setSpeed] = useState(44);
  const [fontSize, setFontSize] = useState('40');
  const [fontWeight, setFontWeight] = useState<'400' | '500' | '600' | '700'>('700');
  const [fontColor, setFontColor] = useState('#FFFFFF');
  const [bgColor, setBgColor] = useState('#1400A8');
  const [shadowColor, setShadowColor] = useState('#000000');

  const [items, setItems] = useState<AnnouncementItem[]>([
    { id: '1', text: 'DEVELOPMENT BANK OF THE PHILIPPINES', visible: true },
    { id: '2', text: 'WE BUILD POSSIBILITIES', visible: true },
    { id: '3', text: 'HERE AT DBP CEBU BRANCH', visible: true },
  ]);

  const fontSizeNum = useMemo(() => {
    const n = Number(fontSize);
    return Number.isFinite(n) ? clamp(n, 10, 80) : 40;
  }, [fontSize]);

  const previewStyle = useMemo(
    () => ({
      color: fontColor,
      fontSize: fontSizeNum,
      fontWeight,
      textShadowColor: shadowColor,
      textShadowOffset: { width: 1, height: 1 },
      textShadowRadius: 2,
    }),
    [fontColor, fontSizeNum, fontWeight, shadowColor]
  );

  const palette = {
    bg: theme === 'dark' ? '#0D1117' : '#F4F7FB',
    card: theme === 'dark' ? '#151B23' : '#FFFFFF',
    border: theme === 'dark' ? '#263040' : '#DDE6F4',
    ink: Colors[theme].text,
    muted: theme === 'dark' ? '#9BA1A6' : '#6B7280',
    accent: theme === 'dark' ? '#7DD3FC' : '#0A7EA4',
  };

  function updateItem(id: string) {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, text: x.text.trim() || x.text } : x)));
  }

  function toggleVisible(id: string) {
    setItems((prev) => prev.map((x) => (x.id === id ? { ...x, visible: !x.visible } : x)));
  }

  return (
    <ThemedView style={[styles.screen, { backgroundColor: palette.bg }]}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { padding: contentPadding }]}>
        <View style={styles.container}>
          <View style={styles.header}>
            <ThemedText type="title" style={styles.headerTitle}>
              Announcement Settings
            </ThemedText>
            <ThemedText style={[styles.headerSubtitle, { color: palette.muted }]}>
              Control ticker style and manage announcement lines.
            </ThemedText>
          </View>

          <View style={[styles.grid, { flexDirection: isWide ? 'row' : 'column' }]}> 
            <View style={[styles.panel, { flex: isWide ? 1 : undefined }]}> 
              <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}> 
                <ThemedText type="subtitle" style={styles.cardTitle}>
                  Style Controls
                </ThemedText>

            <View style={styles.field}>
              <View style={styles.fieldRow}>
                <ThemedText style={styles.label}>Speed</ThemedText>
                <ThemedText style={[styles.value, { color: palette.muted }]}>{speed}</ThemedText>
              </View>
              <MiniSlider value={speed} min={0} max={100} onChange={setSpeed} />
            </View>

            <View style={styles.field}>
              <View style={styles.fieldRow}>
                <ThemedText style={styles.label}>Font size</ThemedText>
                <ThemedText style={[styles.value, { color: palette.muted }]}>{fontSizeNum}px</ThemedText>
              </View>
              <TextInput
                value={fontSize}
                onChangeText={setFontSize}
                keyboardType="numeric"
                style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                placeholder="40"
                placeholderTextColor={palette.muted}
              />
            </View>

            <View style={styles.field}>
              <ThemedText style={styles.label}>Font weight</ThemedText>
              <View style={styles.weightRow}>
                {(['400', '500', '600', '700'] as const).map((w) => (
                  <ActionPill
                    key={w}
                    label={w}
                    variant={fontWeight === w ? 'primary' : 'ghost'}
                    onPress={() => setFontWeight(w)}
                  />
                ))}
              </View>
            </View>

                <View style={styles.field}>
                  <View style={styles.colorRow}>
                    <View style={styles.colorLeft}>
                      <ThemedText style={styles.label}>Font color</ThemedText>
                      <TextInput
                        value={fontColor}
                        onChangeText={setFontColor}
                        style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                        placeholder="#FFFFFF"
                        placeholderTextColor={palette.muted}
                        autoCapitalize="characters"
                      />
                    </View>
                    <Swatch color={fontColor} />
                  </View>
                </View>

            <View style={styles.field}>
              <View style={styles.colorRow}>
                <View style={styles.colorLeft}>
                  <ThemedText style={styles.label}>Background color</ThemedText>
                  <TextInput
                    value={bgColor}
                    onChangeText={setBgColor}
                    style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                    placeholder="#1400A8"
                    placeholderTextColor={palette.muted}
                    autoCapitalize="characters"
                  />
                </View>
                <Swatch color={bgColor} />
              </View>
            </View>

            <View style={styles.field}>
              <View style={styles.colorRow}>
                <View style={styles.colorLeft}>
                  <ThemedText style={styles.label}>Shadow color</ThemedText>
                  <TextInput
                    value={shadowColor}
                    onChangeText={setShadowColor}
                    style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                    placeholder="#000000"
                    placeholderTextColor={palette.muted}
                    autoCapitalize="characters"
                  />
                </View>
                <Swatch color={shadowColor} />
              </View>
            </View>
              </View>
            </View>

            <View style={[styles.panel, { flex: isWide ? 1 : undefined }]}> 
              <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}> 
                <ThemedText type="subtitle" style={styles.cardTitle}>
                  Preview
                </ThemedText>

            <View style={[styles.previewWrap, { backgroundColor: bgColor, borderColor: palette.border }]}> 
              {items.filter((x) => x.visible).map((x) => (
                <View key={x.id} style={styles.previewLine}>
                  <ThemedText style={[previewStyle, styles.previewText]}>{x.text}</ThemedText>
                </View>
              ))}
              {items.filter((x) => x.visible).length === 0 && (
                <ThemedText style={[styles.previewEmpty, { color: palette.muted }]}>No visible lines</ThemedText>
              )}
            </View>

            <View style={styles.listHeaderRow}>
              <ThemedText type="subtitle" style={[styles.cardTitle, { marginTop: 8 }]}> 
                Lines
              </ThemedText>
            </View>

                <ScrollView style={{ maxHeight: 280 }}>
              {items.map((x) => (
                <View key={x.id} style={[styles.itemRow, { borderColor: palette.border }]}> 
                  <View style={styles.itemTextCol}>
                    <ThemedText style={styles.itemTitle} numberOfLines={1}>
                      {x.text}
                    </ThemedText>
                    <ThemedText style={[styles.itemMeta, { color: palette.muted }]}>
                      {x.visible ? 'Shown' : 'Hidden'}
                    </ThemedText>
                  </View>
                  <View style={styles.itemActions}>
                    <ActionPill label="Update" variant="primary" onPress={() => updateItem(x.id)} />
                    <ActionPill
                      label={x.visible ? 'Hide' : 'Show'}
                      variant="ghost"
                      onPress={() => toggleVisible(x.id)}
                    />
                  </View>
                </View>
              ))}
                </ScrollView>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: 90, // Add padding for top tab bar
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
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
  grid: {
    gap: 12,
    flex: 1,
  },
  panel: {
    minWidth: 0,
  },
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  cardTitle: {
    fontSize: 16,
  },
  field: {
    marginTop: 12,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
  },
  value: {
    fontSize: 12,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  weightRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    marginTop: 8,
  },
  colorRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    flexWrap: 'wrap',
  },
  colorLeft: {
    flex: 1,
  },
  swatch: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#00000022',
  },
  sliderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  sliderButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: '#00000012',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sliderButtonText: {
    fontSize: 18,
    fontWeight: '700',
  },
  sliderTrack: {
    flex: 1,
    height: 10,
    borderRadius: 99,
    backgroundColor: '#00000014',
    overflow: 'hidden',
    position: 'relative',
  },
  sliderFill: {
    height: '100%',
    backgroundColor: '#0A7EA4',
  },
  previewWrap: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    minHeight: 180,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewLine: {
    paddingVertical: 8,
  },
  previewText: {
    textAlign: 'center',
  },
  previewEmpty: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
  listHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderTopWidth: 1,
    gap: 10,
  },
  itemTextCol: {
    flex: 1,
    minWidth: 0,
  },
  itemTitle: {
    fontSize: 14,
    fontWeight: '700',
  },
  itemMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  itemActions: {
    flexDirection: 'row',
    gap: 8,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  pillPrimary: {
    backgroundColor: '#0A7EA4',
    borderColor: '#0A7EA4',
  },
  pillGhost: {
    backgroundColor: 'transparent',
    borderColor: '#00000022',
  },
  pillPrimaryText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
  },
  pillGhostText: {
    fontSize: 12,
    fontWeight: '800',
  },
});
