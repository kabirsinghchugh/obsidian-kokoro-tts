import { action, observable } from "mobx";
import { TTSModelOptions } from "../models/tts-model";
import { debounce } from "../util/misc";
import { hashStrings } from "../util/Minhash";
import { REGISTRY } from "../models/registry";

export type TTSPluginSettings = {
  modelProvider: ModelProvider;
  chunkType: "sentence" | "paragraph";
  playbackSpeed: number;
  cacheType: "local" | "vault";
  cacheDurationMillis: number;
  showPlayerView: PlayerViewMode;
  autoScrollPlayerView: boolean;
  version: number;
  audioFolder: string;
} & DeepInfraModelConfig;

export interface DeepInfraModelConfig {
  /** the DeepInfra API key */
  deepinfra_apiKey: string;
  /** the model to use (e.g. hexgrad/Kokoro-82M) */
  deepinfra_modelId: string;
  /** the voice ID to use */
  deepinfra_voiceId: string;
}

export const playViewModes = [
  "always",
  "always-mobile",
  "playing",
  "never",
] as const;

export type PlayerViewMode = (typeof playViewModes)[number];

export function isPlayerViewMode(value: unknown): value is PlayerViewMode {
  return playViewModes.includes(value as PlayerViewMode);
}

export function voiceHash(options: TTSModelOptions): string {
  return hashStrings([
    options.apiUri +
      (options.model || "") +
      options.voice +
      (options.instructions || ""),
  ])[0].toString();
}

export const modelProviders = ["kokoro"] as const;
export type ModelProvider = (typeof modelProviders)[number];

export const DEFAULT_SETTINGS: TTSPluginSettings = {
  modelProvider: "kokoro",
  chunkType: "sentence",
  playbackSpeed: 1.0,
  cacheDurationMillis: 1000 * 60 * 60 * 24 * 7, // 7 days
  cacheType: "local",
  showPlayerView: "always-mobile",
  autoScrollPlayerView: true,
  // DeepInfra / Kokoro
  deepinfra_apiKey: "",
  deepinfra_modelId: "hexgrad/Kokoro-82M",
  deepinfra_voiceId: "af_bella",
  version: 1,
  audioFolder: "kokoro-tts",
} as const;

export const MARKETING_NAME = "Kokoro TTS";
export const MARKETING_NAME_LONG = "Kokoro TTS";

export interface TTSPluginSettingsStore {
  settings: TTSPluginSettings;
  apiKeyValid?: boolean;
  apiKeyError?: string;
  checkApiKey: () => void;
  updateSettings: (settings: Partial<TTSPluginSettings>) => Promise<void>;
  updateModelSpecificSettings: (
    provider: ModelProvider,
    settings: Partial<TTSPluginSettings>,
  ) => Promise<void>;
  setSpeed(speed: number): void;
}

export async function pluginSettingsStore(
  loadData: () => Promise<unknown>,
  saveData: (data: unknown) => Promise<void>,
): Promise<TTSPluginSettingsStore> {
  const store = observable(
    {
      settings: parsePluginSettings(await loadData()),
      apiKeyValid: undefined,
      apiKeyError: undefined,
      setApiKeyValidity(valid?: boolean, error?: string) {
        this.apiKeyValid = valid;
        this.apiKeyError = error;
      },
      checkApiKey: debounce(async () => {
        store.setApiKeyValidity(undefined, undefined);
        const error = await REGISTRY[
          store.settings.modelProvider
        ].validateConnection(store.settings);
        store.setApiKeyValidity(error ? false : true, error);
      }, 500),
      updateSettings: async (
        update: Partial<TTSPluginSettings>,
      ): Promise<void> => {
        const model = REGISTRY[store.settings.modelProvider];
        const optionsBefore = model.convertToOptions(store.settings);
        const providerBefore = store.settings.modelProvider;
        Object.assign(store.settings, update);
        const optionsAfter = model.convertToOptions(store.settings);
        if (
          optionsBefore.apiKey !== optionsAfter.apiKey ||
          optionsBefore.apiUri !== optionsAfter.apiUri ||
          providerBefore !== store.settings.modelProvider
        ) {
          await store.checkApiKey();
        }
        await saveData(store.settings);
      },
      async updateModelSpecificSettings(
        provider: ModelProvider,
        settings: Partial<TTSPluginSettings>,
      ) {
        const merged = {
          ...store.settings,
          ...settings,
        };
        await store.updateSettings({
          ...merged,
          modelProvider: provider,
        });
      },
      setSpeed(speed: number): void {
        store.updateSettings({
          playbackSpeed: Math.round(speed * 20) / 20,
        });
      },
    },
    {
      settings: observable,
      apiKeyValid: observable,
      apiKeyError: observable,
      setApiKeyValidity: action,
      updateSettings: action,
    },
  );
  store.checkApiKey();
  return store;
}

const parsePluginSettings = (toParse: unknown): TTSPluginSettings => {
  const data =
    toParse && typeof toParse === "object"
      ? (toParse as Record<string, unknown>)
      : {};

  return {
    modelProvider: "kokoro",
    chunkType:
      data.chunkType === "paragraph" ? "paragraph" : DEFAULT_SETTINGS.chunkType,
    playbackSpeed:
      typeof data.playbackSpeed === "number"
        ? data.playbackSpeed
        : DEFAULT_SETTINGS.playbackSpeed,
    cacheType:
      data.cacheType === "vault" ? "vault" : DEFAULT_SETTINGS.cacheType,
    cacheDurationMillis:
      typeof data.cacheDurationMillis === "number"
        ? data.cacheDurationMillis
        : DEFAULT_SETTINGS.cacheDurationMillis,
    showPlayerView: isPlayerViewMode(data.showPlayerView)
      ? data.showPlayerView
      : DEFAULT_SETTINGS.showPlayerView,
    autoScrollPlayerView:
      typeof data.autoScrollPlayerView === "boolean"
        ? data.autoScrollPlayerView
        : DEFAULT_SETTINGS.autoScrollPlayerView,
    version: DEFAULT_SETTINGS.version,
    audioFolder:
      typeof data.audioFolder === "string" && data.audioFolder.trim()
        ? data.audioFolder
        : DEFAULT_SETTINGS.audioFolder,
    deepinfra_apiKey:
      typeof data.deepinfra_apiKey === "string"
        ? data.deepinfra_apiKey
        : DEFAULT_SETTINGS.deepinfra_apiKey,
    deepinfra_modelId:
      typeof data.deepinfra_modelId === "string" && data.deepinfra_modelId.trim()
        ? data.deepinfra_modelId
        : DEFAULT_SETTINGS.deepinfra_modelId,
    deepinfra_voiceId:
      typeof data.deepinfra_voiceId === "string" && data.deepinfra_voiceId.trim()
        ? data.deepinfra_voiceId
        : DEFAULT_SETTINGS.deepinfra_voiceId,
  };
};