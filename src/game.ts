import { ColorMatrixFilter, Container, Sprite, TilingSprite, type Application } from "pixi.js";
import { Random } from "random";
import { Star, StarType } from "./star";
import { Vector, Vectorlike } from "./vector";
import { Constellation, ConstellationData } from "./constellation";
import { Pulse } from "./pulse";
import { UI } from "./UI";
import { Levels } from "./levels";
import { SoundManager } from "./soundManager";
import { BonusType } from "./bonus";
import { asset } from "./util";

export const random = new Random();
export let game: Game;

export class Game {
    app: Application;
    worldContainer = new Container();
    constellationContainer = new Container();
    skyboxContainer = new Container();
    bgContainer = new Container();
    worldUiContainer = new Container();
    uiContainer = new Container();
    constellation!: Constellation;
    stars = new Set<Star>();
    pulses = new Set<Pulse>();

    set nickname(value: string | undefined) {
        this._nickname = value;
        if (value) localStorage.setItem("nickname", value!);
    }

    get nickname(): string | undefined {
        return this._nickname;
    }

    private _nickname?: string;

    public get dt(): number {
        return this.app.ticker.deltaMS / 1000;
    }

    gameTime = 0;
    constructor(app: Application) {
        this.app = app;
        game = this;

        app.ticker.add(() => {
            this.update();
            this.draw();
        });

        document.addEventListener("pointermove", (e) => {
            this.mouse.set(e);
            this.constMouse.set(this.mouse).sub(this.constellationContainer);
        });

        document.addEventListener("pointerup", (e) => {
            this.holdingStar?.release();
            this.holdingStar = undefined;
        });


        if (import.meta.env.MODE == "development"){
            document.addEventListener("keydown", (e) => {
                if (e.code == "Space") {
                    game.levels.endLevel();
                    game.levels.confirmEndLevel();
                }
            });
        }

        this.nickname = localStorage.getItem("nickname") ?? undefined;
    }

    mouse = new Vector();
    constMouse = new Vector();

    holdingStar?: Star;
    UI!: UI;
    levels!: Levels;
    sound = new SoundManager();
    bgFilter = new ColorMatrixFilter();

    init() {
        this.UI = new UI();
        this.app.stage.addChild(this.worldContainer);
        this.worldContainer.addChild(this.bgContainer);
        this.bgContainer.addChild(new TilingSprite({ texture: asset("bg"), width: 4000, height: 4000, x: -2000, y: -2000 }));
        this.bgContainer.filters = [this.bgFilter];
        this.worldContainer.addChild(this.skyboxContainer);
        this.worldContainer.addChild(this.constellationContainer);
        this.worldContainer.addChild(this.worldUiContainer);
        this.worldContainer.addChild(this.uiContainer);

        this.levels = new Levels();

        this.startingStars();

        for (let index = 0; index < 0; index++) {
            new Star({ x: -50, y: 50, type: StarType.one, name: "Test " + index });
        }

    }

    startingStars() {
        new Star({ x: -100, y: -100, type: StarType.one, name: "Pearl", bonus: [] });
        new Star({ x: -50, y: 50, type: StarType.one, name: "Ash" });
        new Star({ x: 0, y: -50, type: StarType.four, name: "Twinkle" });
    }


    animationFs = 0
    hintLevel = 0;
    update() {
        this.gameTime += game.dt;
        this.animationFs += game.dt;

        this.constellationContainer.x = this.app.screen.width / 2;
        this.constellationContainer.y = this.app.screen.height / 2;
        this.worldUiContainer.x = this.constellationContainer.x;
        this.worldUiContainer.y = this.constellationContainer.y;

        for (const star of this.stars) {
            star.update();
        }

        for (const pulse of this.pulses) {
            pulse.update();
        }

        this.levels.update();
        this.UI.update();
        this.sound.update();
    }

    draw() {
        this.constellation?.draw();
    }
}