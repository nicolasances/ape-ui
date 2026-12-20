/** @type {import('tailwindcss').Config} */
module.exports = {
    presets: [require('toto-design/tailwind-preset')],
    content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './auth/**/*.{ts,tsx}'],
}
