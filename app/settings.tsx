import { View, Switch } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';
import { useGame } from '../src/store/game';
import { useTheme } from '../src/hooks/useTheme';
import { Page, Header, Button, Tap, row, Icon, Label } from '../src/components/UI';
import { Dialog } from '../src/components/Dialog';
export default function Settings() {
  const t = useTheme(),
    settings = useGame((s) => s.profile.settings),
    set = useGame((s) => s.setting),
    reset = useGame((s) => s.reset);
  const [dialog, show] = useState<'about' | 'reset' | null>(null);
  const close = () => show(null);
  return (
    <Page>
      <Header title="Settings" />
      <View style={{ gap: 20 }}>
        <Label color={t.muted} size={14}>
          SOUND & FEEL
        </Label>
        <View style={{ backgroundColor: t.surface, borderRadius: 22, paddingHorizontal: 16 }}>
          {(
            [
              ['sound', 'Sound effects', 'volume-medium-outline'],
              ['music', 'Background music', 'musical-notes-outline'],
              ['vibration', 'Vibration', 'phone-portrait-outline'],
            ] as const
          ).map(([k, label, icon]) => (
            <View key={k} style={[row, { minHeight: 62, gap: 12 }]}>
              <Icon name={icon} color={t.accent} />
              <Label style={{ flex: 1 }}>{label}</Label>
              <Switch
                accessibilityLabel={label}
                value={settings[k]}
                onValueChange={(v) => set({ [k]: v })}
                trackColor={{ true: t.primary, false: t.line }}
              />
            </View>
          ))}
        </View>
        <Label color={t.muted} size={14}>
          APPEARANCE
        </Label>
        <View style={[row, { borderRadius: 20, padding: 5, backgroundColor: t.surface, gap: 2 }]}>
          {(['system', 'light', 'dark'] as const).map((theme, i) => (
            <Tap
              key={theme}
              label={'Theme ' + theme}
              onPress={() => set({ theme })}
              style={{
                flex: 1,
                borderRadius: 16,
                backgroundColor: settings.theme === theme ? t.tint : undefined,
                gap: 5,
                paddingVertical: 12,
              }}
            >
              <Icon
                name={(['contrast', 'sunny-outline', 'moon-outline'] as const)[i]}
                color={settings.theme === theme ? t.accent : t.muted}
              />
              <Label size={14} color={settings.theme === theme ? t.accent : t.muted}>
                {['System', 'Light', 'Dark'][i]}
              </Label>
            </Tap>
          ))}
        </View>
        <View style={{ paddingHorizontal: 16, borderRadius: 22, backgroundColor: t.surface }}>
          {['How to play', 'About the game', 'Reset progress'].map((label, i) => (
            <Tap
              label={label}
              key={label}
              style={[row, { justifyContent: 'space-between', minHeight: 58 }]}
              onPress={() => (i === 0 ? router.push('/help') : show(i === 1 ? 'about' : 'reset'))}
            >
              <Label color={i === 2 ? t.error : t.ink}>{label}</Label>
              <Icon name="chevron-forward" size={18} color={t.muted} />
            </Tap>
          ))}
        </View>
      </View>
      {dialog && (
        <Dialog close={close} title={dialog === 'about' ? 'Arrow Escape' : 'Reset progress?'}>
          <Label style={{ lineHeight: 24 }} weight="500" color={t.muted}>
            {dialog === 'about'
              ? 'Maze Puzzle  ·  Version 1.0.0\nEndless levels and a new challenge every day. Your progress is saved locally on this device.'
              : 'This erases saved puzzles, coins, stars and your daily streak. Your settings will stay the same. This cannot be undone.'}
          </Label>
          {dialog === 'reset' && (
            <Button
              label="Erase progress"
              onPress={() => {
                reset();
                close();
              }}
            />
          )}
          <Button secondary label={dialog === 'about' ? 'Close' : 'Cancel'} onPress={close} />
        </Dialog>
      )}
    </Page>
  );
}
