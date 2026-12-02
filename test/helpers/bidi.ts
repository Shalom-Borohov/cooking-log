const RIGHT_TO_LEFT_ISOLATE = String.fromCodePoint(0x2067)

const POP_DIRECTIONAL_ISOLATE = String.fromCodePoint(0x2069)

export const isolated = (name: string) => `${RIGHT_TO_LEFT_ISOLATE}${name}${POP_DIRECTIONAL_ISOLATE}`
