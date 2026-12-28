import { game } from "./game";
import { Star } from "./star";
import { clamp, sound } from "./util";

const typeLookup = {
    "star1": 0,
    "star2": 1,
    "star3": 2,
    "star4": 3,
}

export class SoundManager {
    music = sound("Constellations [extended]");
    magnetic = sound("pixie");
    constructor() {
        let seek = parseFloat(localStorage.getItem("seek") ?? "");
        this.music.loop(true);
        this.music.play();
        this.music.seek(seek);
        this.music.fade(0, this.musicVolume, 1000);
        this.musicVolume = 0.25;

        this.magnetic.loop(true);
        this.magnetic.play();
        this.magnetic.volume(0);
    }

    soundVolume = .5;
    private _musicVolume = 0.25;

    set musicVolume(value: number) {
        this._musicVolume = value;
        this.music.volume(value);
    }
    get musicVolume() {
        return this._musicVolume;
    }

    failure = sound("Level Failure");
    playFailure() {
        this.play(this.failure);
    }

    success = sound("Level Complete");
    playSuccess() {
        this.play(this.success);
    }

    clanks = [sound("Clank 1"), sound("Clank 2"), sound("Clank 3"), sound("Clank 4")];
    playClank(star: Star) {
        this.play(this.clanks[typeLookup[star.data.type]], clamp(star.velocity.length() / 3, 0, 1));
    }


    magneticVolume = 0;
    playMagnetic(distance: number) {
        this.magneticVolume = clamp(this.magneticVolume + 0.2, 0, 1);
    }

    snap = sound("Snap to node 1");
    playSnap() {
        this.play(this.snap);
    }

    pulses = [sound("Pulse 1"), sound("Pulse 2"), sound("Pulse 3"), sound("Pulse 4")];
    playPulse(star: Star) {
        this.play(this.pulses[typeLookup[star.data.type]]);
    }


    private play(sound: Howl, volume?: number) {
        sound.volume((volume ?? 1) * this.soundVolume);
        sound.play();
    }

    update() {
        localStorage.setItem("seek", this.music.seek() + "");

        if (this.magneticVolume > 0) {
            this.magneticVolume -= game.dt * 3;
            this.magnetic.volume(this.magneticVolume * this.soundVolume);
        } else if (this.magneticVolume < 0) {
            this.magneticVolume = 0;
            this.magnetic.volume(0);
        }
    }
}