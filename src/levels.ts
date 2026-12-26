import { Sprite, Texture } from "pixi.js";
import { Constellation, ConstellationData } from "./constellation";
import { game } from "./game";
import hydrus from "./map/hydrus.json";
import chameleon from "./map/chameleon.json";
import crane from "./map/crane.json";
import giraffe from "./map/giraffe.json";
//
import campath from "./map/campath.json";
import { Vector } from "./vector";


export type CompletedLevelData = { name: string, score: number, snap: Sprite };

const levels = [
    hydrus,
    chameleon,
    crane,
    giraffe,
]

enum AnimationPhase {
    idle = 0,
    zoomout = 1,
    slide = 2,
    zoomin = 3,
}

export class Levels {
    levelIndex = 0;
    constructor() {
        game.constellation = new Constellation(levels[this.levelIndex] as unknown as ConstellationData);
    }

    completedLevels = new Array<CompletedLevelData>();

    animateSkybox = 0;
    animationPhase: AnimationPhase = AnimationPhase.idle;
    oldPos = new Vector();

    update() {
        this.animateSkybox += game.dt;
        if (this.animationPhase == AnimationPhase.zoomout) {
            this.completedLevels[this.completedLevels.length - 1].snap.scale.set(1 - this.animateSkybox / 3);
            if (this.animateSkybox > 2) {
                this.animationPhase = AnimationPhase.slide;
                this.completedLevels[this.completedLevels.length - 1].snap.scale.set(1 - 2 / 3);
                this.levelIndex++;
                this.animateSkybox = 0;
                this.oldPos.set(-game.skyboxContainer.x, -game.skyboxContainer.y);
            }
        } else if (this.animationPhase == AnimationPhase.slide) {
            const limit = 3
            const v = Vector.lerp(this.oldPos, campath[this.levelIndex], this.animateSkybox / limit);
            game.skyboxContainer.position.set(-v.x, -v.y);
            if (this.animateSkybox > limit) {
                this.animationPhase = AnimationPhase.idle;
                this.animateSkybox = 0;
                this.spawnLevel();

            }
        }
    }

    spawnLevel() {
        game.constellation = new Constellation(levels[this.levelIndex] as unknown as ConstellationData);
    }

    endLevel() {
        const data: CompletedLevelData = {
            score: game.score?.score ?? 0,
            name: game.constellation.data.name,
            snap: new Sprite(game.constellation.snapAndClear())
        }

        game.score.reset();

        game.skyboxContainer.addChild(data.snap);
        data.snap.position.set(-game.skyboxContainer.x + game.app.screen.width / 2, -game.skyboxContainer.y + game.app.screen.height / 2)
        data.snap.anchor.set(0.5);
        this.completedLevels.push(data);

        this.animationPhase = AnimationPhase.zoomout;
        this.animateSkybox = 0;
    }
}