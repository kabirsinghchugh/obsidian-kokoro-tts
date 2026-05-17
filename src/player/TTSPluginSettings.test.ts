import { describe, it, expect, vi } from "vitest";
import { pluginSettingsStore, DEFAULT_SETTINGS } from "./TTSPluginSettings";

describe("pluginSettingsStore", () => {
  vi.mock("obsidian", () => ({
    requestUrl: vi.fn(),
    debounce: () => vi.fn(),
  }));
  it("should load default settings when data is undefined", async () => {
    const loadData = async () => undefined;
    const saveData = async (data: unknown) => {};

    const store = await pluginSettingsStore(loadData, saveData);

    expect(store.settings).toEqual(DEFAULT_SETTINGS);
  });

  it("should sanitize persisted data to the kokoro-only schema", async () => {
    const loadData = async () => ({
      modelProvider: "openai",
      chunkType: "paragraph",
      playbackSpeed: 1.5,
      cacheType: "vault",
      cacheDurationMillis: 1000,
      showPlayerView: "playing",
      autoScrollPlayerView: false,
      audioFolder: "custom-audio",
      deepinfra_apiKey: "test-key",
      deepinfra_modelId: "custom-model",
      deepinfra_voiceId: "custom-voice",
      openai_apiKey: "should-be-dropped",
    });
    const saveData = async (_data: unknown) => {};

    const store = await pluginSettingsStore(loadData, saveData);

    expect(store.settings).toEqual({
      ...DEFAULT_SETTINGS,
      chunkType: "paragraph",
      playbackSpeed: 1.5,
      cacheType: "vault",
      cacheDurationMillis: 1000,
      showPlayerView: "playing",
      autoScrollPlayerView: false,
      audioFolder: "custom-audio",
      deepinfra_apiKey: "test-key",
      deepinfra_modelId: "custom-model",
      deepinfra_voiceId: "custom-voice",
    });
    expect(store.settings).not.toHaveProperty("openai_apiKey");
  });

  it("should update kokoro settings when using updateModelSpecificSettings", async () => {
    const loadData = async () => ({ ...DEFAULT_SETTINGS });
    const saveData = async (_data: unknown) => {};

    const store = await pluginSettingsStore(loadData, saveData);

    await store.updateModelSpecificSettings("kokoro", {
      deepinfra_apiKey: "new-key",
      deepinfra_modelId: "new-model",
      deepinfra_voiceId: "new-voice",
    });

    expect(store.settings.modelProvider).toEqual("kokoro");
    expect(store.settings.deepinfra_apiKey).toEqual("new-key");
    expect(store.settings.deepinfra_modelId).toEqual("new-model");
    expect(store.settings.deepinfra_voiceId).toEqual("new-voice");
  });

  it("should save data when updateSettings is called", async () => {
    const loadData = async () => ({
      ...DEFAULT_SETTINGS,
    });
    const mock = vi.fn().mockResolvedValue({});
    const store = await pluginSettingsStore(loadData, mock);

    await store.updateSettings({
      cacheType: "vault",
    });
    expect(mock).toHaveBeenCalledWith({
      ...DEFAULT_SETTINGS,
      cacheType: "vault",
    });
    expect(store.settings.cacheType).toEqual("vault");
    expect(mock).toHaveBeenCalledTimes(1);
  });
});