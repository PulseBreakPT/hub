// Shared menu palette; opacity modifiers remain supported by Tailwind.
const role = name => ({ opacityValue } = {}) => opacityValue == null ? 'var(--' + name + ')' : 'color-mix(in srgb, var(--' + name + ') calc(' + opacityValue + ' * 100%), transparent)';
/** @type {import('tailwindcss').Config} */
module.exports = {
    // `overline` is a Tailwind utility; without this an app's own eyebrow-label class draws a line above the text.
    blocklist: ["overline"],
    darkMode: ["class"],
    content: [
    "./src/**/*.{js,jsx,ts,tsx}",
    "./public/index.html"
  ],
  theme: {
    extend: {
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)'
      },
      colors: {
        background: role('ui-bg'),
        foreground: role('ui-text'),
        card: {
          DEFAULT: role('ui-panel'),
          foreground: role('ui-text')
        },
        popover: {
          DEFAULT: role('ui-bg'),
          foreground: role('ui-text')
        },
        primary: {
          DEFAULT: role('ui-accent'),
          foreground: role('ui-on-accent')
        },
        secondary: {
          DEFAULT: role('ui-raised'),
          foreground: role('ui-text')
        },
        muted: {
          DEFAULT: role('ui-panel'),
          foreground: role('ui-muted')
        },
        accent: {
          DEFAULT: role('ui-hover'),
          foreground: role('ui-title')
        },
        destructive: {
          DEFAULT: role('coral'),
          foreground: role('navy')
        },
        border: role('ui-border'),
        input: role('ui-control-border'),
        ring: role('ui-accent'),
        chart: {
          '1': 'hsl(var(--chart-1))',
          '2': 'hsl(var(--chart-2))',
          '3': 'hsl(var(--chart-3))',
          '4': 'hsl(var(--chart-4))',
          '5': 'hsl(var(--chart-5))'
        }
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: '0'
          },
          to: {
            height: 'var(--radix-accordion-content-height)'
          }
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)'
          },
          to: {
            height: '0'
          }
        }
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out'
      }
    }
  },
  plugins: [require("tailwindcss-animate")],
};