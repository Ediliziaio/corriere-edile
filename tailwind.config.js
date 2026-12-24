/** @type {import('tailwindcss').Config} */
module.exports = {
  // Sul telefono un tocco non deve lasciare il titolo sottolineato
  future: { hoverOnlyWhenSupported: true },
  darkMode: ["class"],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // Brand Corriere Edile: navy #16345C + oro/ocra #F0A81C (dai colori del logo)
      colors: {
        navy: {
          DEFAULT: "#16345C",
          50: "#EEF3F9",
          100: "#D8E3F0",
          200: "#B3C6DF",
          600: "#1D4276",
          700: "#16345C",
          800: "#122A4B",
          900: "#0D1F37",
        },
        gold: {
          DEFAULT: "#F0A81C",
          50: "#FEF6E4",
          100: "#FDECC4",
          500: "#F0A81C",
          600: "#D18E0A",
        },
        // Inchiostri e fili della pagina, ocra leggibile come testo
        ink: { DEFAULT: "#0F1E33", 2: "#44526A", 3: "#5F6C80" },
        filo: { DEFAULT: "#D5DBE4", 2: "#B9C3D1" },
        ocra: { DEFAULT: "#F0A81C", testo: "#8A5600", carta: "#FFF7E4" },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      fontFamily: {
        // Serif stretto per i titoli, sans per testo e interfaccia (next/font CSS variables)
        serif: ["var(--font-serif)", '"Roboto Serif"', "Georgia", "serif"],
        sans: ["var(--font-sans)", '"Source Sans 3"', "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        // Angoli da foglio stampato: niente schede arrotondate
        DEFAULT: "2px",
        xl: "2px",
        lg: "2px",
        md: "2px",
        sm: "1px",
        xs: "1px",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
}