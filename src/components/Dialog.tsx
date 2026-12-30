import { Modal, ScrollView, View } from 'react-native';
import { ReactNode, useEffect } from 'react';
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '../hooks/useTheme';
import { Label } from './UI';
function Piece({ i }: { i: number }) {
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = withTiming(1, { duration: 1150 + (i % 7) * 110 });
  }, [p, i]);
  const style = useAnimatedStyle(() => ({
    opacity: 1 - p.value ** 4,
    transform: [
      { translateY: 590 * p.value },
      { translateX: 30 * Math.sin(p.value * 5 + i) },
      { rotate: p.value * 600 + i * 17 + 'deg' },
    ],
  }));
  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          top: -25,
          left: `${(i * 37) % 100}%`,
          backgroundColor: ['#FABF37', '#7776FF', '#FF627A', '#3DCC9A'][i % 4],
          width: 7,
          height: 13,
          borderRadius: 3,
        },
        style,
      ]}
    />
  );
}
export function Dialog({
  title,
  children,
  close,
  celebrate,
}: {
  title: string;
  children: ReactNode;
  close: () => void;
  celebrate?: boolean;
}) {
  const t = useTheme();
  return (
    <Modal transparent animationType="fade" onRequestClose={close} statusBarTranslucent>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(7,12,33,0.6)',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 20,
        }}
      >
        <Animated.View
          entering={FadeInDown}
          style={{
            maxHeight: '88%',
            width: '100%',
            maxWidth: 390,
            backgroundColor: t.surface,
            borderRadius: 30,
            overflow: 'hidden',
          }}
        >
          <ScrollView contentContainerStyle={{ padding: 24, gap: 16 }}>
            <Label size={26} style={{ textAlign: 'center' }}>
              {title}
            </Label>
            {children}
          </ScrollView>
        </Animated.View>
        {celebrate && (
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, width: '100%' }}>
            {Array.from({ length: 36 }, (_, i) => (
              <Piece key={i} i={i} />
            ))}
          </View>
        )}
      </View>
    </Modal>
  );
}
