
/**
 * Converts a HEX color to HSL and applies it globally to the CSS variables.
 * This instantly changes the theme of the entire Shadcn UI & Tailwind app.
 */
export const applyGlobalTheme = (hexColor) => {
    if (!hexColor) return;

    // 1. Convert Hex to RGB
    let r = 0, g = 0, b = 0;
    if (hexColor.length === 4) {
        r = parseInt(hexColor[1] + hexColor[1], 16);
        g = parseInt(hexColor[2] + hexColor[2], 16);
        b = parseInt(hexColor[3] + hexColor[3], 16);
    } else if (hexColor.length === 7) {
        r = parseInt(hexColor.substring(1, 3), 16);
        g = parseInt(hexColor.substring(3, 5), 16);
        b = parseInt(hexColor.substring(5, 7), 16);
    }

    // 2. Convert RGB to HSL
    r /= 255; g /= 255; b /= 255;
    let cmin = Math.min(r, g, b),
        cmax = Math.max(r, g, b),
        delta = cmax - cmin,
        h = 0, s = 0, l = 0;

    if (delta === 0) h = 0;
    else if (cmax === r) h = ((g - b) / delta) % 6;
    else if (cmax === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;

    h = Math.round(h * 60);
    if (h < 0) h += 360;

    l = (cmax + cmin) / 2;
    s = delta === 0 ? 0 : delta / (1 - Math.abs(2 * l - 1));
    s = +(s * 100).toFixed(1);
    l = +(l * 100).toFixed(1);

    // 3. Inject into the DOM (Shadcn expects values without 'hsl()' wrapper)
    document.documentElement.style.setProperty('--primary', `${h} ${s}% ${l}%`);
};