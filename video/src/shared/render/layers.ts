// Render layers shared by the stylized renderer. OVERLAY = 3 is the same layer the shorts' ink.ts calls NOINK:
// character cards, sky, beams, motes, glass, water. The AO pass (and the legacy ink pass) render layer 0 only, so
// nothing on OVERLAY gets occlusion halos or outlines. Shadow casting is gated by the MAIN camera's layers, so a
// camera with OVERLAY enabled still lets OVERLAY objects (the cards' shadow casters) cast.
export const OVERLAY = 3;
