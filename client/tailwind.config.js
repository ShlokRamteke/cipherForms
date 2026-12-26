/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                paper: {
                    DEFAULT: '#f5f5f0',
                    light: '#fcfcf9',
                    tint: '#f9f9f5',
                },
                ink: {
                    DEFAULT: '#1a1a1a',
                    hover: '#333333',
                    muted: '#4a4a4a',
                    subtle: '#64748b',
                    border: '#1a1a1a',
                },
                protocol: {
                    amber: '#d97706',
                    'amber-light': '#fef3c7',
                },
            },
            boxShadow: {
                'hard-1': '1px 1px 0px 0px #000000',
                'hard-2': '2px 2px 0px 0px #1a1a1a',
                'hard-4': '4px 4px 0px 0px #1a1a1a',
                'hard-white-1': '1px 1px 0px 0px #ffffff',
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
                crimson: ['"Crimson Pro"', 'Georgia', 'Cambria', 'serif'],
                mono: ['"JetBrains Mono"', '"Liberation Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
            },
        },
    },
    plugins: [
        require('@tailwindcss/typography'),
    ],
}
