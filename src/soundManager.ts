import { game } from "./game";
import { sound } from "./util";

export class SoundManager {
    music = sound("Constellations");
    magnetic = sound("Pixie dust magnetic tug 1");
    constructor() {
        let seek = parseFloat(localStorage.getItem("seek") ?? "");
        this.music.loop(true);
        this.music.play();
        this.music.seek(seek);
        this.music.volume(0.25);

        this.magnetic.loop(true);
        this.magnetic.play();
        this.magnetic.volume(0);
    }

    failure = sound("Level Failure");
    playFailure() {
        this.play(this.failure);
    }

    magneticVolume = 0;
    playMagnetic() {
        this.magneticVolume = 1;
    }

    snap = sound("Snap to node 1");
    playSnap() {
        this.play(this.snap);
    }

    pulse = sound("Pulse Travel 1");
    playPulse() {
        this.play(this.pulse);
    }

    private play(sound: Howl) {
        sound.play();
    }

    update() {
        localStorage.setItem("seek", this.music.seek() + "");

        if (this.magneticVolume > 0) {
            this.magneticVolume -= game.dt * 3;
            this.magnetic.volume(this.magneticVolume);
        } else {
            this.magneticVolume = 0;
            this.magnetic.volume(0);
        }
    }
}