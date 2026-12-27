import { game } from "../game";
import { LeaderboardService } from "../leaderboard";
import { createElement } from "../tsxFactory";

export class NickQueryElement {
    element: HTMLDivElement;
    input!: HTMLInputElement;
    errorInfo!: HTMLElement;

    validate(e: InputEvent) {
        let value = this.input.value;
        value = value.replace(/[\W]+/g, "");
        this.input.value = value.substring(0, 12);

        if (value.length > 2) {
            this.input.classList.add("good");
            return true;
        } else {
            this.input.classList.remove("good");
            return false;
        }
    }

    constructor(parent?: HTMLElement) {
        this.element = <div class="frosted-panel nick-query hidden">
            <h1>Enter Nickname</h1>
            <input autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" type="text" oninput={(e: InputEvent) => this.validate(e)} ref={(e) => { this.input = e }}
                onkeydown={(e: KeyboardEvent) => { e.code == "Enter" && this.confirm()}} />
            <b class="nick-query-error" ref={(e) => this.errorInfo = e}></b>
            <div class="button-panel">
                <button type="button" onclick={() => { this.close() }}>No thanks</button>
                <button class="preselect" type="button" onclick={() => { this.confirm() }}>Confirm</button>
            </div>
            <span class="nick-query-hint">will be shown in the public leaderboard</span>
        </div>

        if (parent) parent.appendChild(this.element);
    }

    async confirm() {
        try {
            let result = await LeaderboardService.getNick(this.input.value, "stars-above-chameleon") as { taken: boolean };
            if (result.taken) {
                this.errorInfo.innerHTML = 'Username already taken.';
                this.input.classList.remove("good");
            } else {
                game.nickname = this.input.value;
                this.close();
            }
        } catch {
            this.errorInfo.innerHTML = 'Unknown error.';
            this.input.classList.remove("good");
        }
    }

    close() {
        this.callback?.(game.nickname);
        this.element.classList.add("hidden");
    }

    private callback?: (nick: string | undefined) => void;
    open(cb?: (nick: string | undefined) => void) {
        this.callback = cb;
        this.element.classList.remove("hidden");
    }
}