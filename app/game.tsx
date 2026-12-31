import { useCallback, useState } from 'react';
import { AppState, BackHandler, View, useWindowDimensions } from 'react-native';
import { Redirect, Stack, useFocusEffect } from 'expo-router';
import {
  Page,
  Balance,
  Circle,
  Label,
  Tap,
  row,
  shadow,
  Icon,
  Coin,
  Stars,
  Button,
  home,
} from '../src/components/UI';
import { Dialog } from '../src/components/Dialog';
import { useTheme } from '../src/hooks/useTheme';
import { Board } from '../src/components/Board';
import { useGame, current, ended } from '../src/store/game';
import { checkWinCondition } from '../src/engine/core';
import { tutorials } from '../src/data/tutorials';
import { difficulty } from '../src/engine/generate';
import { save } from '../src/services/storage';
import { clock } from '../src/utils/date';

function boardTip(n: number, date: string | null, hint: string | null, blocked: boolean) {
  if (blocked) return ['alert-circle-outline', 'Blocked! Try clearing its path first.'] as const;
  if (hint) return ['bulb-outline', 'Follow the glowing arrow.'] as const;
  if (date) return ['calendar-outline', date] as const;
  const tip = tutorials[n - 1]?.tip;
  if (tip && n > 1) return ['information-circle-outline', tip] as const;
  return ['sync-outline', tip ?? 'Tap an arrow or drag to rotate.'] as const;
}

