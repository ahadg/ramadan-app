// The moon as it looks on a given day of the Hijri month: a thin crescent on
// day 1, full around the 14th–15th, waning toward the 29th.
import Svg, { Circle, ClipPath, Defs, G, RadialGradient, Stop } from 'react-native-svg';
import { colors } from '@/theme/tokens';

export function Moon({ day, size = 64, glow = true }: { day: number; size?: number; glow?: boolean }) {
  const r = size / 2;
  const phase = ((Math.max(1, day) - 0.5) / 29.5) % 1; // 0 new → 0.5 full → 1 new
  const waxing = phase < 0.5;
  const lit = waxing ? phase * 2 : (1 - phase) * 2; // 0..1
  // Shadow disc slides across the moon: far away = full, centred = new.
  const shift = lit * size * 1.05;
  const shadowX = waxing ? r - shift : r + shift;
  const pad = glow ? size * 0.25 : 0;
  const box = size + pad * 2;
  return (
    <Svg width={box} height={box}>
      <Defs>
        <RadialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <Stop offset="0.55" stopColor={colors.gold} stopOpacity={0.22} />
          <Stop offset="1" stopColor={colors.gold} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="moonFace" cx="40%" cy="35%" r="75%">
          <Stop offset="0" stopColor="#FFF4CF" />
          <Stop offset="1" stopColor={colors.gold} />
        </RadialGradient>
        <ClipPath id="moonClip">
          <Circle cx={pad + r} cy={pad + r} r={r} />
        </ClipPath>
      </Defs>
      {glow ? <Circle cx={box / 2} cy={box / 2} r={box / 2} fill="url(#moonGlow)" opacity={0.4 + lit * 0.6} /> : null}
      <G clipPath="url(#moonClip)">
        <Circle cx={pad + r} cy={pad + r} r={r} fill="url(#moonFace)" />
        <Circle cx={pad + shadowX} cy={pad + r} r={r * 1.02} fill="#141A3A" opacity={0.96} />
      </G>
      <Circle cx={pad + r} cy={pad + r} r={r} stroke="rgba(255,244,207,0.18)" strokeWidth={1} fill="none" />
    </Svg>
  );
}
