import { ComponentProps, ReactNode } from 'react';
import {
  Pressable,
  Text,
  View,
  StyleSheet,
  ScrollView,
  ViewStyle,
  StyleProp,
  TextStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useTheme } from '../hooks/useTheme';

type IconName = ComponentProps<typeof Ionicons>['name'];
export const shadow = {
  shadowColor: '#242549',
  shadowOffset: { width: 0, height: 5 },
  shadowOpacity: 0.065,
  shadowRadius: 12,
  elevation: 2,
};
export const row: ViewStyle = { flexDirection: 'row', alignItems: 'center', gap: 8 };
export function Page({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const t = useTheme();
  const content = (
    <View
      style={{
        width: '100%',
        maxWidth: 580,
        alignSelf: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        flexGrow: 1,
        ...(!scroll ? { flex: 1 } : {}),
      }}
    >
      {children}
    </View>
  );
  return (
    <LinearGradient colors={[t.soft, t.bg, t.bg]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        {scroll ? (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
            {content}
          </ScrollView>
        ) : (
          content
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}
export function Label({
  children,
  size = 16,
  color,
  weight = '700',
  style,
}: {
  children: ReactNode;
  size?: number;
  color?: string;
  weight?: TextStyle['fontWeight'];
  style?: StyleProp<TextStyle>;
}) {
  const t = useTheme();
  return (
    <Text
      maxFontSizeMultiplier={1.25}
      style={[
        {
          fontWeight: weight,
          color: color ?? t.ink,
          fontSize: size,
          letterSpacing: size > 26 ? -1.2 : -0.25,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}
export function Icon({
  name,
  size = 22,
  color,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  const t = useTheme();
  return <Ionicons name={name} size={size} color={color ?? t.ink} />;
}
type TapProps = {
  onPress: () => void;
  label: string;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};
export function Tap({
  onPress,
  label,
  disabled,
  style,
  children,
}: TapProps & { children: ReactNode }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      style={({ pressed }) => [
        styles.tap,
        style,
        {
          opacity: disabled ? 0.52 : pressed ? 0.76 : 1,
          transform: [{ scale: pressed ? 0.97 : 1 }],
        },
      ]}
    >
      {children}
    </Pressable>
  );
}
export function Circle({ icon, ...props }: TapProps & { icon: IconName }) {
  const t = useTheme();
  return (
    <Tap
      {...props}
      style={[
        shadow,
        { backgroundColor: t.surface, borderRadius: 24, width: 46, height: 46 },
        props.style,
      ]}
    >
      <Icon name={icon} />
    </Tap>
  );
}
export function Button({
  icon,
  secondary = false,
  ...props
}: TapProps & { icon?: IconName; secondary?: boolean }) {
  const t = useTheme();
  const color = secondary ? t.accent : '#FFF';
  return (
    <Tap
      {...props}
      style={[
        shadow,
        {
          borderRadius: 20,
          backgroundColor: secondary ? t.tint : t.deep,
          paddingBottom: secondary ? 0 : 4,
        },
        props.style,
      ]}
    >
      <LinearGradient
        colors={secondary ? [t.tint, t.tint] : ['#7775FF', '#5651E5']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          row,
          {
            justifyContent: 'center',
            borderRadius: 20,
            width: '100%',
            minHeight: 56,
            paddingHorizontal: 10,
          },
        ]}
      >
        {icon && <Icon name={icon} color={color} size={20} />}
        <Label size={18} color={color}>
          {props.label}
        </Label>
      </LinearGradient>
    </Tap>
  );
}
export function Coin({ amount }: { amount: number }) {
  const t = useTheme();
  return (
    <View style={row}>
      <View
        style={{
          backgroundColor: '#FFCB44',
          borderColor: t.coin,
          borderWidth: 2,
          borderRadius: 14,
          width: 22,
          height: 22,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Icon name="star" size={12} color="#B86506" />
      </View>
      <Label>{amount}</Label>
    </View>
  );
}
export function Balance({ amount }: { amount: number }) {
  const t = useTheme();
  return (
    <View
      style={[
        shadow,
        {
          paddingHorizontal: 14,
          height: 44,
          justifyContent: 'center',
          backgroundColor: t.surface,
          borderRadius: 25,
        },
      ]}
    >
      <Coin amount={amount} />
    </View>
  );
}
export function home() {
  if (router.canDismiss()) router.dismissAll();
  else router.replace('/');
}
export function Header({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <View style={[row, { justifyContent: 'space-between', marginBottom: 22 }]}>
      <Circle
        label="Back"
        icon="chevron-back"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
      <Label size={23}>{title}</Label>
      {right ?? <View style={{ width: 46 }} />}
    </View>
  );
}
export function Stars({ count, size = 16 }: { count: number; size?: number }) {
  const t = useTheme();
  return (
    <View style={[row, { gap: 2, justifyContent: 'center' }]}>
      {[1, 2, 3].map((i) => (
        <Icon key={i} name="star" size={size} color={count >= i ? '#FFB62F' : t.line} />
      ))}
    </View>
  );
}
const styles = StyleSheet.create({
  tap: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
});
