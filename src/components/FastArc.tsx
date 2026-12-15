// The fasting day as an arc from Fajr to Maghrib, with the sun travelling along it.
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { colors } from '@/theme/tokens';

export function FastArc({ progress, width = 300, height = 92 }: { progress: number; width?: number; height?: number }) {
  const p = Math.max(0, Math.min(1, progress));
  const pad = 10;
  const rx = (width - pad * 2) / 2;
  const ry = height - pad * 2;
  const cx = width / 2;
  const cy = height - pad;
  const arc = `M ${pad} ${cy} A ${rx} ${ry} 0 0 1 ${width - pad} ${cy}`;
  const angle = Math.PI * (1 - p);
  const sx = cx + rx * Math.cos(angle);
  const sy = cy - ry * Math.sin(angle);
  // Length of a half-ellipse (Ramanujan), for the dash that fills the arc.
  const h = ((rx - ry) / (rx + ry)) ** 2;
  const len = (Math.PI * (rx + ry) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)))) / 2;
  return (
    <Svg width={width} height={height}>
      <Defs>
        <LinearGradient id="fastArc" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={colors.moon} />
          <Stop offset="0.5" stopColor={colors.goldBright} />
          <Stop offset="1" stopColor="#FB923C" />
        </LinearGradient>
      </Defs>
      <Path d={arc} stroke="rgba(221,225,254,0.12)" strokeWidth={3} strokeDasharray="2 6" strokeLinecap="round" fill="none" />
      {p > 0 ? <Path d={arc} stroke="url(#fastArc)" strokeWidth={3} strokeLinecap="round" fill="none" strokeDasharray={`${len * p} ${len}`} /> : null}
      <Circle cx={sx} cy={sy} r={11} fill={colors.goldBright} opacity={0.18} />
      <Circle cx={sx} cy={sy} r={6} fill={p >= 1 ? '#FB923C' : colors.goldBright} />
    </Svg>
  );
}
