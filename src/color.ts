export type HSV = {
    h: number; // 0–360
    s: number; // 0–1
    v: number; // 0–1
};

export class HColor {
    r: number; // 0–1
    g: number; // 0–1
    b: number; // 0–1

    constructor(r = 0, g = 0, b = 0) {
        this.r = r;
        this.g = g;
        this.b = b;
    }

    static fromHex(hex: string): HColor {
        let clean = hex.replace("#", "");
        if (clean.length === 3) {
            clean = clean.replace(/(.)/g, "$1$1");
        }

        const r = parseInt(clean.slice(0, 2), 16) / 255;
        const g = parseInt(clean.slice(2, 4), 16) / 255;
        const b = parseInt(clean.slice(4, 6), 16) / 255;

        return new HColor(r, g, b);
    }

    static Lerp(a: HColor, b: HColor, t: number): HColor {
        return new HColor(
            a.r + (b.r - a.r) * t,
            a.g + (b.g - a.g) * t,
            a.b + (b.b - a.b) * t
        );
    }

    ToHSV(): HSV {
        const { r, g, b } = this;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const delta = max - min;

        let h = 0;
        if (delta !== 0) {
            if (max === r) {
                h = (g - b) / delta;
            } else if (max === g) {
                h = (b - r) / delta + 2;
            } else {
                h = (r - g) / delta + 4;
            }
            h = (h * 60 + 360) % 360;
        }

        const s = max === 0 ? 0 : delta / max;
        const v = max;

        return { h, s, v };
    }
}