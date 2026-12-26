import { Container, type Application } from "pixi.js";
import { Random } from "random";
import { Star } from "./star";
export const random = new Random();
import hydrus from "./map/hydrus.json"
import { Vectorlike } from "./vector";



export let game: Game;

export class Game {
    app: Application;
    worldContainer = new Container();
    constellationContainer = new Container();
    stars = new Set<Star>()

    public get dt(): number {
        return this.app.ticker.deltaMS / 1000;
    }

    gameTime = 0;
    constructor(app: Application) {
        this.app = app;
        game = this;

        app.ticker.add(() => {
            this.update();
        });

    }

    init() {
        this.app.stage.addChild(this.worldContainer);
        this.worldContainer.addChild(this.constellationContainer);
        for (const label in hydrus.nodes) {
            const star = hydrus.nodes[label as keyof typeof hydrus.nodes] as Vectorlike;
            this.stars.add(new Star(star))
        }
    }


    animationFs = 0
    update() {
        this.gameTime += game.dt;
        this.animationFs += game.dt;

        this.constellationContainer.position.x = this.app.screen.width/2;
        this.constellationContainer.position.y = this.app.screen.height/2;

        for (const star of this.stars) {
            star.update();
        }
    }
}