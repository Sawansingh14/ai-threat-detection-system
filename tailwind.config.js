/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      animation: {
        'matrix-rain': 'matrix 10s linear infinite',
        'violent-glitch': 'violentGlitch 0.3s ease-in-out infinite',
        'pulse-fast': 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'button-glitch': 'glitch 0.2s ease-in-out infinite',
      },
      keyframes: {
        matrix: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        violentGlitch: {
          '0%, 100%': { transform: 'translate(0, 0) skew(0deg)', opacity: '1' },
          '10%': { transform: 'translate(-5px, 2px) skew(5deg)', opacity: '0.9' },
          '20%': { transform: 'translate(5px, -2px) skew(-5deg)', opacity: '0.8', border: '1px solid #ff0000' },
          '30%': { transform: 'translate(-3px, -5px) skew(0deg)', filter: 'hue-rotate(90deg)' },
          '40%': { transform: 'translate(10px, 5px) skew(10deg)', opacity: '0.7' },
          '50%': { transform: 'translate(-10px, -5px) skew(-10deg)', filter: 'hue-rotate(180deg)', border: '1px solid #00ffff' },
          '60%': { transform: 'translate(2px, 8px) skew(0deg)', opacity: '0.9' },
          '70%': { transform: 'translate(-8px, -2px) skew(-5deg)', opacity: '0.8', filter: 'blur(1px)' },
          '80%': { transform: 'translate(5px, 5px) skew(5deg)', opacity: '0.7' },
          '90%': { transform: 'translate(-2px, -8px) skew(0deg)', opacity: '0.9' },
        },
      },
    },
  },
  plugins: [],
}