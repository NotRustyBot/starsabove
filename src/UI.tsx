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
import { CornerButton } from "./ui/cornerButton";
import { TutorialElement } from "./ui/tutorialElement";


export class UI {

    particles = new Array<ScoreParticle>();
    container = new Container();
    score = 0;

    scoreElement: ScoreElement;
    muteButton: VolumeButton;
    musicButton: VolumeButton;
    starInfoElement: StarInfoElement;
    constellationElement: ConstellationInfo;
    nickQueryElement: NickQueryElement;
    leaderboardElement: LeaderboardElement;
    tutorialElement: TutorialElement;
    continueButton: CornerButton;
    restartButton: CornerButton;
    highlightNext: HTMLDivElement;
    highlightStars: HTMLDivElement;
    thanksForPlaying: HTMLDivElement;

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
        this.tutorialElement = new TutorialElement(this.rootElement);
        this.highlightNext = <div class="highlight-next transparent"></div>
        this.rootElement.appendChild(this.highlightNext);

        this.highlightStars = <div class="highlight-stars"></div>
        this.rootElement.appendChild(this.highlightStars);

        this.thanksForPlaying = <div class="frosted-panel end-screen transparent">
            <h1>Thanks for playing!</h1>
            You completed all the constellations.<br />
            Can you beat a high score?
            <button class="preselect" onclick={() => { game.levels.confirmEndLevel(); this.hideEnd(); }}>Play Again</button>
        </div>
        this.rootElement.appendChild(this.thanksForPlaying);


        this.restartButton = new CornerButton("restart-button", this.rootElement);
        this.continueButton = new CornerButton("continue-button", this.rootElement);
        this.hideNext();
        this.restartButton.element.addEventListener("pointerdown", () => {
            game.levels.retry();
        });

        this.continueButton.element.addEventListener("pointerdown", () => {
            if (game.levels.levelDone) {
                game.levels.confirmEndLevel();
            }
        });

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
        game.UI.constellationElement.element.classList.remove("transparent");
    }

    hideLevelName() {
        game.UI.constellationElement.element.classList.add("transparent");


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

    hideLeaderboard() {
        this.leaderboardElement.hide();
    }

    showNext() {
        this.continueButton.element.classList.remove("transparent");
        this.highlightNext.classList.remove("transparent");
    }
    hideNext() {
        this.continueButton.element.classList.add("transparent");
        this.highlightNext.classList.add("transparent");
    }

    showEnd() {
        this.thanksForPlaying.classList.remove("transparent");
        this.restartButton.element.classList.add("transparent");
    }
    hideEnd() {
        this.thanksForPlaying.classList.add("transparent");
        this.restartButton.element.classList.remove("transparent");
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

    reset() {
        this.score = 0;
        this.scoreElement.score = this.score;
    }
}

type ScoreParticle = {
    text: Text,
    age: number
}