import { View } from 'react-native';
import { Page, Header, Label, row, Icon } from '../src/components/UI';
import { useTheme } from '../src/hooks/useTheme';
export default function Help() {
  const t = useTheme();
  return (
    <Page>
      <Header title="How to play" />
      {[
        [
          'Follow the tip',
          'Tap anywhere on a line. Its head travels straight ahead, pulling the tail around every corner.',
        ],
        [
          'Rotate the board',
          'Drag across the board to turn it. Lift your finger to snap it into place. Turning is free and keeps every path intact.',
        ],
        [
          'Clear a route',
          'An arrow needs an open lane to the edge. Remove the arrows in front of it first.',
        ],
        [
          'Protect your hearts',
          'Each blocked tap costs one of your three hearts. Finish with all three for three stars.',
        ],
        [
          'Spend coins',
          'A hint highlights one clear arrow for 20 coins. Undo restores your last escape for 10 coins. Mistakes stay on your score.',
        ],
        [
          'Collect rewards',
          'Earn 50 coins the first time you beat each level. Finish the daily challenge for 100 coins and grow your streak.',
        ],
      ].map(([title, body], i) => (
        <View key={title} style={[row, { alignItems: 'flex-start', marginBottom: 22, gap: 14 }]}>
          <View
            style={{
              borderRadius: 16,
              width: 32,
              height: 32,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: t.tint,
            }}
          >
            <Label color={t.accent}>{i + 1}</Label>
          </View>
          <View style={{ flex: 1, gap: 5 }}>
            <Label size={18}>{title}</Label>
            <Label weight="500" size={15} style={{ lineHeight: 23 }} color={t.muted}>
              {body}
            </Label>
          </View>
        </View>
      ))}
      <View style={row}>
        <Icon name="cloud-offline-outline" color={t.muted} />
        <Label size={13} color={t.muted}>
          Play offline. Progress stays on this device.
        </Label>
      </View>
    </Page>
  );
}
