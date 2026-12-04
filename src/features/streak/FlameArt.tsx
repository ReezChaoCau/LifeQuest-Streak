import { useEffect, useId, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, RadialGradient, Stop } from 'react-native-svg';

import type { FlameTier } from '@/features/streak/flameTiers';

/** Every layer shares this box, so they line up. */
const VIEW_BOX = '0 -2 120 142';
const BOX_W = 120;
const BOX_H = 142;
/** The flame's base, where it grows and flickers from. */
const BASE_Y = 128;
/** The middle of the rings and rays. */
const CENTER_Y = 84;
const ASPECT = BOX_W / BOX_H;

const OUTER = 'M60 14C66 34 92 50 92 84C92 110 77 128 60 128C43 128 28 110 28 84C28 64 40 54 44 36C48 52 52 56 55 58C53 42 55 28 60 14Z';
const INNER = 'M60 44C64 58 80 70 80 92C80 112 70 122 60 122C50 122 40 112 40 92C40 78 48 72 51 62C54 72 56 74 58 75C57 64 58 54 60 44Z';
const CORE = 'M60 76C63 86 70 93 70 104C70 114 65 119 60 119C55 119 50 114 50 104C50 95 57 87 60 76Z';
const WING = 'M46 98C26 94 8 78 4 56C14 64 22 66 28 64C18 58 12 48 10 38C22 50 32 54 40 54C34 48 32 42 32 36C40 48 46 58 50 72Z';
const FEATHER = 'M60 23C56.5 17 56.5 9 60 1C63.5 9 63.5 17 60 23Z';

const GOLD = ['#B87400', '#FFD24A', '#FFF1B8'];
const PLUME = ['#A0124F', '#FF4F2B', '#FFC24A'];
const PRISM = ['#5A2EE0', '#2F8BFF', '#29E0D0', '#FFD24A'];

const STARS: readonly [number, number][] = [[16, 34], [104, 30], [12, 96], [108, 100], [98, 62], [22, 62]];

export type FlameDetail = 'full' | 'mini';

interface FlameArtProps {
  tier: FlameTier;
  /** Height in points; the width follows the art's shape. */
  height: number;
  /** `mini` draws only the flame, for small places like the sidebar. */
  detail?: FlameDetail;
  /** An unlit flame: only its outline, in this color. */
  outline?: string;
  /** Extra shrink, for a flame burning down toward midnight. */
  shrink?: number;
}

