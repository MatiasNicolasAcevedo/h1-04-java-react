import colors from 'tailwindcss/colors';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./public/index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      backgroundImage: {
        pattern: "url('/img/pattern.webp')",
      },
      fontFamily: {
        // Titles of the public pages (landing and /download); the app uses the font of the system
        display: ['"Josefin Sans Variable"', 'system-ui', 'sans-serif'],
      },
      colors: {
        // Public pages: the colors of the original landing, darkened where they carry text
        landing: {
          peach: '#FCEADE',
          violet: { DEFAULT: '#6F4FA3', dark: '#573C85' },
          coral: '#B3283F',
          teal: '#0B6668',
        },
        primary: '#EA526F',
        secondary: '#25CED1',
        secondaryDark: '#1E999B',
        orangeColor: '#FF8A5B',
        orangeTransparent: '#FCEADE26',
        // Main blue: buttons, links and the chosen option. Readable over white and with white text on it
        brand: { DEFAULT: '#0077B8', dark: '#005F94', soft: '#D9F2FF' },
        // DEFAULT keeps the color of the logo without losing the scale of Tailwind (gray-300, purple-300...)
        gray: { ...colors.gray, DEFAULT: '#5A5555' },
        beigeColor: '#FCEADE',
        blueColor: '#2196f3',
        blueColorClear: '#009FF5',
        blueTransparent: '#0087D026',
        blackClear: '#1A1A1A',
        purple: { ...colors.purple, DEFAULT: '#5C4282' },
        purpleClear: '#8163B0',
        purpleTransparent: '#8163B01A'
      },
    },
  },
  plugins: [],
};
