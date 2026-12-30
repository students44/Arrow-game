import { View, FlatList, useWindowDimensions } from 'react-native';
import { router } from 'expo-router';
import { useGame } from '../src/store/game';
import { unlocked } from '../src/store/profile';
import { tiers, tier } from '../src/constants/theme';
import { useTheme } from '../src/hooks/useTheme';
import { Page, Header, Label, Tap, Stars, row, Icon } from '../src/components/UI';

const rows = Array.from({ length: 20 }, (_, i) => i * 5 + 1);
export default function Levels() {
  const p = useGame((s) => s.profile),
    start = useGame((s) => s.start);
  const max = unlocked(p);
  const t = useTheme();
  const { width } = useWindowDimensions();
  const tiny = width < 360;
  return (
    <Page scroll={false}>
      <Header title="Levels" />
      <FlatList
        data={rows}
        keyExtractor={String}
        showsVerticalScrollIndicator={false}
        initialScrollIndex={Math.max(0, Math.floor((max - 1) / 5) - 1)}
        getItemLayout={(_, index) => ({
          index,
          length: 88 + ([0, 4, 9, 15].includes(index) ? 46 : 0),
          offset: 88 * index + [0, 4, 9, 15].filter((i) => i < index).length * 46,
        })}
        renderItem={({ item }) => (
          <View>
            {[1, 21, 46, 76].includes(item) && (
              <View style={[row, { height: 46, justifyContent: 'space-between' }]}>
                <Label size={19}>{tiers[tier(item)]}</Label>
                <Label size={13} color={t.muted}>
                  {item} – {[20, 45, 75, 100][tier(item)]}
                </Label>
              </View>
            )}
            <View style={[row, { height: 88, gap: tiny ? 4 : 9 }]}>
              {Array.from({ length: 5 }, (_, i) => {
                const n = item + i,
                  locked = n > max,
                  current = n === max && !p.stars[n];
                return (
                  <Tap
                    key={n}
                    disabled={locked}
                    label={
                      'Level ' +
                      n +
                      (locked ? ', locked' : current ? ', current' : ', ' + p.stars[n] + ' stars')
                    }
                    onPress={() => {
                      start(n);
                      router.replace('/game');
                    }}
                    style={{
                      flex: 1,
                      height: 76,
                      gap: 6,
                      backgroundColor: current ? t.primary : t.surface,
                      borderRadius: 16,
                      borderWidth: 1,
                      borderColor: current ? t.primary : t.line,
                    }}
                  >
                    {locked ? (
                      <Icon name="lock-closed" size={17} color={t.muted} />
                    ) : (
                      <Label size={tiny ? 16 : 19} color={current ? 'white' : t.ink}>
                        {n}
                      </Label>
                    )}
                    {locked ? (
                      <Label size={12} color={t.muted}>
                        {n}
                      </Label>
                    ) : current ? (
                      <Icon name="play" size={14} color="white" />
                    ) : (
                      <Stars count={p.stars[n]} size={tiny ? 10 : 12} />
                    )}
                  </Tap>
                );
              })}
            </View>
          </View>
        )}
      />
    </Page>
  );
}
