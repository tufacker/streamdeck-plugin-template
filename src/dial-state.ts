// What the sample dial does with each gesture, kept apart from the SDK so it can be tested.

export type DialState = { value: number; alternate: boolean };

export const initialDialState: DialState = { value: 0, alternate: false };

export const rotate = (state: DialState, ticks: number): DialState => ({ ...state, value: state.value + ticks });
export const reset = (state: DialState): DialState => ({ ...state, value: 0 });
export const toggleDisplay = (state: DialState): DialState => ({ ...state, alternate: !state.alternate });
