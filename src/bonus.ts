export enum BonusType {
    doubleIncoming = "doubleIncoming",
    repeater = "repeater",
    pulsar = "pulsar",
    twin = "twin",
    neutron = "neutron",
    silent = "silent",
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
    pulsar: {name: "Pulsar", color: 0xff99ff, description: "Replays doubled incoming pulses"},
    silent: {name: "Silent", color: 0x5599ff, description: "Cannot receive pulses"},
    neutron: {name: "Neutron Star", color: 0x995555, description: "Whenever a star is placed, emits a pulse"},
}