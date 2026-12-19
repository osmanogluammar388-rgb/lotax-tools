/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}',
  ],
  // Tailwind'in sadece .astro, .html, .js dosyalarına bakmasını söyleyelim
  // React dosyalarımızı (tsx) tarama dışı bırakalım
  safelist: [],
  theme: {
    extend: {},
  },
  plugins: [],
}
