import { Container, type Application } from "pixi.js";
import { Random } from "random";
import { Star } from "./star";
export const random = new Random();

export let game: Game;

export class Game {
    app: Application;
    worldContainer = new Container();
    stars = new Array<Star>()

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
        this.stars.push(new Star());
    }


    animationFs = 0
    update() {
        this.gameTime += game.dt;
        this.animationFs += game.dt;

        for (const star of this.stars) {
            star.update();
        }
    }




}