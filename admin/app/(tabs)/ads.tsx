import React, { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, TextInput, View, useWindowDimensions } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type AdFile = {
  id: string;
  name: string;
};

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

function ToolPill({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.pill, pressed ? { opacity: 0.85 } : undefined]}
      accessibilityRole="button">
      <ThemedText style={styles.pillText} numberOfLines={1}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export default function AdsScreen() {
  const colorScheme = useColorScheme();
  const theme = colorScheme ?? 'light';
  const { width } = useWindowDimensions();
  const isWide = width >= 980;
  const contentPadding = width < 420 ? 12 : 16;

  const palette = useMemo(
    () => ({
      bg: theme === 'dark' ? '#0D1117' : '#F4F7FB',
      card: theme === 'dark' ? '#151B23' : '#FFFFFF',
      border: theme === 'dark' ? '#263040' : '#DDE6F4',
      ink: Colors[theme].text,
      muted: theme === 'dark' ? '#9BA1A6' : '#6B7280',
      accent: theme === 'dark' ? '#7DD3FC' : '#0A7EA4',
    }),
    [theme]
  );

  const [files, setFiles] = useState<AdFile[]>([
    { id: '1', name: 'dbpvid1.mp4' },
    { id: '2', name: 'dbpvid2.mp4' },
    { id: '3', name: 'dbpvid3.mp4' },
  ]);

  const [selectedId, setSelectedId] = useState('3');

  const selected = useMemo(() => files.find((f) => f.id === selectedId) ?? files[0], [files, selectedId]);

  const [trimStart, setTrimStart] = useState('0');
  const [trimEnd, setTrimEnd] = useState('0');
  const [resize, setResize] = useState('1920 x 1080 (Full HD)');
  const [rotate, setRotate] = useState('0° (Original)');

  function toast(msg: string) {
    Alert.alert('Ads', msg);
  }

  function renameFile(id: string) {
    setFiles((prev) => prev.map((f) => (f.id === id ? { ...f, name: f.name.replace('.mp4', '-renamed.mp4') } : f)));
    toast('Renamed (demo). Hook this to your file storage when ready.');
  }

  function deleteFile(id: string) {
    setFiles((prev) => {
      const next = prev.filter((f) => f.id !== id);
      if (selectedId === id) {
        setSelectedId(next[0]?.id ?? '');
      }
      return next;
    });
    toast('Deleted (demo). Hook this to your file storage when ready.');
  }

  return (
    <ThemedView style={[styles.screen, { backgroundColor: palette.bg }]}>
      <View style={[styles.container, { padding: contentPadding }]}>
        <View style={styles.header}>
          <ThemedText type="title" style={styles.headerTitle}>
            Advertisements Settings
          </ThemedText>
          <ThemedText style={[styles.headerSubtitle, { color: palette.muted }]}>
            Manage the video playlist and basic tools.
          </ThemedText>
        </View>

        <View style={[styles.grid, { flexDirection: isWide ? 'row' : 'column' }]}> 
        <View style={[styles.leftCol, { flex: isWide ? 0.95 : undefined }]}> 
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border }]}> 
            <ThemedText type="subtitle" style={styles.cardTitle}>
              Advertisement List
            </ThemedText>

            <FlatList
              data={files}
              keyExtractor={(x) => x.id}
              contentContainerStyle={{ paddingTop: 10, gap: 10 }}
              renderItem={({ item }) => {
                const isSelected = item.id === selectedId;
                return (
                  <Pressable
                    onPress={() => setSelectedId(item.id)}
                    style={({ pressed }) => [
                      styles.fileRow,
                      { borderColor: palette.border },
                      isSelected ? styles.fileRowSelected : undefined,
                      pressed ? { opacity: 0.9 } : undefined,
                    ]}
                    accessibilityRole="button">
                    <View style={styles.fileNameCol}>
                      <ThemedText style={[styles.fileName, isSelected ? styles.fileNameSelected : undefined]}>
                        {item.name}
                      </ThemedText>
                      <ThemedText style={[styles.fileMeta, { color: palette.muted }]}>Tap to preview</ThemedText>
                    </View>
                    <View style={styles.fileActions}>
                      <ActionButton label="Rename" tone="neutral" onPress={() => renameFile(item.id)} />
                      <ActionButton label="Delete" tone="danger" onPress={() => deleteFile(item.id)} />
                    </View>
                  </Pressable>
                );
              }}
            />
          </View>
        </View>

        <View style={[styles.rightCol, { flex: isWide ? 1.3 : undefined }]}> 
          <View style={[styles.card, { backgroundColor: palette.card, borderColor: palette.border, flex: 1 }]}> 
            <View style={styles.previewHeader}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <ThemedText type="subtitle" style={styles.cardTitle}>
                  Preview
                </ThemedText>
                <ThemedText style={[styles.previewMeta, { color: palette.muted }]} numberOfLines={1}>
                  {selected?.name ?? 'No file selected'}
                </ThemedText>
              </View>
              <ActionButton label="Choose Video" tone="primary" onPress={() => toast('Choose Video (UI demo).')} />
              <ActionButton label="Upload" tone="primary" onPress={() => toast('Upload (UI demo).')} />
            </View>

            <View style={[styles.previewBox, { borderColor: palette.border }]}> 
              <View style={styles.previewInner}>
                <ThemedText style={[styles.previewText, { color: palette.muted }]}>Video preview placeholder</ThemedText>
              </View>
            </View>

            <ScrollView style={{ marginTop: 12 }} contentContainerStyle={{ paddingBottom: 6 }}>
              <View style={styles.toolsRow}>
                <ToolPill label="Show Details" onPress={() => toast('Show Details (UI demo).')} />
                <ToolPill label="Hide Details" onPress={() => toast('Hide Details (UI demo).')} />
              </View>

              <View style={styles.toolsRow}>
                <ToolPill label="Trim" onPress={() => toast('Trim (UI demo).')} />
                <ToolPill label="Mute" onPress={() => toast('Mute (UI demo).')} />
                <ToolPill label="Screenshot" onPress={() => toast('Screenshot (UI demo).')} />
                <ToolPill label="Convert" onPress={() => toast('Convert (UI demo).')} />
                <ToolPill label="Resize" onPress={() => toast('Resize (UI demo).')} />
                <ToolPill label="Rotate" onPress={() => toast('Rotate (UI demo).')} />
              </View>

              <View style={[styles.detailsGrid, { borderColor: palette.border }]}> 
                <View style={styles.detailItem}>
                  <ThemedText style={styles.detailLabel}>Trim Start</ThemedText>
                  <TextInput
                    value={trimStart}
                    onChangeText={setTrimStart}
                    keyboardType="numeric"
                    style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                    placeholder="Seconds"
                    placeholderTextColor={palette.muted}
                  />
                </View>
                <View style={styles.detailItem}>
                  <ThemedText style={styles.detailLabel}>Trim End</ThemedText>
                  <TextInput
                    value={trimEnd}
                    onChangeText={setTrimEnd}
                    keyboardType="numeric"
                    style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                    placeholder="Seconds"
                    placeholderTextColor={palette.muted}
                  />
                </View>
                <View style={styles.detailItem}>
                  <ThemedText style={styles.detailLabel}>Resize</ThemedText>
                  <TextInput
                    value={resize}
                    onChangeText={setResize}
                    style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                    placeholder="1920 x 1080"
                    placeholderTextColor={palette.muted}
                  />
                </View>
                <View style={styles.detailItem}>
                  <ThemedText style={styles.detailLabel}>Rotate</ThemedText>
                  <TextInput
                    value={rotate}
                    onChangeText={setRotate}
                    style={[styles.input, { borderColor: palette.border, color: palette.ink }]}
                    placeholder="0°"
                    placeholderTextColor={palette.muted}
                  />
                </View>
              </View>

              <View style={styles.footerActions}>
                <ActionButton label="Apply" tone="primary" onPress={() => toast('Apply changes (UI demo).')} />
                <ActionButton label="Reset" tone="neutral" onPress={() => toast('Reset (UI demo).')} />
              </View>
            </ScrollView>
          </View>
        </View>
        </View>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: 90, // Add padding for top tab bar
  },
  container: {
    width: '100%',
    maxWidth: 1400,
    alignSelf: 'center',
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
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  cardTitle: {
    fontSize: 16,
  },
  fileRow: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  fileRowSelected: {
    backgroundColor: '#22C55E33',
  },
  fileNameCol: {
    flex: 1,
    minWidth: 0,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '800',
  },
  fileNameSelected: {
    color: '#15803D',
  },
  fileMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  fileActions: {
    flexDirection: 'row',
    gap: 8,
  },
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
  previewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flexWrap: 'wrap',
  },
  previewMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  previewBox: {
    marginTop: 12,
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#000000',
    minHeight: 240,
  },
  previewInner: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  previewText: {
    fontSize: 14,
    fontWeight: '700',
  },
  toolsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 10,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#00000022',
    backgroundColor: '#0000000D',
  },
  pillText: {
    fontSize: 12,
    fontWeight: '900',
  },
  detailsGrid: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 12,
    gap: 10,
  },
  detailItem: {
    gap: 6,
  },
  detailLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
  },
  footerActions: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'flex-end',
  },
});
