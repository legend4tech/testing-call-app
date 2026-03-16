/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
		extend: {
			colors: {
				primary: "#0E0E0E",
				secondary: {
					DEFAULT: "#1288FC",
					100: "#1288FC",
					200: "#0B5297",
				},
				tertiary: {
					DEFAULT: "#ECECEC",
					100: "#ECECEC",
					200: "#B5B5B5", 
				},
				black: {
					DEFAULT: "#000",
					100: "#1E1E2D",
					200: "#232533",
					700: "#1A1A1A",
					800: "#141414",
				},
				gray: {
					100: "#1C1C1C",
					200: "#454545",
					300: 'rgba(0, 0, 0, 0.60)',
					400: '#DADADA',
					500: '#8f8f8f',
					900: '#292929',
				},
			},
			fontFamily: {
				nextralight: ["Nunito-ExtraLight", "sans-serif"],
				nlight: ["Nunito-Light", "sans-serif"],
				nregular: ["Nunito-Regular", "sans-serif"],
				nmedium: ["Nunito-Medium", "sans-serif"],
				nsemibold: ["Nunito-SemiBold", "sans-serif"],
				nbold: ["Nunito-Bold", "sans-serif"],
				nextrabold: ["Nunito-ExtraBold", "sans-serif"],
				nblack: ["Nunito-Black", "sans-serif"],
			},
		},
	},
  plugins: [],
}