import React, { useCallback, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import LottieView from "lottie-react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { useTheme } from "../context/ThemeContext";
import theme from "../theme/theme";

const PRESS_ANIMATION = require("../../assets/animations/wave_ripple.json");
const IDLE_ANIMATION = require("../../assets/animations/idle_sheen.json");

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function LottieButton({
  title,
  onPress,
  variant = "primary",
  icon = null,
  disabled = false,
  style,
  textStyle,
  children,
  accessibilityLabel,
}) {
  const { isDarkMode } = useTheme();
  const currentTheme = isDarkMode ? theme.colors.dark : theme.colors;
  const lottieRef = useRef(null);
  const scale = useSharedValue(1);
  const [burstVisible, setBurstVisible] = useState(false);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const playPressAnimation = useCallback(() => {
    setBurstVisible(true);
    lottieRef.current?.reset();
    lottieRef.current?.play();
  }, []);

  const handlePressIn = () => {
    scale.value = withSpring(theme.animations.press.scale, {
      damping: 18,
      stiffness: 320,
    });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 16, stiffness: 260 });
  };

  const handlePress = () => {
    if (disabled) return;
    playPressAnimation();
    onPress && onPress();
  };

  const variantStyles = getVariantStyles(variant, currentTheme, isDarkMode);

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      disabled={disabled}
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[
        styles.base,
        variantStyles.container,
        animatedStyle,
        disabled && styles.disabled,
        style,
      ]}
    >
      {variant !== "tertiary" && (
        <LottieView
          source={IDLE_ANIMATION}
          autoPlay
          loop
          style={styles.idleSheen}
          resizeMode="cover"
        />
      )}
        <LottieView
        ref={lottieRef}
        source={PRESS_ANIMATION}
        autoPlay={false}
        loop={false}
        style={[styles.pressBurst, { opacity: burstVisible ? 1 : 0 }]}
        resizeMode="cover"
        onAnimationFinish={() => setBurstVisible(false)}
      />
      <View style={[styles.content, children ? styles.contentFill : null]}>
        {icon}
        {children || (
          <Text style={[styles.label, variantStyles.label, textStyle]}>{title}</Text>
        )}
      </View>
    </AnimatedPressable>
  );
}

function getVariantStyles(variant, currentTheme, isDarkMode) {
  if (variant === "secondary") {
    return {
      container: {
        backgroundColor: isDarkMode ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.72)",
        borderWidth: 2,
        borderColor: theme.colors.accent.orange,
      },
      label: {
        color: theme.colors.accent.orange,
      },
    };
  }

  if (variant === "tertiary") {
    return {
      container: {
        backgroundColor: "transparent",
        paddingVertical: theme.spacing.md,
      },
      label: {
        color: currentTheme.text.secondary,
        fontWeight: theme.typography.weights.medium,
      },
    };
  }

  return {
    container: {
      backgroundColor: theme.colors.accent.orange,
      ...theme.shadows.subtle,
    },
    label: {
      color: "#FFFFFF",
    },
  };
}

const styles = StyleSheet.create({
  base: {
    borderRadius: theme.borderRadius.lg,
    paddingVertical: theme.spacing.lg,
    paddingHorizontal: theme.spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    minHeight: 52,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: theme.spacing.sm,
    zIndex: 2,
  },
  contentFill: {
    width: "100%",
  },
  label: {
    fontSize: theme.typography.sizes.body,
    fontWeight: theme.typography.weights.semibold,
    fontFamily: theme.typography.fontFamily,
  },
  idleSheen: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.28,
  },
  pressBurst: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.5,
  },
});
