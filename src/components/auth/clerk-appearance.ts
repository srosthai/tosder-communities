const baseElements = {
  rootBox: "w-full",
  socialButtons: "gap-3",
  socialButtonsBlockButton:
    "!h-11 rounded-xl border-border bg-card text-foreground hover:bg-muted",
  socialButtonsBlockButtonText: "text-sm font-medium text-foreground",
  dividerRow: "gap-3",
  dividerText: "text-xs text-muted-foreground",
  dividerLine: "bg-border",
};

const lightElements = {
  ...baseElements,
  cardBox:
    "w-full overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-[0_32px_80px_-52px_rgba(24,37,29,0.5)]",
  card: "bg-card shadow-none",
  headerTitle:
    "font-heading text-[1.45rem] font-semibold tracking-[-0.04em] text-foreground",
  headerSubtitle: "text-sm leading-6 text-muted-foreground",
  formFieldLabel: "text-xs font-medium text-muted-foreground",
  formFieldInput:
    "!h-11 rounded-xl border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/25",
  formButtonPrimary:
    "!h-11 rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90",
  footer: "bg-secondary/70",
  footerActionText: "text-xs text-muted-foreground",
  footerActionLink:
    "text-xs font-semibold text-foreground hover:text-primary",
  identityPreviewEditButton: "text-foreground",
  formResendCodeLink: "text-foreground",
  otpCodeFieldInput: "border-border bg-background text-foreground",
  alertText: "text-destructive",
  formFieldErrorText: "text-destructive",
};

const darkElements = {
  ...baseElements,
  cardBox:
    "w-full overflow-hidden rounded-[1.5rem] border border-border bg-card shadow-[0_32px_80px_-52px_rgba(0,0,0,0.75)]",
  card: "bg-card shadow-none",
  headerTitle:
    "font-heading text-[1.45rem] font-semibold tracking-[-0.04em] text-foreground",
  headerSubtitle: "text-sm leading-6 text-muted-foreground",
  formFieldLabel: "text-xs font-medium text-muted-foreground",
  formFieldInput:
    "!h-11 rounded-xl border-input bg-background text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/25",
  formButtonPrimary:
    "!h-11 rounded-xl bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90",
  footer: "bg-secondary/50",
  footerActionText: "text-xs text-muted-foreground",
  footerActionLink:
    "text-xs font-semibold text-foreground hover:text-primary",
  identityPreviewEditButton: "text-foreground",
  formResendCodeLink: "text-foreground",
  otpCodeFieldInput: "border-input bg-background text-foreground",
  alertText: "text-destructive",
  formFieldErrorText: "text-destructive",
};

export const clerkAppearance = {
  variables: {
    colorPrimary: "#18251D",
    colorBackground: "#FFFFFF",
    colorText: "#18251D",
    colorTextSecondary: "#5F685C",
    colorInputBackground: "#FFFFFF",
    colorInputText: "#18251D",
    borderRadius: "1rem",
    fontFamily: "var(--font-geist-sans)",
  },
  elements: lightElements,
};

export const clerkAppearanceDark = {
  variables: {
    colorPrimary: "#C5F36B",
    colorBackground: "#18251D",
    colorText: "#F5F5EF",
    colorTextSecondary: "#A3B2A6",
    colorInputBackground: "#101A15",
    colorInputText: "#F5F5EF",
    colorDanger: "#E76B6B",
    borderRadius: "1rem",
    fontFamily: "var(--font-geist-sans)",
  },
  elements: darkElements,
};

export function getClerkAppearance(mode: "light" | "dark") {
  return mode === "dark" ? clerkAppearanceDark : clerkAppearance;
}
