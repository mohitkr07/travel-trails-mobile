import { Colors, Radius, Shadows, Spacing } from "@/constants/Theme";
import { Typography } from "@/constants/typography";
import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
} from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  FadeInUp,
  FadeOutUp,
  Layout,
} from "react-native-reanimated";

type ToastVariant = "success" | "error" | "info" | "warning";

interface ToastMessage {
  id: string;
  variant: ToastVariant;
  title: string;
  message?: string;
}

interface ToastContextType {
  show: (variant: ToastVariant, title: string, message?: string) => void;
  success: (title: string, message?: string) => void;
  error: (title: string, message?: string) => void;
  info: (title: string, message?: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}

const variantConfig: Record<
  ToastVariant,
  { bg: string; border: string; icon: string }
> = {
  success: { bg: Colors.successLight, border: Colors.success, icon: "✓" },
  error: { bg: Colors.errorLight, border: Colors.error, icon: "✕" },
  info: { bg: Colors.infoLight, border: Colors.info, icon: "ℹ" },
  warning: { bg: Colors.warningLight, border: Colors.warning, icon: "⚠" },
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const counterRef = useRef(0);
  const insets = useSafeAreaInsets();

  const show = useCallback(
    (variant: ToastVariant, title: string, message?: string) => {
      const id = `toast-${++counterRef.current}`;
      setToasts((prev) => [...prev, { id, variant, title, message }]);

      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    },
    []
  );

  const success = useCallback(
    (title: string, message?: string) => show("success", title, message),
    [show]
  );
  const error = useCallback(
    (title: string, message?: string) => show("error", title, message),
    [show]
  );
  const info = useCallback(
    (title: string, message?: string) => show("info", title, message),
    [show]
  );

  return (
    <ToastContext.Provider value={{ show, success, error, info }}>
      {children}
      <View
        style={[styles.container, { top: insets.top + Spacing.sm }]}
        pointerEvents="none"
      >
        {toasts.map((toast) => {
          const config = variantConfig[toast.variant];
          return (
            <Animated.View
              key={toast.id}
              entering={FadeInUp.springify().damping(15)}
              exiting={FadeOutUp.duration(200)}
              layout={Layout.springify()}
              style={[
                styles.toast,
                {
                  backgroundColor: config.bg,
                  borderLeftColor: config.border,
                },
              ]}
            >
              <Text style={styles.icon}>{config.icon}</Text>
              <View style={styles.textContainer}>
                <Text style={[Typography.captionMedium, { color: Colors.slate900 }]}>
                  {toast.title}
                </Text>
                {toast.message && (
                  <Text
                    style={[Typography.caption, { color: Colors.slate600 }]}
                    numberOfLines={2}
                  >
                    {toast.message}
                  </Text>
                )}
              </View>
            </Animated.View>
          );
        })}
      </View>
    </ToastContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: Spacing.lg,
    right: Spacing.lg,
    zIndex: 9999,
    gap: Spacing.sm,
  },
  toast: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: Radius.md,
    borderLeftWidth: 4,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    ...Shadows.lg,
  },
  icon: {
    fontSize: 16,
    marginRight: Spacing.md,
  },
  textContainer: {
    flex: 1,
  },
});
