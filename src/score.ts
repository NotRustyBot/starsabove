import { Container, Text } from "pixi.js";
import { game } from "./game";
import { Vectorlike } from "./vector";

export class Score {

    particles = new Array<ScoreParticle>();
    container = new Container();
    scoreText: Text;
    exploCombatText: Text;
    pirateCombatText: Text;
    score = 0;

    constructor() {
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