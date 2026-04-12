type TFontStyle = {
  fontFamily: string;
  fontWeight:
    | "normal"
    | "bold"
    | "100"
    | "200"
    | "300"
    | "400"
    | "500"
    | "600"
    | "700"
    | "800"
    | "900";
};

type TCustomTheme = {
  dark: boolean;
  colors: {
    primary: string;
    primaryLight: string;
    accent: string;
    background: string;
    surface: string;
    card: string;
    text: string;
    textSecondary: string;
    textTertiary: string;
    border: string;
    notification: string;
    inputBackground: string;
    // Legacy compat (used in existing screens)
    textLight0: string;
    textLight1: string;
    backgroundDisabled: string;
    linebreak: string;
    textDisabled: string;
    themeBackground: string;
  };
  fonts: {
    regular: TFontStyle;
    medium: TFontStyle;
    bold: TFontStyle;
    heavy: TFontStyle;
  };
};

type TColors = TCustomTheme["colors"];

export type { TCustomTheme, TFontStyle, TColors };
