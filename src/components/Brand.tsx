import { View, ActivityIndicator } from 'react-native';
import Svg, { Path, Circle, Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Label } from './UI';
import { useTheme } from '../hooks/useTheme';

export function Mark({ size = 220 }: { size?: number }) {
  const t = useTheme();
  return (
    <Svg width={size * 1.35} height={size} viewBox="0 0 270 200">
      <Defs>
        <LinearGradient id="logo" x1="0%" y1="0%" x2="95%" y2="100%">
          <Stop offset="0%" stopColor="#9293FF" />
          <Stop offset="52%" stopColor="#6663F4" />
          <Stop offset="100%" stopColor="#493CD7" />
        </LinearGradient>
      </Defs>
      {Array.from({ length: 63 }, (_, i) => (
        <Circle
          key={i}
          cx={15 + (i % 9) * 30}
          cy={10 + Math.floor(i / 9) * 30}
          r={2.2}
          fill={t.primary}
          opacity={0.22}
        />
      ))}
      <Path
        d="M30 64 Q43 64 43 50 Q43 64 56 64 Q43 64 43 78 Q43 64 30 64 M219 138 Q231 138 231 126 Q231 138 243 138 Q231 138 231 150 Q231 138 219 138"
        fill="#FFBB3C"
      />
      <Path
        d="M218 38 Q226 38 226 29 Q226 38 235 38 Q226 38 226 47 Q226 38 218 38 M37 153 Q46 153 46 144 Q46 153 55 153 Q46 153 46 162 Q46 153 37 153"
        fill={t.primary}
      />
      <Rect x={65} y={34} width={140} height={140} rx={39} fill="#4236BA" />
      <Rect x={65} y={26} width={140} height={140} rx={39} fill="url(#logo)" />
      <Path
        d="M94 109 V64 Q94 56 102 56 H148 M135 43 L149 56 L135 69 M176 82 V128 Q176 136 168 136 H122 M135 123 L121 136 L135 149"
        stroke="white"
        strokeWidth={9.5}
        strokeLinejoin="round"
        strokeLinecap="round"
        fill="none"
      />
      <Path
        d="M94 136 V135 Q94 115 113 115 H116 Q135 115 135 96 Q135 77 154 77 H157 Q176 77 176 56"
        stroke="#FFD363"
        strokeLinecap="round"
        strokeWidth={9.5}
        fill="none"
      />
    </Svg>
  );
}
export function Brand({ size }: { size: number }) {
  const t = useTheme();
  return (
    <Animated.View entering={FadeInDown.duration(450)} style={{ alignItems: 'center' }}>
      <Mark size={size} />
      <Label
        weight="900"
        size={Math.min(53, size * 0.24)}
        style={{ letterSpacing: -2.3, lineHeight: Math.min(62, size * 0.31) }}
      >
        Arrow
        <Label
          size={Math.min(53, size * 0.24)}
          style={{ letterSpacing: -2.3 }}
          weight="900"
          color={t.primary}
        >
          {' '}
          Escape
        </Label>
      </Label>
      <Label size={12} color={t.muted} weight="800" style={{ letterSpacing: 4, marginTop: 7 }}>
        MAZE PUZZLE
      </Label>
    </Animated.View>
  );
}
export function Splash() {
  const t = useTheme();
  return (
    <View
      style={{
        alignItems: 'center',
        justifyContent: 'center',
        flex: 1,
        backgroundColor: t.bg,
        gap: 42,
      }}
    >
      <Brand size={180} />
      <ActivityIndicator color={t.primary} />
    </View>
  );
}
