import React, { useEffect, useMemo } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import {
  Canvas,
  Fill,
  Shader,
  Skia,
  useClock,
} from "@shopify/react-native-skia";
import { useDerivedValue, useSharedValue } from "react-native-reanimated";
import { useTheme } from "../context/ThemeContext";
import theme from "../theme/theme";

const hexToRgba = (hex) => {
  const value = hex.replace("#", "");
  return [
    parseInt(value.slice(0, 2), 16) / 255,
    parseInt(value.slice(2, 4), 16) / 255,
    parseInt(value.slice(4, 6), 16) / 255,
    1,
  ];
};

const WAVE_SHADER = `
uniform float2 resolution;
uniform float time;
uniform float darkMode;
uniform float4 sky;
uniform float4 deep;
uniform float4 teal;
uniform float4 highlight;
uniform float4 crest;

float waveHeight(float x, float t, float amp, float freq, float speed, float phase) {
  float primary = sin(x * freq + t * speed + phase);
  float secondary = 0.42 * sin(x * freq * 1.73 - t * speed * 0.82 + phase * 1.37);
  float tertiary = 0.18 * sin(x * freq * 2.61 + t * speed * 1.18 - phase);
  return amp * (primary + secondary + tertiary);
}

half4 mix4(half4 a, half4 b, float t) {
  return mix(a, b, half(clamp(t, 0.0, 1.0)));
}

half4 main(float2 xy) {
  float2 uv = xy / resolution;
  float t = time;

  half4 waterDeep = half4(deep);
  half4 col = mix4(half4(sky), waterDeep, smoothstep(0.18, 0.92, uv.y));

  float layers[4];
  layers[0] = 0.40 + waveHeight(uv.x, t, 0.028, 7.2, 0.55, 0.2);
  layers[1] = 0.50 + waveHeight(uv.x, t, 0.034, 8.6, 0.78, 1.7);
  layers[2] = 0.61 + waveHeight(uv.x, t, 0.040, 6.4, 1.02, 3.1);
  layers[3] = 0.73 + waveHeight(uv.x, t, 0.046, 9.4, 1.28, 4.6);

  half4 layerColors[4];
  layerColors[0] = mix4(half4(highlight), half4(teal), 0.35 + 0.25 * darkMode);
  layerColors[1] = mix4(half4(teal), half4(highlight), 0.28);
  layerColors[2] = mix4(half4(teal), waterDeep, 0.22);
  layerColors[3] = mix4(waterDeep, half4(teal), 0.18);

  for (int i = 0; i < 4; i++) {
    float y = layers[i];
    float body = smoothstep(y - 0.012, y + 0.018, uv.y);
    float alpha = body * (0.28 + 0.10 * float(i));
    col = mix4(col, layerColors[i], alpha);

    float crestBand = exp(-abs(uv.y - y) * 78.0);
    float sparkle = 0.55 + 0.45 * sin(uv.x * 42.0 + t * (1.4 + float(i) * 0.35) + float(i));
    col = mix4(col, half4(crest), crestBand * sparkle * (0.22 + 0.08 * darkMode));
  }

  float scan = 0.018 * sin(xy.y * 0.55 + t * 3.2);
  float grid = step(0.965, fract(xy.x / 7.0)) * 0.025;
  float digital = scan + grid * (0.6 + 0.4 * sin(t * 1.7 + uv.y * 10.0));
  col.rgb += half3(digital);

  float vignette = smoothstep(1.15, 0.35, length((uv - float2(0.5, 0.42)) * float2(1.05, 1.0)));
  col = mix4(col, half4(sky), (1.0 - vignette) * 0.18);

  return half4(clamp(col.rgb, half3(0.0), half3(1.0)), 1.0);
}
`;

export default function OceanWaveBackground() {
  const { width, height } = useWindowDimensions();
  const { isDarkMode } = useTheme();
  const clock = useClock();
  const darkMode = useSharedValue(isDarkMode ? 1 : 0);
  const palette = isDarkMode ? theme.colors.ocean.dark : theme.colors.ocean.light;
  const sky = useSharedValue(hexToRgba(palette.sky));
  const deep = useSharedValue(hexToRgba(palette.deep));
  const teal = useSharedValue(hexToRgba(palette.teal));
  const highlight = useSharedValue(hexToRgba(palette.highlight));
  const crest = useSharedValue(hexToRgba(palette.crest));

  useEffect(() => {
    const next = isDarkMode ? theme.colors.ocean.dark : theme.colors.ocean.light;
    darkMode.value = isDarkMode ? 1 : 0;
    sky.value = hexToRgba(next.sky);
    deep.value = hexToRgba(next.deep);
    teal.value = hexToRgba(next.teal);
    highlight.value = hexToRgba(next.highlight);
    crest.value = hexToRgba(next.crest);
  }, [isDarkMode, darkMode, sky, deep, teal, highlight, crest]);

  const effect = useMemo(() => Skia.RuntimeEffect.Make(WAVE_SHADER), []);

  const uniforms = useDerivedValue(() => ({
    resolution: [width, height],
    time: clock.value / 1000,
    darkMode: darkMode.value,
    sky: sky.value,
    deep: deep.value,
    teal: teal.value,
    highlight: highlight.value,
    crest: crest.value,
  }));

  if (!effect) {
    return (
      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          {
            backgroundColor: isDarkMode
              ? theme.colors.dark.background.primary
              : theme.colors.background.primary,
          },
        ]}
      />
    );
  }

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <Canvas style={StyleSheet.absoluteFill}>
        <Fill>
          <Shader source={effect} uniforms={uniforms} />
        </Fill>
      </Canvas>
    </View>
  );
}
