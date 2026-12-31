import { memo, useEffect, useMemo } from 'react';
import { View } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import Svg, { Path } from 'react-native-svg';
import Animated, {
  useSharedValue,
  useAnimatedProps,
  useAnimatedStyle,
  withSpring,
  ReduceMotion,
  withTiming,
  withRepeat,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { bodyAt, getArrowExitPath } from '../engine/core';
import { hitTest, arrowPath, boardPoint, boardTransform, snapTurn } from '../engine/geometry';
import type { Arrow, Level } from '../types/game';
import { useTheme } from '../hooks/useTheme';
import { useGame, type Motion } from '../store/game';
import { dark } from '../constants/theme';
const AnimatedPath = Animated.createAnimatedComponent(Path);
const finish = (token: number) => useGame.getState().finish(token);

function Moving({
  a,
  size,
  motion,
  width,
}: {
  a: Arrow;
  size: number;
  motion: Motion | null;
  width: number;
}) {
  const t = useTheme();
  const track = useMemo(() => a.cells.concat(getArrowExitPath(a, size)), [a, size]);
  const progress = useSharedValue(0);
  const blocked = motion?.blocked;
  const distance = track.length - a.cells.length;
  useEffect(() => {
    progress.value = 0;
    if (motion) {
      const token = motion.token;
      progress.value = withTiming(
        1,
        {
          duration: blocked ? 340 : Math.min(720, 240 + distance * 18),
          easing: Easing.inOut(Easing.quad),
        },
        (done) => {
          if (done) scheduleOnRN(finish, token);
        },
      );
    } else progress.value = withRepeat(withTiming(1, { duration: 650 }), -1, true);
    return () => cancelAnimation(progress);
  }, [motion, progress, blocked, distance]);
  const props = useAnimatedProps(() => {
    const p = progress.value;
    const points = motion && !blocked ? bodyAt(track, a.cells.length, p * distance) : a.path;
    return {
      d: arrowPath(points, a.direction, blocked ? 0.16 * Math.sin(6 * Math.PI * p) : 0),
      opacity: motion ? 1 : 1 - 0.62 * p,
    };
  });
  return (
    <AnimatedPath
      animatedProps={props}
      fill="none"
      stroke={blocked ? t.error : motion ? t.ink : t.primary}
      strokeWidth={motion ? width : width * 1.55}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}
const StaticArrow = memo(function StaticArrow({
  a,
  width,
  ink,
}: {
  a: Arrow;
  width: number;
  ink: string;
}) {
  return (
    <Path
      d={arrowPath(a.path, a.direction)}
      fill="none"
      stroke={ink}
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
});
export const Board = memo(function Board({
  level,
  side,
  hint,
  motion,
}: {
  level: Level;
  side: number;
  hint: string | null;
  motion: Motion | null;
}) {
  const t = useTheme();
  const tap = useGame((s) => s.tap);
  const unit = side / (level.size + 1);
  const width = Math.max(0.113, Math.min(0.21, 3.8 / unit));
  // A single dotted path keeps the grid cheap even on the largest boards.
  const grid = useMemo(() => {
    const size = level.size;
    return Array.from(
      { length: size * size },
      (_, i) => `M${i % size} ${Math.floor(i / size)}h0.001`,
    ).join(' ');
  }, [level.size]);
  const turns = useSharedValue(0);
  const start = useSharedValue(0);
  const axis = useSharedValue<'x' | 'y' | null>(null);
  const distance = side * 0.38;
  const pan = usePanGesture({
    minDistance: 9,
    maxPointers: 1,
    onActivate: () => {
      'worklet';
      cancelAnimation(turns);
      start.set(turns.get());
      axis.set(null);
    },
    onUpdate: ({ translationX, translationY }) => {
      'worklet';
      if (!axis.get() && (translationX || translationY)) {
        axis.set(Math.abs(translationX) >= Math.abs(translationY) ? 'x' : 'y');
      }
      const offset = axis.get() === 'x' ? translationX : translationY;
      turns.set(start.get() + offset / distance);
    },
    onDeactivate: ({ velocityX, velocityY, canceled }) => {
      'worklet';
      const velocity = canceled ? 0 : (axis.get() === 'x' ? velocityX : velocityY) / distance;
      const target = canceled ? Math.round(start.get()) : snapTurn(turns.get(), velocity);
      turns.set(
        withSpring(target, {
          duration: 400,
          dampingRatio: 0.8,
          velocity,
          overshootClamping: true,
          reduceMotion: ReduceMotion.System,
        }),
      );
    },
  });
  const select = (x: number, y: number) => {
    const id = hitTest(level, x / unit - 1, y / unit - 1);
    if (id) tap(id);
  };
  const press = useTapGesture({
    enabled: !motion,
    maxDistance: 8,
    onActivate: ({ x, y }) => {
      'worklet';
      const [u, v] = boardPoint(x, y, side, turns.get());
      scheduleOnRN(select, u, v);
    },
  });
  const gesture = useCompetingGestures(pan, press);
  const rotation = useAnimatedStyle(() => {
    const { angle, scale } = boardTransform(turns.get());
    return { transform: [{ rotate: `${angle}rad` }, { scale }] };
  });
  return (
    <GestureDetector gesture={gesture}>
      <View
        accessible
        accessibilityLabel="Puzzle board"
        accessibilityHint="Tap an arrow to send it forward. Drag to rotate the board."
        style={{ width: side, height: side }}
      >
        <Animated.View pointerEvents="none" style={rotation}>
          <Svg
            pointerEvents="none"
            width={side}
            height={side}
            viewBox={'-1 -1 ' + (level.size + 1) + ' ' + (level.size + 1)}
          >
            <Path
              d={grid}
              stroke={t.primary}
              strokeOpacity={0.24}
              strokeWidth={width * 0.75}
              strokeLinecap="round"
            />
            {level.arrows.map((a) =>
              !a.active ? null : motion?.id === a.id || hint === a.id ? (
                <Moving
                  key={a.id}
                  a={a}
                  size={level.size}
                  motion={motion?.id === a.id ? motion : null}
                  width={width}
                />
              ) : (
                <StaticArrow key={a.id} a={a} width={width} ink={t === dark ? t.ink : a.color} />
              ),
            )}
          </Svg>
        </Animated.View>
      </View>
    </GestureDetector>
  );
});
