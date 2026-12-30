import { View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { router } from 'expo-router';
import { Balance, Circle, Button, Icon, Label, Page, Tap, row, shadow } from '../src/components/UI';
import { Brand } from '../src/components/Brand';
import { useTheme } from '../src/hooks/useTheme';
import { useGame, ended } from '../src/store/game';
import { unlocked } from '../src/store/profile';
import { dateKey, streak } from '../src/utils/date';
import { useToday } from '../src/hooks/useToday';

export default function Home() {
  const t = useTheme();
  const { height, width } = useWindowDimensions();
  const p = useGame((s) => s.profile);
  const start = useGame((s) => s.start);
  const today = useToday();
  const done = p.days.includes(today);
  const run = p.campaign && !ended(p.campaign) ? p.campaign : null;
  const number = run?.number ?? unlocked(p);
  function play(daily = false) {
    start(daily ? 1 : number, daily ? dateKey() : null);
    router.push('/game');
  }
  const count = Object.keys(p.stars).length;
  return (
    <Page>
      <View style={[row, { justifyContent: 'space-between' }]}>
        <Balance amount={p.coins} />
        <Circle label="Settings" icon="settings-outline" onPress={() => router.push('/settings')} />
      </View>
      <View
        style={{ flexGrow: 1, justifyContent: 'center', alignItems: 'center', paddingVertical: 18 }}
      >
        <Brand size={Math.min(228, width * 0.6, Math.max(136, height * 0.27))} />
      </View>
      <Animated.View
        entering={FadeInDown.delay(110).duration(440)}
        style={{
          width: '100%',
          maxWidth: 395,
          alignSelf: 'center',
          gap: 15,
          paddingHorizontal: 4,
          paddingBottom: 18,
        }}
      >
        <View style={[row, { justifyContent: 'space-between' }]}>
          <Label size={14} color={t.muted}>
            Campaign
          </Label>
          <Label size={14} color={t.accent}>
            {count} / 100 complete
          </Label>
        </View>
        <View style={{ height: 7, backgroundColor: t.line, borderRadius: 10, marginTop: -7 }}>
          <View
            style={{ width: `${count}%`, height: 7, borderRadius: 10, backgroundColor: t.primary }}
          />
        </View>
        <Button
          icon="play"
          label={(run ? 'Continue' : 'Play') + '  ·  Level ' + number}
          onPress={() => play()}
        />
        <Tap
          label="Daily challenge"
          onPress={() => play(true)}
          style={[
            shadow,
            row,
            {
              padding: 16,
              backgroundColor: t.surface,
              borderRadius: 22,
              gap: 14,
              justifyContent: 'flex-start',
            },
          ]}
        >
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 16,
              backgroundColor: t.warm,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Icon name={done ? 'checkmark-circle' : 'calendar'} color={t.coin} size={25} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Label size={17}>Daily challenge</Label>
            <Label color={t.muted} size={13} weight="500">
              {done ? 'Completed' : '+100 coins'} · {streak(p.days)} day streak
            </Label>
          </View>
          <Icon name="chevron-forward" size={19} color={t.muted} />
        </Tap>
        <Tap
          label="Level selection"
          onPress={() => router.push('/levels')}
          style={[row, { backgroundColor: t.tint, borderRadius: 18, minHeight: 56 }]}
        >
          <Icon name="grid" color={t.accent} size={19} />
          <Label color={t.accent}>All levels</Label>
        </Tap>
        <Tap label="How to play" style={row} onPress={() => router.push('/help')}>
          <Icon name="help-circle-outline" size={19} color={t.muted} />
          <Label color={t.muted} size={14}>
            How to play
          </Label>
        </Tap>
      </Animated.View>
    </Page>
  );
}
