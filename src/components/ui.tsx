import { Feather } from '@expo/vector-icons';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AnimatedView, useEnterAnimation, usePressScale } from '@/src/theme/motion';
import { colors, fontSizes, radii, shadows, spacing, typography } from '@/src/theme/tokens';

type IconName = keyof typeof Feather.glyphMap;

type ScreenProps = {
  children: React.ReactNode;
  scroll?: boolean;
  contentContainerStyle?: StyleProp<ViewStyle>;
};

export function Screen({ children, scroll = true, contentContainerStyle }: ScreenProps) {
  const content = scroll ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[styles.screenContent, contentContainerStyle]}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.screenContent, contentContainerStyle]}>{children}</View>
  );

  return <SafeAreaView style={styles.safeArea}>{content}</SafeAreaView>;
}

type MotionBlockProps = {
  children: React.ReactNode;
  index?: number;
  variant?: 'screen' | 'card' | 'step';
  style?: StyleProp<ViewStyle>;
};

export function MotionBlock({ children, index = 0, variant = 'card', style }: MotionBlockProps) {
  const entering = useEnterAnimation(index, variant);
  return (
    <AnimatedView entering={entering} style={style}>
      {children}
    </AnimatedView>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'lime';
  disabled?: boolean;
  loading?: boolean;
  icon?: IconName;
  fullWidth?: boolean;
};

type ButtonVariant = NonNullable<ButtonProps['variant']>;

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  icon,
  fullWidth = true,
}: ButtonProps) {
  const { animatedStyle, onPressIn, onPressOut } = usePressScale();

  return (
    <AnimatedView style={[animatedStyle, fullWidth ? undefined : styles.inlineButtonWrap]}>
      <Pressable
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        disabled={disabled || loading}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={({ pressed }) => [
          styles.button,
          fullWidth ? styles.buttonFull : styles.buttonInline,
          buttonVariants[variant],
          (disabled || loading) && styles.buttonDisabled,
          pressed && !disabled && !loading && styles.buttonPressed,
        ]}
      >
        <View style={styles.buttonInner}>
          {loading ? (
            <ActivityIndicator color={variant === 'ghost' ? colors.inkPrimary : colors.inkInverse} />
          ) : (
            <>
              {icon ? (
                <Feather
                  name={icon}
                  size={16}
                  color={variant === 'ghost' || variant === 'lime' || variant === 'secondary' ? colors.inkPrimary : colors.inkInverse}
                />
              ) : null}
              <Text style={[styles.buttonText, buttonTextVariants[variant]]}>{label}</Text>
            </>
          )}
        </View>
      </Pressable>
    </AnimatedView>
  );
}

type CardProps = {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  dark?: boolean;
};

export function Card({ children, style, dark = false }: CardProps) {
  return <View style={[styles.card, dark && styles.cardDark, style]}>{children}</View>;
}

type SectionHeaderProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  align?: 'left' | 'center';
};

export function SectionHeader({ eyebrow, title, subtitle, align = 'left' }: SectionHeaderProps) {
  return (
    <View style={[styles.sectionHeader, align === 'center' && styles.sectionHeaderCentered]}>
      {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

type TextFieldProps = {
  label: string;
  value?: string;
  onChangeText?: (value: string) => void;
  placeholder?: string;
  error?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  secureTextEntry?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
};

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  multiline,
  keyboardType = 'default',
  secureTextEntry,
  autoCapitalize = 'sentences',
}: TextFieldProps) {
  return (
    <View style={styles.fieldGroup}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.inkMuted}
        keyboardType={keyboardType}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize}
        multiline={multiline}
        style={[styles.input, multiline && styles.multilineInput, error && styles.inputError]}
      />
      {error ? <Text style={styles.fieldError}>{error}</Text> : null}
    </View>
  );
}

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  tone?: 'light' | 'dark';
};

