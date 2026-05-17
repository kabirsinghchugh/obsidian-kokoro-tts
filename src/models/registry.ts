import { ModelProvider } from "../player/TTSPluginSettings";
import { TTSModel } from "./tts-model";
import { kokoroTextToSpeech } from "./kokoro";

export const REGISTRY: Record<ModelProvider, TTSModel> = {
  kokoro: kokoroTextToSpeech,
};