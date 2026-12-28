import { ColorMatrixFilter, Sprite, Texture } from "pixi.js";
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
import { HColor, HSV } from "./color";
import { LeaderboardService } from "./leaderboard";


const animateZoom = createEasing({
    "0": 1,
    "0.25": 0.5,
    "0.5": 0.25,
    "0.75": 0.5,
    "1": 1
});

const mapZoom = createEasing({
    "0": 1,
    "0.5": 0.5,
    "1": 0.25,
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
    animating = 1,
    lookAtMap = 2,
    lookingAtMap = 3,
    lookAtLevel = 4
}

export class Levels {
    levelIndex = 0;
    constructor() {
        this.spawnLevel();
    }

    completedLevels = new Array<CompletedLevelData>();

    animationTicks = 0;
    animationPhase: AnimationPhase = AnimationPhase.idle;
    oldPos = new Vector();

    cam = new Vector();
    previousCam = new Vector();

    lastColor = new HColor();
    nextColor = new HColor();


    update() {
        this.animationTicks += game.dt;
        const limit = 2;

        let t = this.animationTicks / limit;


        if (this.animationPhase == AnimationPhase.animating) {

            const hsv = HColor.Lerp(this.lastColor, this.nextColor, t);
            this.setBGColor(hsv.ToHSV());

            game.skyboxContainer.scale.set(animateZoom(t));
            game.bgContainer.scale.set(animateZoom(t) * 0.7 + 0.8);
            this.cam.set(Vector.lerp(this.previousCam, campath[this.levelIndex], animateTranslation(t)));
            if (this.animationTicks > limit) {
                this.previousCam.set(campath[this.levelIndex]);
                this.animationPhase = AnimationPhase.idle;
                this.animationTicks = 0;
                game.skyboxContainer.scale.set(1);
                this.spawnLevel();
            }
        }

        if (this.animationPhase == AnimationPhase.lookAtMap) {
            const voidColor = HColor.fromHex("#5555ff");

            const hsv = HColor.Lerp(this.lastColor, voidColor, t);
            this.setBGColor(hsv.ToHSV());

            game.skyboxContainer.scale.set(mapZoom(t));
            game.bgContainer.scale.set(mapZoom(t) * 0.7 + 0.8);
            this.cam.set(Vector.lerp(this.previousCam, { x: 0, y: 0 }, animateTranslation(t)));

            if (this.animationTicks > limit) {
                this.previousCam.set({ x: 0, y: 0 });
                this.animationPhase = AnimationPhase.lookingAtMap;
                this.animationTicks = 0;
                this.lastColor = voidColor;
                game.UI.hideLevelName();
            }
        }

        if (this.animationPhase == AnimationPhase.lookAtLevel) {
            const hsv = HColor.Lerp(this.lastColor, this.nextColor, t);
            this.setBGColor(hsv.ToHSV());

            game.skyboxContainer.scale.set(mapZoom(1 - t));
            game.bgContainer.scale.set(mapZoom(1 - t) * 0.7 + 0.8);
            this.cam.set(Vector.lerp(this.previousCam, campath[this.levelIndex], animateTranslation(t)));
            if (this.animationTicks > limit) {
                this.previousCam.set(campath[this.levelIndex]);
                this.animationPhase = AnimationPhase.idle;
                this.animationTicks = 0;
                game.skyboxContainer.scale.set(1);
                this.spawnLevel();
            }
        }

        game.skyboxContainer.x = (-this.cam.x) * game.skyboxContainer.scale.x + game.app.screen.width / 2;
        game.skyboxContainer.y = (-this.cam.y) * game.skyboxContainer.scale.x + game.app.screen.height / 2;

        game.bgContainer.x = (-this.cam.x * 0.2) * game.bgContainer.scale.x + game.app.screen.width / 2;
        game.bgContainer.y = (-this.cam.y * 0.2) * game.bgContainer.scale.x + game.app.screen.height / 2;
    }

    setBGColor(hsv: HSV) {
        game.bgFilter.hue(hsv.h - 220, false); // offset by 220 to counter the default bg hue
        game.bgFilter.saturate(hsv.s * 1, true);
        game.bgFilter.brightness(hsv.v, true);
        game.bgContainer.filters = [game.bgFilter];
    }

    spawnLevel() {
        game.UI.reset();
        game.constellation = new Constellation(levels[this.levelIndex] as unknown as ConstellationData);
        game.UI.rootElement.style.setProperty("--constellation-color", `${game.constellation.color}`);
        this.lastColor = HColor.fromHex(game.constellation.color);
        this.setBGColor(this.lastColor.ToHSV());
        game.UI.hideNext();

        if (this.levelIndex == 0 && game.hintLevel == 0) {
            game.UI.tutorialElement.begin();
            game.hintLevel = 1;
        }
    }

    endLevel() {
        this.levelDone = true;
        game.sound.playSuccess();
        let board = "stars-above-" + (levels[this.levelIndex].name).toLowerCase().replaceAll(" ", "-");

        if (this.levelIndex == 1 && !game.nickname) {
            game.UI.showLeaderboard(board)
            game.UI.showNickQuery((nick) => {
                if (nick) {
                    LeaderboardService.postScore(game.UI.score, nick, board).then(() => {
                        game.UI.showLeaderboard(board);
                    });
                }
            });
        }

        game.UI.showNext();

        if (this.levelIndex > 1 || (this.levelIndex == 1 && game.nickname)) {
            if (game.nickname) {
                LeaderboardService.postScore(game.UI.score, game.nickname, board).then(() => {
                    game.UI.showLeaderboard(board);
                });
            } else {
                game.UI.showLeaderboard(board);
            }
        }
    }

    levelDone = false;

    confirmEndLevel() {
        game.UI.hideLeaderboard();
        if (this.animationPhase == AnimationPhase.lookingAtMap) {
            this.animationPhase = AnimationPhase.lookAtLevel;
            this.animationTicks = 0;
            this.levelIndex = 0;

            for (const star of game.stars) {
                star.destroy();
            }

            game.startingStars();

            return;
        }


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
        if (this.levelIndex == 9) {
            this.animationPhase = AnimationPhase.lookAtMap;
            this.animationTicks = 0;
            game.UI.showEnd();
        } else {
            this.levelIndex++;
            this.animationPhase = AnimationPhase.animating;
            this.animationTicks = 0;
        }

        this.nextColor = HColor.fromHex((levels[this.levelIndex] as unknown as ConstellationData).color ?? "#ffffff");
        game.UI.hideNext();

        game.UI.hideLevelName();
    }


    retry() {
        game.constellation.destroy(true);
        game.levels.spawnLevel();
        game.UI.reset();
    }

}