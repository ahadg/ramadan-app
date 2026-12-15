// A 30-cell grid of the month: one cell per day or night, coloured by the screen.
import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius } from '@/theme/tokens';
import { Icon, T, type IconName } from './ui';

export type Cell = { tone?: 'gold' | 'emerald' | 'ember' | 'moon'; icon?: IconName; note?: string; label: string };
const TONE = {
  gold: { c: colors.goldBright, bg: colors.goldSoft, line: colors.goldStroke },
  emerald: { c: colors.emeraldBright, bg: colors.emeraldSoft, line: colors.emeraldStroke },
  ember: { c: colors.ember, bg: colors.emberSoft, line: colors.emberStroke },
  moon: { c: colors.moon, bg: colors.moonSoft, line: colors.moonStroke },
};

export function NightGrid({ cell, today, last, picked, onPick }: { cell: (n: number) => Cell; today?: number; /** later cells are dimmed and can't be picked */ last: number; picked?: number | null; onPick: (n: number) => void }) {
  return (
    <View style={styles.grid}>
      {Array.from({ length: 30 }, (_, i) => i + 1).map((n) => {
        const c = cell(n);
        const t = c.tone ? TONE[c.tone] : null;
        const off = n > last;
        return (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityLabel={c.label}
            accessibilityState={{ disabled: off, selected: picked === n }}
            disabled={off}
            onPress={() => onPick(n)}
            style={({ pressed }) => [styles.cell, t && { backgroundColor: t.bg, borderColor: t.line }, n === today && { borderColor: colors.goldBright }, picked === n && { borderColor: colors.text, borderWidth: 2 }, { opacity: off ? 0.35 : pressed ? 0.7 : 1 }]}
          >
            <T v="monoSm" color={t?.c ?? colors.text} style={{ fontSize: 14 }}>{n}</T>
            {c.icon ? <Icon name={c.icon} size={12} color={t?.c ?? colors.textMuted} /> : c.note ? <T v="monoSm" color={t?.c ?? colors.textMuted} style={{ fontSize: 10, lineHeight: 12 }}>{c.note}</T> : <View style={{ height: 12 }} />}
          </Pressable>
        );
      })}
    </View>
  );
}

/** − 3 + for a number. */
export function Stepper({ value, onChange, min = 0, max = 99, step = 1, label }: { value: number; onChange: (n: number) => void; min?: number; max?: number; step?: number; label: string }) {
  const button = (icon: IconName, n: number, say: string) => (
    <Pressable accessibilityRole="button" accessibilityLabel={`${say} ${label}`} disabled={n < min || n > max} onPress={() => onChange(n)} style={({ pressed }) => [styles.step, { opacity: n < min || n > max ? 0.35 : pressed ? 0.6 : 1 }]}>
      <Icon name={icon} size={20} color={colors.gold} />
    </Pressable>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      {button('minus', value - step, 'Less')}
      <T v="monoLg" style={{ minWidth: 40, textAlign: 'center', fontSize: 24 }}>{value}</T>
      {button('plus', value + step, 'More')}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cell: { width: '15%', flexGrow: 1, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', gap: 2, backgroundColor: colors.glass1, borderWidth: 1, borderColor: colors.glassStroke },
  step: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.goldSoft, borderWidth: 1, borderColor: colors.goldStroke },
});
