import React from "react";
import {
  View,
  Text,
  StyleSheet,
  useWindowDimensions,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import theme from "../theme/theme";
import NewsTicker from "../components/NewsTicker";
import CoinTicker from "../components/CoinTicker";
import OceanWaveBackground from "../components/OceanWaveBackground";
import LottieButton from "../components/LottieButton";
import { useTheme } from "../context/ThemeContext";

export default function LoginScreen({ onLogin }) {
  const { isDarkMode } = useTheme();
  const { height } = useWindowDimensions();
  const currentTheme = isDarkMode ? theme.colors.dark : theme.colors;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isDarkMode
            ? currentTheme.background.primary
            : theme.colors.background.primary,
        },
      ]}
    >
      <StatusBar style={isDarkMode ? "light" : "dark"} />
      <OceanWaveBackground />

      <LinearGradient
        pointerEvents="none"
        colors={
          isDarkMode
            ? ["rgba(0,0,0,0.55)", "rgba(11,31,36,0.08)", "rgba(0,0,0,0.62)"]
            : ["rgba(255,255,255,0.72)", "rgba(255,255,255,0.12)", "rgba(244,251,250,0.78)"]
        }
        locations={[0, 0.42, 1]}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.titleSection, { paddingTop: height * 0.14 }]}>
        <Text
          style={[
            styles.appTitle,
            {
              color: currentTheme.brand?.primary || theme.colors.brand.primary,
              textShadowColor: isDarkMode
                ? "rgba(0, 255, 136, 0.28)"
                : "rgba(27, 61, 68, 0.18)",
            },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit={true}
          minimumFontScale={0.7}
        >
          TSUNAMI
        </Text>
      </View>

      <View style={[styles.tickerSection, { marginTop: height * 0.035 }]}>
        <NewsTicker isLoginScreen={true} />
        <CoinTicker direction="right" isLoginScreen={true} />
      </View>

      <View style={styles.buttonSection}>
        <LottieButton
          title="Login"
          variant="primary"
          onPress={() => onLogin && onLogin()}
        />
        <LottieButton
          title="Create Account"
          variant="secondary"
          onPress={() => console.log("Sign up pressed")}
        />
        <LottieButton
          title="Continue as Guest"
          variant="tertiary"
          onPress={() => onLogin && onLogin()}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  titleSection: {
    alignItems: "center",
    paddingHorizontal: theme.spacing.xl,
  },
  appTitle: {
    fontSize: 56,
    fontWeight: theme.typography.weights.black,
    letterSpacing: 4,
    fontFamily: theme.typography.fontFamily,
    textAlign: "center",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 10,
  },
  tickerSection: {
    flex: 1,
    marginBottom: theme.spacing.xxxl,
    justifyContent: "flex-start",
    paddingTop: theme.spacing.sm,
  },
  buttonSection: {
    position: "absolute",
    bottom: theme.spacing.xxxl,
    left: theme.spacing.xl,
    right: theme.spacing.xl,
    gap: theme.spacing.md,
  },
});
