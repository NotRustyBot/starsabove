import './style/style.css'
import './style/volume.css'
import './style/leaderboard.css'
import { Application, Assets } from 'pixi.js';
import bundle from './bundle';
import bundle_sound from './bundle_sound';
import { Game } from './game';
import { Howl } from "howler"


async function main() {
    const app = new Application();
    await app.init({ background: '#000', resizeTo: window, antialias: true });
    Assets.init({ manifest: { bundles: [bundle as any] } });

    bundle_sound.assets.forEach((asset) => {
        new Howl({ src: asset.src, preload: true });
    });

    await Assets.loadBundle("bundle");
    await document.fonts.ready;

    document.body.appendChild(app.canvas);
    const game = new Game(app);
    game.init();
}

main();