/** The streak flame for one rank, drawn as vector art with gentle motion. */
export function FlameArt({ tier, height, detail = 'full', outline, shrink = 1 }: FlameArtProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const reducedMotion = useReducedMotion();
  const width = height * ASPECT;
  const full = detail === 'full' && !outline;
  const still = reducedMotion || Boolean(outline);

  const flicker = useSharedValue(0);
  const spin = useSharedValue(0);
  const drift = useSharedValue(0);
  const bob = useSharedValue(0);

  useEffect(() => {
    if (still) {
      [flicker, spin, drift, bob].forEach((value) => {
        cancelAnimation(value);
        value.value = 0;
      });
      return;
    }
    const ease = Easing.inOut(Easing.sin);
    flicker.value = withRepeat(withTiming(1, { duration: 850, easing: ease }), -1, true);
    drift.value = withRepeat(withTiming(1, { duration: 2600, easing: Easing.linear }), -1, false);
    bob.value = withRepeat(withSequence(withTiming(1, { duration: 1200, easing: ease }), withTiming(0, { duration: 1200, easing: ease })), -1, false);
    spin.value = withRepeat(withTiming(1, { duration: 24_000, easing: Easing.linear }), -1, false);
    return () => [flicker, spin, drift, bob].forEach(cancelAnimation);
  }, [bob, drift, flicker, spin, still]);

  const flameStyle = useAnimatedStyle(() => ({
    transform: [{ scaleX: shrink * (1 + 0.035 * flicker.value) }, { scaleY: shrink * (1 - 0.045 * flicker.value) }],
  }));
  const raysStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${spin.value * 360}deg` }] }));
  const embersStyle = useAnimatedStyle(() => ({
    opacity: still ? 0.8 : Math.sin(drift.value * Math.PI),
    transform: [{ translateY: -drift.value * height * 0.3 }],
  }));
  const starsStyle = useAnimatedStyle(() => ({ opacity: 0.35 + 0.65 * bob.value }));
  const crownStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: tier.crown === 'eternal' ? -bob.value * height * 0.02 : 0 }],
  }));

  const g = (name: string) => `${name}${uid}`;
  const top = tier.outer[tier.outer.length - 1] ?? tier.inner[1];
  const defs = (
    <Defs>
      <Gradient id={g('o')} colors={tier.outer} />
      <Gradient id={g('i')} colors={tier.inner} />
      <Gradient id={g('gold')} colors={GOLD} />
      <Gradient id={g('plume')} colors={PLUME} />
      <Gradient id={g('prism')} colors={PRISM} horizontal />
      <RadialGradient id={g('glow')} cx="50%" cy="50%" r="50%">
        <Stop offset="0" stopColor={top} stopOpacity={0.45} />
        <Stop offset="1" stopColor={top} stopOpacity={0} />
      </RadialGradient>
    </Defs>
  );
  const layer = (children: ReactNode) => (
    <Svg width={width} height={height} viewBox={VIEW_BOX}>
      {defs}
      {children}
    </Svg>
  );
  const origin = (x: number, y: number) => `${(x / BOX_W) * 100}% ${((y + 2) / BOX_H) * 100}%`;
  const scaleAtBase = `translate(60 ${BASE_Y}) scale(${tier.scale}) translate(-60 -${BASE_Y})`;

  if (outline) {
    return (
      <View style={{ width, height, transform: [{ scale: shrink }], transformOrigin: origin(60, BASE_Y) }}>
        {layer(
          <G transform={scaleAtBase}>
            <Path d={OUTER} fill="none" stroke={outline} strokeWidth={3.5} strokeLinejoin="round" />
            <Path d={CORE} fill="none" stroke={outline} strokeWidth={2.5} strokeLinejoin="round" opacity={0.6} />
          </G>,
        )}
      </View>
    );
  }

  return (
    <View style={{ width, height }}>
      {full ? (
        <View style={StyleSheet.absoluteFill}>
          {layer(
            <>
              <Circle cx={60} cy={88} r={36 + tier.scale * 14} fill={`url(#${g('glow')})`} />
              {tier.halo > 0 ? <Circle cx={60} cy={CENTER_Y} r={42} fill="none" stroke={top} strokeWidth={1.2} opacity={0.5} /> : null}
              {tier.halo > 1 ? <Circle cx={60} cy={CENTER_Y} r={38} fill="none" stroke={tier.inner[1]} strokeWidth={0.8} strokeDasharray="2 4" opacity={0.6} /> : null}
              {tier.wings ? (
                <G fill={`url(#${g('o')})`} opacity={0.92}>
                  <Path d={WING} />
                  <Path d={WING} transform="translate(120 0) scale(-1 1)" />
                </G>
              ) : null}
            </>,
          )}
        </View>
      ) : null}
      {full && tier.rays > 0 ? (
        <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: origin(60, CENTER_Y) }, raysStyle]}>
          {layer(<Rays count={tier.rays} color={top} />)}
        </Animated.View>
      ) : null}
      <Animated.View style={[StyleSheet.absoluteFill, { transformOrigin: origin(60, BASE_Y) }, flameStyle]}>
        {layer(
          <G transform={scaleAtBase}>
            {tongues(tier.tongues).map(([angle, size]) => (
              <Path
                key={angle}
                d={OUTER}
                fill={`url(#${g('o')})`}
                opacity={0.9}
                transform={`translate(60 ${BASE_Y}) rotate(${angle}) scale(${size}) translate(-60 -${BASE_Y})`}
              />
            ))}
            <Path d={OUTER} fill={`url(#${g('o')})`} />
            <Path d={INNER} fill={`url(#${g('i')})`} />
            <Path d={CORE} fill={tier.core} />
          </G>,
        )}
      </Animated.View>
      {full && tier.embers > 0 ? (
        <Animated.View style={[StyleSheet.absoluteFill, embersStyle]} pointerEvents="none">
          {layer(
            Array.from({ length: tier.embers }, (_, i) => (
              <Circle key={i} cx={38 + ((i * 37) % 46)} cy={100 - ((i * 23) % 30)} r={1.2 + (i % 3) * 0.5} fill={tier.inner[1]} />
            )),
          )}
        </Animated.View>
      ) : null}
      {full && tier.stars ? (
        <Animated.View style={[StyleSheet.absoluteFill, starsStyle]} pointerEvents="none">
          {layer(STARS.map(([x, y]) => <Sparkle key={`${x}-${y}`} x={x} y={y} r={5} />))}
        </Animated.View>
      ) : null}
      {full && tier.crown ? (
        <Animated.View style={[StyleSheet.absoluteFill, crownStyle]} pointerEvents="none">
          {layer(<Crown kind={tier.crown} g={g} />)}
        </Animated.View>
      ) : null}
    </View>
  );
}

function Gradient({ id, colors, horizontal = false }: { id: string; colors: readonly string[]; horizontal?: boolean }) {
  return (
    <LinearGradient id={id} x1="0" y1={horizontal ? '0' : '1'} x2={horizontal ? '1' : '0'} y2="0">
      {colors.map((color, i) => (
        <Stop key={`${i}-${color}`} offset={colors.length > 1 ? i / (colors.length - 1) : 0} stopColor={color} />
      ))}
    </LinearGradient>
  );
}

function tongues(pairs: FlameTier['tongues']): [number, number][] {
  if (pairs === 0) return [];
  const inner: [number, number][] = [[-30, 0.5], [30, 0.5]];
  return pairs === 1 ? inner : [[-52, 0.36], [52, 0.36], ...inner];
}

