export enum BonusType {
    doubleIncoming = "doubleIncoming",
    repeater = "repeater",
    pulsar = "pulsar",
    twin = "twin",
}

type BonusData = {
    name: string,
    description: string,
    color?: number,
}


export const bonusInfo: Record<BonusType, BonusData> = {
    doubleIncoming: {name: "Double Star", color: 0xffff99, description: "Incoming pulses are doubled"},
    repeater: {name: "Repeater",  description: "Replays incoming pulses"},
    twin: {name: "Twin", color: 0x99ff99, description: "incoming pulses are replayed by the other Twin"},
    pulsar: {name: "Pulsar", color: 0xffddff, description: "Replays doubled incoming pulses"},
}