export default function Game() {
  const s = useGame(),
    r = current(s);
  const t = useTheme();
  const [side, resize] = useState(0);
  const { height, width } = useWindowDimensions();
  const small = height < 680 || width < 350;
  useFocusEffect(
    useCallback(() => {
      const timer = setInterval(() => {
        if (AppState.currentState === 'active') useGame.getState().tick();
      }, 1000);
      const back = BackHandler.addEventListener('hardwareBackPress', () => {
        const state = useGame.getState();
        if (!state.motion) home();
        return true;
      });
      const listener = AppState.addEventListener('change', (state) => {
        if (state !== 'active') {
          const store = useGame.getState();
          if (store.motion) store.finish(store.motion.token);
          store.pause(true);
        }
      });
      return () => {
        clearInterval(timer);
        back.remove();
        listener.remove();
        const store = useGame.getState();
        if (store.motion) store.finish(store.motion.token);
        void save(useGame.getState().profile);
      };
    }, []),
  );
  if (!r) return <Redirect href="/" />;
  const { number: n, date, level, history, mistakes, hint } = r;
  const complete = checkWinCondition(r);
  const busy = !!s.motion;
  const message = date ? 'Daily challenge' : difficulty(n);
  const pause = s.paused && !ended(r);
  const replay = () => s.restart();
  const [tipIcon, tipText] = boardTip(n, date, hint, !!s.motion?.blocked);
  return (
    <Page scroll={false}>
      <Stack.Screen options={{ gestureEnabled: false }} />
      <View style={[row, { justifyContent: 'space-between' }]}>
        <Circle icon="chevron-back" label="Back home" disabled={busy} onPress={home} />
        <View style={{ alignItems: 'center', flex: 1 }}>
          <Label color={t.accent} size={12}>
            {message}
          </Label>
          <Label size={small ? 18 : 22}>{date ? 'Puzzle' : 'Level ' + n}</Label>
        </View>
        <Circle icon="pause" label="Pause" disabled={busy} onPress={() => s.pause(true)} />
      </View>
      <View style={[row, { justifyContent: 'space-between', marginVertical: small ? 8 : 18 }]}>
        <View accessibilityLabel={3 - mistakes + ' lives left'} style={[row, { gap: 4 }]}>
          {[1, 2, 3].map((i) => (
            <Icon
              key={i}
              name={i <= 3 - mistakes ? 'heart' : 'heart-outline'}
              size={24}
              color={i <= 3 - mistakes ? t.error : t.muted}
            />
          ))}
        </View>
        <View style={[row, { gap: 5 }]}>
          <Icon name="time-outline" size={17} color={t.muted} />
          <Label size={14} color={t.muted} style={{ fontVariant: ['tabular-nums'] }}>
            {clock(r.elapsed)}
          </Label>
        </View>
        <Balance amount={s.profile.coins} />
      </View>
      <View style={[row, { marginBottom: small ? 8 : 16, gap: 14 }]}>
        <View style={{ flex: 1, height: 7, backgroundColor: t.line, borderRadius: 8 }}>
          <View
            style={{
              height: 7,
              borderRadius: 8,
              backgroundColor: t.primary,
              width: `${(100 * history.length) / level.arrows.length}%`,
            }}
          />
        </View>
        <Label size={14} color={t.muted}>
          {history.length} / {level.arrows.length}
        </Label>
      </View>
      <View
        style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        onLayout={({ nativeEvent: { layout } }) =>
          resize(Math.floor(Math.min(layout.width, layout.height)))
        }
      >
        {side > 0 && (
          <View
            style={[
              shadow,
              { width: side, height: side, borderRadius: 24, backgroundColor: t.surface },
            ]}
          >
            <View style={{ borderRadius: 24, overflow: 'hidden' }}>
              <Board key={date ?? n} level={level} side={side} motion={s.motion} hint={hint} />
            </View>
          </View>
        )}
      </View>
      <View style={[row, { minHeight: small ? 44 : 70, justifyContent: 'center' }]}>
        <Icon name={tipIcon} size={18} color={s.motion?.blocked ? t.error : t.accent} />
        <Label
          size={small ? 12 : 14}
          weight="600"
          color={s.motion?.blocked ? t.error : t.muted}
          style={{ textAlign: 'center', flexShrink: 1 }}
        >
          {tipText}
        </Label>
      </View>
      <View style={[row, { gap: 10, paddingBottom: small ? 0 : 14 }]}>
        {(['Hint', 'Undo', 'Restart'] as const).map((label, i) => {
          const cost = [20, 10, 0][i];
          return (
            <Tap
              key={label}
              label={label}
              disabled={
                busy ||
                s.profile.coins < cost ||
                (i === 0 && !!hint) ||
                (i === 1 && !history.length)
              }
              onPress={[s.hint, s.undo, replay][i]}
              style={[
                shadow,
                {
                  backgroundColor: t.surface,
                  borderRadius: 19,
                  flex: 1,
                  paddingVertical: small ? 8 : 14,
                  gap: 5,
                },
              ]}
            >
              <Icon
                name={(['bulb-outline', 'arrow-undo-outline', 'refresh'] as const)[i]}
                size={small ? 22 : 26}
                color={t.accent}
              />
              <Label size={14}>{label}</Label>
              <View style={[row, { gap: 4, height: 18 }]}>
                {cost > 0 && <Icon name="ellipse" size={12} color={t.coin} />}
                <Label size={12} color={t.muted}>
                  {cost || 'Free'}
                </Label>
              </View>
            </Tap>
          );
        })}
      </View>
      {!busy && (ended(r) || pause) && (
        <Dialog
          celebrate={complete}
          title={pause ? 'Paused' : complete ? 'Congratulations!' : 'Game over'}
          close={pause ? () => s.pause(false) : home}
        >
          {complete ? (
            <>
              <Stars count={3 - mistakes} size={42} />
              <Label style={{ textAlign: 'center' }}>
                {date ? 'Daily challenge complete' : 'Level ' + n + ' complete'}
              </Label>
              <View
                style={[
                  row,
                  {
                    backgroundColor: t.tint,
                    borderRadius: 18,
                    padding: 14,
                    justifyContent: 'space-around',
                  },
                ]}
              >
                <View style={{ gap: 5, alignItems: 'center' }}>
                  <Label size={12} color={t.muted}>
                    Earned
                  </Label>
                  <Coin amount={r.earned} />
                </View>
                <View style={{ gap: 5, alignItems: 'center' }}>
                  <Label size={12} color={t.muted}>
                    Moves
                  </Label>
                  <Label>{r.moves}</Label>
                </View>
                <View style={{ gap: 5, alignItems: 'center' }}>
                  <Label size={12} color={t.muted}>
                    Time
                  </Label>
                  <Label>{clock(r.elapsed)}</Label>
                </View>
              </View>
              {!date && (
                <Button label="Next level" icon="arrow-forward" onPress={() => s.start(n + 1)} />
              )}
            </>
          ) : pause ? (
            <Button label="Resume" icon="play" onPress={() => s.pause(false)} />
          ) : (
            <Label style={{ textAlign: 'center' }} color={t.muted}>
              Try again with three fresh hearts.
            </Label>
          )}
          <Button
            secondary={pause || complete}
            label={complete ? 'Replay' : 'Restart'}
            icon="refresh"
            onPress={replay}
          />
          <Tap label="Home" style={row} onPress={home}>
            <Icon name="home-outline" size={18} />
            <Label>Home</Label>
          </Tap>
        </Dialog>
      )}
    </Page>
  );
}