export function Chip({ label, selected, onPress, tone = 'light' }: ChipProps) {
  const isDark = tone === 'dark';

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.chip,
        isDark && styles.chipDark,
        selected && (isDark ? styles.chipDarkSelected : styles.chipSelected),
      ]}
    >
      <Text
        style={[
          styles.chipText,
          isDark && styles.chipDarkText,
          selected && (isDark ? styles.chipDarkTextSelected : styles.chipTextSelected),
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

type StatusBadgeProps = {
  status: string;
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const palette = useMemo(() => {
    switch (status) {
      case 'paid':
        return { backgroundColor: '#dff6ec', color: colors.statusPaid };
      case 'partial':
        return { backgroundColor: '#ebe4ff', color: colors.statusPartial };
      case 'overdue':
        return { backgroundColor: '#fee2df', color: colors.statusOverdue };
      case 'draft':
        return { backgroundColor: '#ece9f1', color: colors.statusDraft };
      default:
        return { backgroundColor: '#fff0d5', color: colors.statusIssued };
    }
  }, [status]);

  return (
    <View style={[styles.statusBadge, { backgroundColor: palette.backgroundColor }]}>
      <Text style={[styles.statusText, { color: palette.color }]}>{status.toUpperCase()}</Text>
    </View>
  );
}

type HeroSummaryCardProps = {
  title: string;
  subtitle: string;
  amount: string;
  footerLabel?: string;
  metrics: Array<{ label: string; value: string; tone?: 'lime' | 'teal' | 'light' }>;
};

export function HeroSummaryCard({
  title,
  subtitle,
  amount,
  footerLabel,
  metrics,
}: HeroSummaryCardProps) {
  return (
    <Card dark style={styles.heroCard}>
      <View style={styles.heroHeader}>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text style={styles.heroEyebrow}>{title}</Text>
          <Text style={styles.heroSubtitle}>{subtitle}</Text>
        </View>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>LIVE</Text>
        </View>
      </View>
      <Text style={styles.heroAmount}>{amount}</Text>
      {footerLabel ? <Text style={styles.heroFooter}>{footerLabel}</Text> : null}
      <View style={styles.heroMetrics}>
        {metrics.map((metric) => (
          <View
            key={metric.label}
            style={[
              styles.heroMetric,
              metric.tone === 'lime' && styles.heroMetricLime,
              metric.tone === 'teal' && styles.heroMetricTeal,
            ]}
          >
            <Text style={styles.heroMetricLabel}>{metric.label}</Text>
            <Text style={styles.heroMetricValue}>{metric.value}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
}

type QuickActionRowProps = {
  actions: Array<{
    label: string;
    icon: IconName;
    onPress: () => void;
    tone?: 'dark' | 'lime' | 'teal';
  }>;
};

export function QuickActionRow({ actions }: QuickActionRowProps) {
  return (
    <View style={styles.quickActionRow}>
      {actions.map((action) => (
        <QuickAction key={action.label} {...action} />
      ))}
    </View>
  );
}

function QuickAction({
  label,
  icon,
  onPress,
  tone = 'dark',
}: {
  label: string;
  icon: IconName;
  onPress: () => void;
  tone?: 'dark' | 'lime' | 'teal';
}) {
  const { animatedStyle, onPressIn, onPressOut } = usePressScale();
  return (
    <AnimatedView style={[styles.quickActionWrap, animatedStyle]}>
      <Pressable
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        style={[
          styles.quickAction,
          tone === 'lime' && styles.quickActionLime,
          tone === 'teal' && styles.quickActionTeal,
        ]}
      >
        <Feather
          name={icon}
          size={18}
          color={tone === 'dark' ? colors.inkInverse : colors.inkPrimary}
        />
        <Text
          style={[
            styles.quickActionLabel,
            tone !== 'dark' && { color: colors.inkPrimary },
          ]}
        >
          {label}
        </Text>
      </Pressable>
    </AnimatedView>
  );
}

type SegmentedControlProps<T extends string> = {
  value: T;
  options: Array<{ label: string; value: T }>;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
}: SegmentedControlProps<T>) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.segmentedControl}
    >
      {options.map((option) => (
        <Pressable
          key={option.value}
          onPress={() => onChange(option.value)}
          style={[styles.segment, value === option.value && styles.segmentActive]}
        >
          <Text style={[styles.segmentText, value === option.value && styles.segmentTextActive]}>
            {option.label}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}

type LedgerRowProps = {
  title: string;
  subtitle: string;
  amount: string;
  status: string;
  onPress?: () => void;
  mono?: string;
  urgent?: boolean;
  rightNote?: string;
};

export function LedgerRow({
  title,
  subtitle,
  amount,
  status,
  onPress,
  mono,
  urgent,
  rightNote,
}: LedgerRowProps) {
  const body = (
    <View style={[styles.ledgerRow, urgent && styles.ledgerRowUrgent]}>
      <View style={[styles.statusRail, urgent && styles.statusRailUrgent]} />
      <View style={styles.ledgerTextWrap}>
        {mono ? <Text style={styles.ledgerMono}>{mono}</Text> : null}
        <Text style={styles.ledgerTitle}>{title}</Text>
        <Text style={styles.ledgerSubtitle}>{subtitle}</Text>
      </View>
      <View style={styles.ledgerRight}>
        <Text style={styles.ledgerAmount}>{amount}</Text>
        {rightNote ? <Text style={styles.ledgerRightNote}>{rightNote}</Text> : null}
        <StatusBadge status={status} />
      </View>
    </View>
  );

  return onPress ? <Pressable onPress={onPress} style={({ pressed }) => [pressed && styles.pressableDim]}>{body}</Pressable> : body;
}

type CustomerVaultCardProps = {
  name: string;
  state: string;
  outstanding: string;
  countLabel: string;
  gstin?: string | null;
  onPress?: () => void;
  onQuickInvoice?: () => void;
};

export function CustomerVaultCard({
  name,
  state,
  outstanding,
  countLabel,
  gstin,
  onPress,
  onQuickInvoice,
}: CustomerVaultCardProps) {
  const body = (
    <Card>
      <View style={styles.customerCardHeader}>
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text style={styles.customerCardTitle}>{name}</Text>
          <Text style={styles.customerCardMeta}>
            {state} {gstin ? `· ${gstin}` : '· Unregistered buyer'}
          </Text>
        </View>
        {onQuickInvoice ? (
          <Button label="Invoice" icon="plus" fullWidth={false} variant="ghost" onPress={onQuickInvoice} />
        ) : null}
      </View>
      <View style={styles.customerCardStats}>
        <View>
          <Text style={styles.customerCardStatLabel}>Outstanding</Text>
          <Text style={styles.customerCardStatValue}>{outstanding}</Text>
        </View>
        <View>
          <Text style={styles.customerCardStatLabel}>Invoice count</Text>
          <Text style={styles.customerCardStatValue}>{countLabel}</Text>
        </View>
      </View>
    </Card>
  );

  return onPress ? (
    <Pressable onPress={onPress}>
      {body}
    </Pressable>
  ) : (
    body
  );
}

type StepShellProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  step: number;
  totalSteps: number;
  children: React.ReactNode;
};

export function StepShell({
  eyebrow,
  title,
  subtitle,
  step,
  totalSteps,
  children,
}: StepShellProps) {
  return (
    <MotionBlock variant="step">
      <SectionHeader eyebrow={eyebrow} title={title} subtitle={subtitle} />
      <StepDots total={totalSteps} current={step} />
      {children}
    </MotionBlock>
  );
}

type BottomActionBarProps = {
  children: React.ReactNode;
};

export function BottomActionBar({ children }: BottomActionBarProps) {
  return <View style={styles.bottomActionBar}>{children}</View>;
}

type TotalsDockProps = {
  total: string;
  taxLabel: string;
  taxValue: string;
  note: string;
};

export function TotalsDock({ total, taxLabel, taxValue, note }: TotalsDockProps) {
  return (
    <Card dark style={styles.totalsDock}>
      <View style={styles.totalsDockRow}>
        <View>
          <Text style={styles.totalsDockLabel}>Live total</Text>
          <Text style={styles.totalsDockValue}>{total}</Text>
        </View>
        <View>
          <Text style={styles.totalsDockLabel}>{taxLabel}</Text>
          <Text style={styles.totalsDockMeta}>{taxValue}</Text>
        </View>
      </View>
      <Text style={styles.totalsDockNote}>{note}</Text>
    </Card>
  );
}

type EmptyStateProps = {
  title: string;
  description: string;
  action?: React.ReactNode;
};

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <Card style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>{title}</Text>
      <Text style={styles.emptyDescription}>{description}</Text>
      {action}
    </Card>
  );
}

type MetricCardProps = {
  label: string;
  value: string;
  accent?: 'saffron' | 'teal';
};

export function MetricCard({ label, value, accent = 'saffron' }: MetricCardProps) {
  return (
    <Card style={[styles.metricCard, accent === 'teal' && styles.metricCardTeal]}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </Card>
  );
}

type FloatingButtonProps = {
  label: string;
  onPress: () => void;
};

export function FloatingButton({ label, onPress }: FloatingButtonProps) {
  return (
    <Pressable onPress={onPress} style={styles.floatingButton}>
      <Text style={styles.floatingButtonText}>{label}</Text>
    </Pressable>
  );
}

type StepDotsProps = {
  total: number;
  current: number;
};

export function StepDots({ total, current }: StepDotsProps) {
  return (
    <View style={styles.stepRow}>
      {Array.from({ length: total }).map((_, index) => (
        <View key={index} style={[styles.stepDot, index <= current && styles.stepDotActive]} />
      ))}
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <Screen scroll={false} contentContainerStyle={styles.loadingScreen}>
      <ActivityIndicator size="large" color={colors.accentSaffron} />
      <Text style={styles.loadingText}>{label}</Text>
    </Screen>
  );
}

const buttonVariants = StyleSheet.create({
  primary: {
    backgroundColor: colors.surfaceDark,
  },
  secondary: {
    backgroundColor: colors.accentTeal,
  },
  ghost: {
    backgroundColor: colors.surfaceLightAlt,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  danger: {
    backgroundColor: colors.statusOverdue,
  },
  lime: {
    backgroundColor: colors.accentLime,
  },
});

const buttonTextVariants = StyleSheet.create<Record<ButtonVariant, TextStyle>>({
  primary: { color: colors.inkInverse },
  secondary: { color: colors.inkPrimary },
  ghost: { color: colors.inkPrimary },
  danger: { color: colors.inkInverse },
  lime: { color: colors.inkPrimary },
});

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.backgroundCanvas,
  },
  screenContent: {
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: 128,
  },
  inlineButtonWrap: {
    alignSelf: 'flex-start',
  },
  button: {
    minHeight: 50,
    borderRadius: radii.pill,
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  buttonFull: {
    width: '100%',
  },
  buttonInline: {
    minWidth: 92,
  },
  buttonInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  buttonPressed: {
    opacity: 0.96,
  },
  buttonDisabled: {
    opacity: 0.55,
  },
  buttonText: {
    fontFamily: typography.body,
    fontSize: fontSizes.body,
    fontWeight: '800',
  },
  card: {
    backgroundColor: colors.surfaceLight,
    borderRadius: radii.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    gap: spacing.sm,
    ...shadows.card,
  },
  cardDark: {
    backgroundColor: colors.surfaceDark,
    borderColor: colors.borderStrong,
  },
  sectionHeader: {
    gap: spacing.xs,
  },
  sectionHeaderCentered: {
    alignItems: 'center',
  },
  eyebrow: {
    color: colors.accentSaffron,
    textTransform: 'uppercase',
    letterSpacing: 1.8,
    fontSize: fontSizes.caption,
    fontWeight: '800',
  },
  sectionTitle: {
    color: colors.inkPrimary,
    fontSize: fontSizes.title,
    lineHeight: 34,
    fontWeight: '900',
    fontFamily: typography.display,
  },
  sectionSubtitle: {
    color: colors.inkMuted,
    fontSize: fontSizes.body,
    lineHeight: 22,
    fontFamily: typography.body,
  },
  fieldGroup: {
    gap: spacing.xs,
  },
  fieldLabel: {
    color: colors.inkMuted,
    fontSize: fontSizes.label,
    fontWeight: '800',
  },
  input: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.white,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    fontSize: fontSizes.bodyLarge,
    color: colors.inkPrimary,
    fontFamily: typography.body,
  },
  multilineInput: {
    minHeight: 96,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: colors.statusOverdue,
  },
  fieldError: {
    color: colors.statusOverdue,
    fontSize: fontSizes.caption,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    backgroundColor: colors.surfaceLightAlt,
  },
  chipDark: {
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceDarkAlt,
  },
  chipSelected: {
    backgroundColor: colors.accentLime,
    borderColor: colors.accentLime,
  },
  chipDarkSelected: {
    backgroundColor: colors.accentSaffron,
    borderColor: colors.accentSaffron,
  },
  chipText: {
    color: colors.inkPrimary,
    fontWeight: '700',
    fontFamily: typography.body,
  },
  chipDarkText: {
    color: colors.inkInverse,
  },
  chipTextSelected: {
    color: colors.inkPrimary,
  },
  chipDarkTextSelected: {
    color: colors.inkPrimary,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
  },
  statusText: {
    fontSize: fontSizes.caption,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  heroCard: {
    gap: spacing.md,
    ...shadows.hero,
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  heroEyebrow: {
    color: colors.accentSaffronSoft,
    fontWeight: '800',
    letterSpacing: 1.4,
    fontSize: fontSizes.caption,
    textTransform: 'uppercase',
  },
  heroSubtitle: {
    color: '#cbc7d2',
    fontSize: fontSizes.label,
    fontFamily: typography.body,
  },
  heroBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
    borderRadius: radii.pill,
    backgroundColor: colors.surfaceDarkAlt,
    borderWidth: 1,
    borderColor: colors.borderStrong,
  },
  heroBadgeText: {
    color: colors.accentLime,
    fontWeight: '800',
    fontSize: fontSizes.caption,
    fontFamily: typography.mono,
  },
  heroAmount: {
    color: colors.inkInverse,
    fontSize: fontSizes.hero,
    lineHeight: 44,
    fontWeight: '900',
    fontFamily: typography.display,
  },
  heroFooter: {
    color: '#c6c1cc',
    fontSize: fontSizes.body,
    fontFamily: typography.body,
  },
  heroMetrics: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  heroMetric: {
    flex: 1,
    borderRadius: radii.md,
    padding: spacing.sm,
    backgroundColor: colors.surfaceDarkAlt,
  },
  heroMetricLime: {
    backgroundColor: '#2d3216',
  },
  heroMetricTeal: {
    backgroundColor: '#183835',
  },
  heroMetricLabel: {
    color: '#bbb5c2',
    fontSize: fontSizes.caption,
  },
  heroMetricValue: {
    color: colors.inkInverse,
    fontSize: fontSizes.bodyLarge,
    fontWeight: '800',
    fontFamily: typography.mono,
  },
  quickActionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'stretch',
  },
  quickActionWrap: {
    flex: 1,
  },
  quickAction: {
    minHeight: 84,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceDark,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: spacing.md,
  },
  quickActionLime: {
    backgroundColor: colors.accentLime,
    borderColor: colors.accentLime,
  },
  quickActionTeal: {
    backgroundColor: colors.accentTeal,
    borderColor: colors.accentTeal,
  },
  quickActionLabel: {
    color: colors.inkInverse,
    fontWeight: '800',
    fontFamily: typography.body,
    fontSize: fontSizes.body,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceLightAlt,
    borderRadius: radii.pill,
    padding: spacing.xxs,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    gap: spacing.xxs,
  },
  segment: {
    minHeight: 42,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
  },
  segmentActive: {
    backgroundColor: colors.surfaceDark,
  },
  segmentText: {
    color: colors.inkMuted,
    fontWeight: '800',
    fontSize: fontSizes.caption,
  },
  segmentTextActive: {
    color: colors.inkInverse,
  },
  ledgerRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceLight,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSoft,
    alignItems: 'flex-start',
  },
  ledgerRowUrgent: {
    backgroundColor: '#fff2ef',
  },
  statusRail: {
    width: 6,
    borderRadius: radii.pill,
    backgroundColor: colors.statusIssued,
    alignSelf: 'stretch',
  },
  statusRailUrgent: {
    backgroundColor: colors.statusOverdue,
  },
  ledgerTextWrap: {
    flex: 1,
    minWidth: 0,
    gap: spacing.xxs,
  },
  ledgerMono: {
    color: colors.inkMuted,
    fontSize: fontSizes.caption,
    fontFamily: typography.mono,
  },
  ledgerTitle: {
    color: colors.inkPrimary,
    fontSize: fontSizes.bodyLarge,
    fontWeight: '800',
    fontFamily: typography.display,
  },
  ledgerSubtitle: {
    color: colors.inkMuted,
    fontSize: fontSizes.label,
    fontFamily: typography.body,
  },
  ledgerRight: {
    alignItems: 'flex-end',
    gap: spacing.xxs,
    minWidth: 92,
  },
  ledgerAmount: {
    color: colors.inkPrimary,
    fontSize: fontSizes.bodyLarge,
    fontWeight: '900',
    fontFamily: typography.mono,
  },
  ledgerRightNote: {
    color: colors.inkMuted,
    fontSize: fontSizes.caption,
  },
  customerCardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  customerCardTitle: {
    color: colors.inkPrimary,
    fontSize: fontSizes.bodyLarge,
    fontWeight: '900',
    fontFamily: typography.display,
  },
  customerCardMeta: {
    color: colors.inkMuted,
    fontSize: fontSizes.caption,
  },
  customerCardStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  customerCardStatLabel: {
    color: colors.inkMuted,
    fontSize: fontSizes.caption,
  },
  customerCardStatValue: {
    color: colors.inkPrimary,
    fontSize: fontSizes.bodyLarge,
    fontWeight: '800',
    fontFamily: typography.mono,
  },
  bottomActionBar: {
    gap: spacing.sm,
    borderRadius: radii.lg,
    backgroundColor: colors.backgroundElevated,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.borderSoft,
  },
  totalsDock: {
    gap: spacing.sm,
  },
  totalsDockRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  totalsDockLabel: {
    color: '#bcb6c2',
    fontSize: fontSizes.caption,
  },
  totalsDockValue: {
    color: colors.inkInverse,
    fontSize: 26,
    fontWeight: '900',
    fontFamily: typography.mono,
  },
  totalsDockMeta: {
    color: colors.accentLime,
    fontSize: fontSizes.body,
    fontWeight: '800',
    fontFamily: typography.mono,
  },
  totalsDockNote: {
    color: '#cfc9d4',
    fontSize: fontSizes.caption,
    lineHeight: 18,
  },
  emptyCard: {
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  emptyTitle: {
    color: colors.inkPrimary,
    fontSize: fontSizes.bodyLarge,
    fontWeight: '900',
    fontFamily: typography.display,
  },
  emptyDescription: {
    color: colors.inkMuted,
    lineHeight: 22,
  },
  metricCard: {
    backgroundColor: '#fff4dd',
  },
  metricCardTeal: {
    backgroundColor: '#e6faf5',
  },
  metricLabel: {
    color: colors.inkMuted,
    fontSize: fontSizes.caption,
  },
  metricValue: {
    color: colors.inkPrimary,
    fontSize: 26,
    fontWeight: '900',
    fontFamily: typography.mono,
  },
  floatingButton: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.xxl,
    backgroundColor: colors.accentSaffron,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radii.pill,
    ...shadows.hero,
  },
  floatingButtonText: {
    color: colors.inkPrimary,
    fontWeight: '900',
    fontSize: fontSizes.body,
  },
  stepRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  stepDot: {
    height: 6,
    flex: 1,
    borderRadius: radii.pill,
    backgroundColor: colors.borderSoft,
  },
  stepDotActive: {
    backgroundColor: colors.accentLime,
  },
  divider: {
    height: 1,
    backgroundColor: colors.borderSoft,
  },
  loadingScreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.md,
  },
  loadingText: {
    color: colors.inkMuted,
    fontSize: fontSizes.body,
  },
  pressableDim: {
    opacity: 0.96,
  },
});
