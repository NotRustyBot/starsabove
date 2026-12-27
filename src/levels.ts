import { Sprite, Texture } from "pixi.js";
import { Constellation, ConstellationData } from "./constellation";
import { game } from "./game";
import hydrus from "./map/hydrus.json";
import chameleon from "./map/chameleon.json";
import crane from "./map/crane.json";
import giraffe from "./map/giraffe.json";
import sails from "./map/sails.json";
import eagle from "./map/eagle.json";
import monster from "./map/monster.json";
import leo from "./map/leo.json";
import gemini from "./map/gemini.json";
import ursa from "./map/ursa.json";
//
import campath from "./map/campath.json";
import { Vector } from "./vector";
import { createEasing } from "./util";


const animateZoom = createEasing({
    "0": 1,
    "0.25": 0.5,
    "0.5": 0.25,
    "0.75": 0.5,
    "1": 1
});

const animateTranslation = createEasing({
    "0": 0,
    "0.25": 0.05,
    "0.5": 0.15,
    "0.6": 0.6,
    "0.8": 0.95,
    "1": 1
});

export type CompletedLevelData = { name: string, score: number, snap: Sprite };

const levels = [
    hydrus,
    chameleon,
    crane,
    giraffe,
    sails,
    eagle,
    monster,
    leo,
    gemini,
    ursa,
]

enum AnimationPhase {
    idle = 0,
    animating = 1
}

export class Levels {
    levelIndex = 0;
    constructor() {
        game.constellation = new Constellation(levels[this.levelIndex] as unknown as ConstellationData);
    }

    completedLevels = new Array<CompletedLevelData>();

    animationTicks = 0;
    animationPhase: AnimationPhase = AnimationPhase.idle;
    oldPos = new Vector();

    cam = new Vector();

    update() {
        this.animationTicks += game.dt;
        const limit = 2;

        let t = this.animationTicks / limit;

        if (this.animationPhase == AnimationPhase.animating) {
            game.skyboxContainer.scale.set(animateZoom(t));
            this.cam.set(Vector.lerp(campath[this.levelIndex - 1], campath[this.levelIndex], animateTranslation(t)));
            if (this.animationTicks > limit) {
                this.animationPhase = AnimationPhase.idle;
                this.animationTicks = 0;
                game.skyboxContainer.scale.set(1);
                this.spawnLevel();
            }
        }

        game.skyboxContainer.x = (-this.cam.x) * game.skyboxContainer.scale.x + game.app.screen.width / 2;
        game.skyboxContainer.y = (-this.cam.y) * game.skyboxContainer.scale.x + game.app.screen.height / 2;
    }

    spawnLevel() {
        game.UI.reset();
        game.constellation = new Constellation(levels[this.levelIndex] as unknown as ConstellationData);
    }

    endLevel() {
        this.levelDone = true;
        game.sound.playSuccess();

        if (this.levelIndex == 1 && !game.nickname) game.UI.showNickQuery(()=>{});

        if (this.levelIndex > 1) {
            game.UI.showLeaderboard("stars-above-chameleon");
        }
    }

    levelDone = false;

    confirmEndLevel() {
        const data: CompletedLevelData = {
            score: game.UI?.score ?? 0,
            name: game.constellation.data.name,
            snap: new Sprite(game.constellation.snapAndClear())
        }

        game.skyboxContainer.addChild(data.snap);
        data.snap.position.set(-game.skyboxContainer.x + game.app.screen.width / 2, -game.skyboxContainer.y + game.app.screen.height / 2)
        data.snap.anchor.set(0.5);
        this.completedLevels.push(data);

        this.levelDone = false;
        this.animationPhase = AnimationPhase.animating;
        this.animationTicks = 0;

        this.levelIndex++;
    }


    retry() {
        game.constellation.destroy(true);
        game.levels.spawnLevel();
        game.UI.reset();
    }

}