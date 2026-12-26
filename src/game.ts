import { Container, type Application } from "pixi.js";
import { Random } from "random";
import { Star, StarType } from "./star";
export const random = new Random();
import crane from "./map/crane.json";
import { Vector, Vectorlike } from "./vector";
import { Constellation, ConstellationData } from "./constellation";
import { Pulse } from "./pulse";
import { Score } from "./score";



export let game: Game;

export class Game {
    app: Application;
    worldContainer = new Container();
    constellationContainer = new Container();
    uiContainer = new Container();
    constellation!: Constellation;
    stars = new Set<Star>();
    pulses = new Set<Pulse>();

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

        document.addEventListener("mousemove", (e) => {
            this.mouse.set(e);
            this.constMouse.set(this.mouse).sub(this.constellationContainer);
        });

        document.addEventListener("mouseup", (e) => {
            this.holdingStar?.release();
            this.holdingStar = undefined;
        });
    }

    mouse = new Vector();
    constMouse = new Vector();
    
    holdingStar?: Star;
    score?: Score;

    init() {
        this.score = new Score();
        this.app.stage.addChild(this.worldContainer);
        this.worldContainer.addChild(this.constellationContainer);
        this.worldContainer.addChild(this.uiContainer);

        this.constellation = new Constellation(crane as unknown as ConstellationData);

        new Star({x: -100, y: -100, type: StarType.one});
        new Star({x: -50, y: 50, type: StarType.one});
        new Star({x: 0, y: -50, type: StarType.four});
        new Star({x: 50, y: 0, type: StarType.six});
        new Star({x: 100, y: 100, type: StarType.four});
    }


    animationFs = 0
    update() {
        this.gameTime += game.dt;
        this.animationFs += game.dt;

        this.constellationContainer.position.x = this.app.screen.width / 2;
        this.constellationContainer.position.y = this.app.screen.height / 2;

        for (const star of this.stars) {
            star.update();
        }

        for (const pulse of this.pulses) {
            pulse.update();
        }
    }
}