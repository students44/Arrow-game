import { useState } from 'react';
import { View, VirtualizedList, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useGame } from '../src/store/game';
import { unlocked } from '../src/store/profile';
import { difficulty } from '../src/engine/generate';
import { useTheme } from '../src/hooks/useTheme';
import { Page, Header, Label, Tap, Stars, row, Icon } from '../src/components/UI';

const pageRows = 24;

export default function Levels() {
  const p = useGame((s) => s.profile),
    start = useGame((s) => s.start);
  const max = unlocked(p);
  const t = useTheme();
  const { width } = useWindowDimensions();
  const tiny = width < 360;
  const columns = max >= 10000 ? 3 : tiny ? 4 : 5;
  const currentRow = Math.floor((max - 1) / columns);
  // Derive row numbers on demand so scrolling ahead never allocates a whole campaign.
  const [rowsAhead, setRowsAhead] = useState(pageRows);
  // React Native Web treats a return to offset zero as an unfinished initial scroll.
  const [positioned, setPositioned] = useState(false);
  const initialRow = Math.max(0, currentRow - 1);
  return (
    <Page scroll={false}>
      <Header title="Endless levels" />
      <VirtualizedList
        key={columns}
        data={currentRow + rowsAhead}
        getItemCount={(count: number) => count}
        getItem={(_, index) => index * columns + 1}
        onEndReachedThreshold={1}
        onEndReached={() => setRowsAhead((count) => count + pageRows)}
        windowSize={5}
        keyExtractor={String}
        showsVerticalScrollIndicator={false}
        initialScrollIndex={positioned ? undefined : initialRow}
        onScroll={
          process.env.EXPO_OS === 'web' && initialRow > 0 && !positioned
            ? (event) => {
                if (event.nativeEvent.contentOffset.y > 0) setPositioned(true);
              }
            : undefined
        }
        getItemLayout={(_, index) => ({ index, length: 88, offset: 88 * index })}
        renderItem={({ item }) => (
          <View style={[row, { height: 88, gap: tiny ? 4 : 9 }]}>
            {Array.from({ length: columns }, (_, i) => {
              const n = item + i,
                mode = difficulty(n),
                locked = n > max,
                current = n === max && !p.stars[n];
              return (
                <Tap
                  key={n}
                  disabled={locked}
                  label={
                    'Level ' +
                    n +
                    ', ' +
                    mode +
                    (locked ? ', locked' : current ? ', current' : ', ' + p.stars[n] + ' stars')
                  }
                  onPress={() => {
                    start(n);
                    router.replace('/game');
                  }}
                  style={{
                    flex: 1,
                    height: 76,
                    gap: 3,
                    backgroundColor: current ? t.primary : t.surface,
                    borderRadius: 16,
                    borderWidth: 1,
                    borderColor: current ? t.primary : t.line,
                  }}
                >
                  <Label size={tiny ? 16 : 19} color={current ? 'white' : locked ? t.muted : t.ink}>
                    {n}
                  </Label>
                  <Label size={12} color={current ? 'white' : mode === 'Hard' ? t.accent : t.muted}>
                    {mode}
                  </Label>
                  {locked ? (
                    <Icon name="lock-closed" size={14} color={t.muted} />
                  ) : current ? (
                    <Icon name="play" size={14} color="white" />
                  ) : (
                    <Stars count={p.stars[n]} size={tiny ? 10 : 12} />
                  )}
                </Tap>
              );
            })}
          </View>
        )}
      />
    </Page>
  );
}
