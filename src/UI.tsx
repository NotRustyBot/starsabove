import { Container, Sprite, Text } from "pixi.js";
import { game } from "./game";
import { Vectorlike } from "./vector";
import { asset } from "./util";
import { ScoreElement } from "./ui/scoreElement";
import { createElement } from "./tsxFactory";



export class UI {

    particles = new Array<ScoreParticle>();
    container = new Container();
    scoreText: Text;
    exploCombatText: Text;
    pirateCombatText: Text;
    starInfoText: Text;
    score = 0;
    retry: Sprite;
    next: Sprite;

    levelName: Text;

    scoreElement: ScoreElement;

    rootElement: HTMLDivElement;
    constructor() {

        this.rootElement = <div id="root"></div>;
        document.body.appendChild(this.rootElement);
        this.scoreElement = new ScoreElement()
        this.rootElement.appendChild(this.scoreElement.element);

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


        this.levelName = new Text({ text: "0", style: { fill: 0xffffff } });
        this.container.addChild(this.levelName);
        game.uiContainer.addChild(this.levelName);

        this.scoreText = new Text({ text: "0", style: { fill: 0xffffff } });
        this.container.addChild(this.scoreText);
        game.uiContainer.addChild(this.scoreText);

        this.exploCombatText = new Text({ text: "0", style: { fill: 0x9999ff } });
        this.container.addChild(this.exploCombatText);
        game.uiContainer.addChild(this.exploCombatText);
        this.exploCombatText.y = 100;

        this.pirateCombatText = new Text({ text: "0", style: { fill: 0xffaa00 } });
        this.container.addChild(this.pirateCombatText);
        game.uiContainer.addChild(this.pirateCombatText);
        this.pirateCombatText.y = 100;
        this.pirateCombatText.x = 100;


        this.starInfoText = new Text({ text: "", style: { fill: 0xcccccc } });
        this.container.addChild(this.starInfoText);
        game.uiContainer.addChild(this.starInfoText);
        this.starInfoText.y = 150;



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

    add(score: number, sourceInfo?: {
        name?: string,
        color?: number,
        position?: Vectorlike
    }) {
        this.score += score;
        this.scoreText.text = this.score;

        if (sourceInfo && sourceInfo.position) {
            const particle = this.emitText();
            particle.age = 0;
            particle.text.visible = true;
            particle.text.position.set(sourceInfo.position.x, sourceInfo.position.y - 50);
            particle.text.text = `${score} ${sourceInfo.name ?? ""}`
            particle.text.style.fill = sourceInfo.color ?? 0xffffff;
        }
    }

    private rollingParticleIndex = 0;
    emitText() {
        this.rollingParticleIndex++;
        this.rollingParticleIndex %= this.particles.length;
        return this.particles[this.rollingParticleIndex];
    }


    showLevelName(text: string) {
        this.levelName.text = text;
        this.levelName.visible = true;
    }

    hideLevelName() {
        this.levelName.visible = false;
    }

    infoClaimToken?: object;
    showStarInfoText(text: string, ct: object) {
        this.starInfoText.text = text;
        this.starInfoText.visible = true;
        this.infoClaimToken = ct;
    }

    hideStarInfoText(ct: object) {
        if (ct == this.infoClaimToken) this.starInfoText.visible = false;
    }

    update() {
        this.levelName.position.set(game.app.screen.width / 2, 0);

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
    }

    setCombat(totalExploPower: number, totalPiratePower: number) {
        this.exploCombatText.text = totalExploPower;
        this.pirateCombatText.text = totalPiratePower;
    }

    reset() {
        this.score = 0;
        this.scoreText.text = this.score;
    }
}

type ScoreParticle = {
    text: Text,
    age: number
}