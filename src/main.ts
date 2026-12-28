import './style/style.css'
import './style/volume.css'
import './style/leaderboard.css'
import { Application, Assets } from 'pixi.js';
import bundle from './bundle';
import bundle_sound from './bundle_sound';
import { Game } from './game';
import { Howl } from "howler"
import { LoadingElement } from './ui/loadingElement';


async function main() {
    const app = new Application();

    await app.init({ background: '#000', resizeTo: window, antialias: true });
    Assets.init({ manifest: { bundles: [bundle as any] } });
    document.body.appendChild(app.canvas);

    const loading = new LoadingElement(document.body);

    loading.loadingText = "Loading Sounds"
    let soundPromises = new Array<Promise<void>>();
    bundle_sound.assets.forEach((asset) => {
        soundPromises.push(new Promise<void>((resolve, reject) => {
            new Howl({ src: asset.src, preload: true, onload: () => { resolve() } });
        }));
    });

    await Promise.all(soundPromises);

    loading.loadingText = "Loading Assets"
    await Assets.loadBundle("bundle");
    await document.fonts.ready;

    const game = new Game(app);
    game.init();

    loading.destroy();
}

main();