function Rays({ count, color }: { count: number; color: string }) {
  return (
    <G stroke={color} strokeWidth={2} strokeLinecap="round" opacity={0.55}>
      {Array.from({ length: count }, (_, i) => {
        const angle = (i * 2 * Math.PI) / count;
        const outer = i % 2 ? 54 : 60;
        return (
          <Line
            key={i}
            x1={60 + 46 * Math.cos(angle)}
            y1={CENTER_Y + 46 * Math.sin(angle)}
            x2={60 + outer * Math.cos(angle)}
            y2={CENTER_Y + outer * Math.sin(angle)}
          />
        );
      })}
    </G>
  );
}

function Sparkle({ x, y, r, fill = '#FFFFFF' }: { x: number; y: number; r: number; fill?: string }) {
  const k = r * 0.28;
  return <Path d={`M${x} ${y - r}L${x + k} ${y - k}L${x + r} ${y}L${x + k} ${y + k}L${x} ${y + r}L${x - k} ${y + k}L${x - r} ${y}L${x - k} ${y - k}Z`} fill={fill} />;
}

function Crown({ kind, g }: { kind: NonNullable<FlameTier['crown']>; g: (name: string) => string }) {
  if (kind === 'solar') {
    return (
      <G>
        <Path d="M46 24L47.5 10L53.5 16.5L60 8L66.5 16.5L72.5 10L74 24Z" fill={`url(#${g('gold')})`} stroke="#FFF1B8" strokeWidth={0.7} strokeLinejoin="round" />
        <Path d="M47 21H73Q74 21 74 22V24Q74 25 73 25H47Q46 25 46 24V22Q46 21 47 21Z" fill="#C98A00" />
        <Circle cx={52} cy={23} r={1.1} fill="#E0283C" />
        <Circle cx={60} cy={23} r={1.3} fill="#2F8BFF" />
        <Circle cx={68} cy={23} r={1.1} fill="#E0283C" />
        <Circle cx={47.5} cy={10} r={1.4} fill="#FFE78A" />
        <Circle cx={72.5} cy={10} r={1.4} fill="#FFE78A" />
        <G stroke="#FFE78A" strokeWidth={1} strokeLinecap="round">
          {Array.from({ length: 8 }, (_, i) => {
            const angle = (i * Math.PI) / 4;
            return <Line key={i} x1={60 + 4.2 * Math.cos(angle)} y1={5 + 4.2 * Math.sin(angle)} x2={60 + 6.4 * Math.cos(angle)} y2={5 + 6.4 * Math.sin(angle)} />;
          })}
        </G>
        <Circle cx={60} cy={5} r={3.2} fill="#FFF6C8" stroke="#FFC531" strokeWidth={0.8} />
      </G>
    );
  }
  if (kind === 'phoenix') {
    const feathers: [number, number][] = [[-48, 0.62], [-24, 0.82], [0, 1], [24, 0.82], [48, 0.62]];
    return (
      <G>
        {feathers.map(([angle, size]) => (
          <Path
            key={angle}
            d={FEATHER}
            fill={`url(#${g('plume')})`}
            stroke="#FFD86A"
            strokeWidth={0.5}
            transform={`translate(60 23) rotate(${angle}) scale(${size}) translate(-60 -23)`}
          />
        ))}
        <Path d="M48 21Q60 27 72 21L71 26Q60 30 49 26Z" fill={`url(#${g('gold')})`} stroke="#FFF1B8" strokeWidth={0.5} />
        <Path d="M60 21.5L62.6 24.6L60 27.6L57.4 24.6Z" fill="#E0283C" stroke="#FFC2C2" strokeWidth={0.5} />
        <Circle cx={53} cy={25} r={0.9} fill="#FFD86A" />
        <Circle cx={67} cy={25} r={0.9} fill="#FFD86A" />
      </G>
    );
  }
  const prism = `url(#${g('prism')})`;
  const spires: [number, number][] = [[47, 13], [53, 8], [67, 8], [73, 13]];
  return (
    <G>
      <Path d="M42 22A18 4.6 0 0 1 78 22" fill="none" stroke={prism} strokeWidth={2.2} opacity={0.75} />
      {spires.map(([x, y]) => (
        <G key={x}>
          <Line x1={x} y1={20.5} x2={x} y2={y + 3} stroke={prism} strokeWidth={1} />
          <Sparkle x={x} y={y} r={2.6} />
        </G>
      ))}
      <Line x1={60} y1={18} x2={60} y2={12} stroke={prism} strokeWidth={1} />
      <Path d="M60 0L65 6.5L60 14L55 6.5Z" fill="#FFFFFF" stroke={prism} strokeWidth={1.2} />
      <Path d="M55 6.5L65 6.5M60 0L58 6.5L60 14L62 6.5Z" fill="none" stroke="#B9C8FF" strokeWidth={0.5} />
      <Path d="M42 22A18 4.6 0 0 0 78 22" fill="none" stroke={prism} strokeWidth={2.6} />
      <Sparkle x={39} y={18} r={1.6} />
      <Sparkle x={81} y={18} r={1.6} />
      <Sparkle x={60} y={30} r={1.3} />
    </G>
  );
}
