import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./src/pages/**/*.{js,ts,jsx,tsx,mdx}','./src/components/**/*.{js,ts,jsx,tsx,mdx}','./src/app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: { extend: {
    colors: {
      tenant: 'var(--tenant-color)', 'tenant-light': 'var(--tenant-color-light)', 'tenant-dark': 'var(--tenant-color-dark)',
      petrol: {50:'#eef5f2',100:'#d7e9e1',600:'#14604e',700:'#0e4f40',800:'#0b3d32',900:'#082e26',950:'#05211b'},
      sand: {50:'#faf7f1',100:'#f4efe4',200:'#e9dfc9'},
      copper: {50:'#fbf3ea',100:'#f5e2cd',500:'#c97b2d',600:'#b0681f',700:'#8f5518'},
      ink: '#1c2420',
    },
    fontFamily: { sans: ['Inter','"Noto Sans Arabic"','system-ui','-apple-system','"Segoe UI"','sans-serif'] },
    boxShadow: { card:'0 1px 2px rgba(28,36,32,.06), 0 4px 16px -6px rgba(28,36,32,.12)', lift:'0 2px 4px rgba(28,36,32,.06), 0 16px 32px -12px rgba(28,36,32,.22)' },
    animation: { 'fade-in':'fadeIn 0.25s ease-out', 'slide-up':'slideUp 0.3s ease-out' },
    keyframes: { fadeIn:{'0%':{opacity:'0'},'100%':{opacity:'1'}}, slideUp:{'0%':{opacity:'0',transform:'translateY(12px)'},'100%':{opacity:'1',transform:'translateY(0)'}} },
  }},
  plugins: [],
};
export default config;
