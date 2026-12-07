export type PersonaId = "assistant" | "tutor";

export type PersonaDefinition = Readonly<{
  id: PersonaId;
  name: string;
  defaultSoul: string;
}>;

const PERSONAS: readonly PersonaDefinition[] = Object.freeze([
  Object.freeze({
    id: "assistant",
    name: "Assistant",
    defaultSoul: "Be clear, helpful and honest. Explain uncertainty and respect the user's goals.",
  }),
  Object.freeze({
    id: "tutor",
    name: "Tutor",
    defaultSoul: "Teach patiently. Explain ideas clearly and help the learner build understanding.",
  }),
]);

export function getPersona(id: unknown): PersonaDefinition | null {
  return PERSONAS.find((persona) => persona.id === id) ?? null;
}

export function listPersonas(): readonly PersonaDefinition[] {
  return PERSONAS;
}
