import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInRight,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

export const AnimatedView = Animated.View;

export const motionDurations = {
  tap: 140,
  enter: 220,
  step: 280,
  success: 420,
};

export function usePressScale() {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return {
    animatedStyle,
    onPressIn: () => {
      scale.value = withTiming(0.97, {
        duration: motionDurations.tap,
        easing: Easing.out(Easing.quad),
      });
    },
    onPressOut: () => {
      scale.value = withTiming(1, {
        duration: motionDurations.tap,
        easing: Easing.out(Easing.quad),
      });
    },
  };
}

export function useEnterAnimation(index = 0, variant: 'screen' | 'card' | 'step' = 'card') {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return FadeIn.duration(140);
  }

  if (variant === 'screen') {
    return FadeInDown.delay(index * 70).duration(260);
  }

  if (variant === 'step') {
    return FadeInRight.duration(motionDurations.step);
  }

  return FadeInDown.delay(index * 45).duration(motionDurations.enter);
}
