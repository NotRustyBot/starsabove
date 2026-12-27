import { Container, Sprite, Text } from "pixi.js";
import { game } from "./game";
import { Vectorlike } from "./vector";
import { asset } from "./util";
import { ScoreElement } from "./ui/scoreElement";
import { createElement } from "./tsxFactory";
import { StarInfoElement } from "./ui/starInfo";
import { Star } from "./star";
import { ConstellationInfo } from "./ui/constellationInfo";
import { Constellation } from "./constellation";
import { NickQueryElement } from "./ui/nickQueryElement";
import { VolumeButton } from "./ui/volumeButton";
import { LeaderboardElement } from "./ui/leaderboardElement";


export class UI {

    particles = new Array<ScoreParticle>();
    container = new Container();
    exploCombatText: Text;
    pirateCombatText: Text;
    score = 0;
    retry: Sprite;
    next: Sprite;

    scoreElement: ScoreElement;
    muteButton: VolumeButton;
    musicButton: VolumeButton;
    starInfoElement: StarInfoElement;
    constellationElement: ConstellationInfo;
    nickQueryElement: NickQueryElement;
    leaderboardElement: LeaderboardElement;

    rootElement: HTMLDivElement;
    constructor() {

        this.rootElement = <div id="root"></div>;
        document.body.appendChild(this.rootElement);
        this.scoreElement = new ScoreElement(this.rootElement)
        this.starInfoElement = new StarInfoElement(this.rootElement)
        this.constellationElement = new ConstellationInfo(this.rootElement)
        this.muteButton = new VolumeButton("sound", this.rootElement);
        this.musicButton = new VolumeButton("music", this.rootElement);
        this.nickQueryElement = new NickQueryElement(this.rootElement);
        this.leaderboardElement = new LeaderboardElement(this.rootElement);

        this.retry = new Sprite(asset("retry"));
        this.next = new Sprite(asset("next"));
        game.uiContainer.addChild(this.retry);
        game.uiContainer.addChild(this.next);
        this.retry.interactive = true;
        this.next.interactive = true;

        this.retry.y = game.app.screen.height - this.retry.height;

        this.next.y = game.app.screen.height - this.next.height;
        this.next.x = game.app.screen.width - this.next.width;

        this.retry.addEventListener("pointerdown", () => {
            game.levels.retry();
        });

        this.next.addEventListener("pointerdown", () => {
            if (game.levels.levelDone) {
                game.levels.confirmEndLevel();
            }
        });



        this.exploCombatText = new Text({ text: "0", style: { fill: 0x9999ff } });
        this.container.addChild(this.exploCombatText);
        game.uiContainer.addChild(this.exploCombatText);
        this.exploCombatText.y = 100;

        this.pirateCombatText = new Text({ text: "0", style: { fill: 0xffaa00 } });
        this.container.addChild(this.pirateCombatText);
        game.uiContainer.addChild(this.pirateCombatText);
        this.pirateCombatText.y = 100;
        this.pirateCombatText.x = 100;


        for (let index = 0; index < 10; index++) {
            this.particles.push({
                age: 0,
                text: new Text({
                    text: "",
                    style: {
                        fill: 0xffffff,
                        stroke: 0x333333,
                    }
                })
            });
            game.worldUiContainer.addChild(this.particles[index].text);
        }
    }

    showMessage(message: {
        text: string,
        position: Vectorlike
        color?: number,
    }) {
        const color = message.color ?? 0xffffff;
        this.scoreElement.score = this.score;
        const particle = this.emitText();
        particle.age = 0;
        particle.text.visible = true;
        particle.text.position.set(message.position.x, message.position.y - 50);
        particle.text.text = message.text
        particle.text.style.fill = color;
    }

    addScore(score: number, sourceInfo?: {
        name?: string,
        color?: number,
        position?: Vectorlike
    }) {
        this.score += score;
        this.scoreElement.score = this.score;
        if (sourceInfo && sourceInfo.position) {
            this.showMessage({ text: `${score} ${sourceInfo.name ?? ""}`, position: sourceInfo.position, color: sourceInfo.color });
        }
    }

    private rollingParticleIndex = 0;
    emitText() {
        this.rollingParticleIndex++;
        this.rollingParticleIndex %= this.particles.length;
        return this.particles[this.rollingParticleIndex];
    }


    showLevelName(constellation: Constellation) {
        this.constellationElement.set(constellation);
    }

    infoClaimToken?: object;
    showStarInfoText(star: Star) {
        this.infoClaimToken = star;
        this.starInfoElement.setInfo(star);
    }

    hideStarInfoText(star: Star) {
        if (star == this.infoClaimToken) {
            this.starInfoElement.hideInfo();
        }
    }

    showNickQuery(cb: (nick: string | undefined) => void) {
        this.nickQueryElement.open(cb);
    }

    async showLeaderboard(level: string) {
        this.leaderboardElement.fetchAndShow(level);
    }

    hideLeaderboard(){
        this.leaderboardElement.hide();
    }

    update() {
        for (const particle of this.particles) {
            if (particle.age < 2) {
                particle.age += game.dt;
                particle.text.y -= 0.5 / (particle.age * 5 + 0.1);
                particle.text.alpha = 1;
                if (particle.age > 1) {
                    particle.text.alpha = 2 - particle.age;
                }
            } else {
                particle.text.visible = false;
            }
        }

        this.starInfoElement.update();
    }

    setCombat(totalExploPower: number, totalPiratePower: number) {
        this.exploCombatText.text = totalExploPower;
        this.pirateCombatText.text = totalPiratePower;
    }

    reset() {
        this.score = 0;
        this.scoreElement.score = this.score;
    }
}

type ScoreParticle = {
    text: Text,
    age: number
}