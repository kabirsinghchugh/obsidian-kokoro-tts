import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { kokoroTextToSpeech } from "./kokoro";
import { DEFAULT_SETTINGS } from "../player/TTSPluginSettings";
import { TTSErrorInfo } from "./tts-model";

global.fetch = vi.fn();

describe("Kokoro TTS (DeepInfra)", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(() => vi.restoreAllMocks());

  it("convertToOptions maps settings correctly", () => {
    const s = {
      ...DEFAULT_SETTINGS,
      deepinfra_apiKey: "key",
      deepinfra_modelId: "hexgrad/Kokoro-82M",
      deepinfra_voiceId: "af_bella",
    } as any;
    expect(kokoroTextToSpeech.convertToOptions(s)).toMatchObject({
      apiKey: "key",
      model: "hexgrad/Kokoro-82M",
      voice: "af_bella",
    });
  });

  it("validateConnection returns undefined when connection is valid", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: vi
        .fn()
        .mockResolvedValue(new ArrayBuffer(4)),
    } as any);

    const error = await kokoroTextToSpeech.validateConnection({
      ...DEFAULT_SETTINGS,
      deepinfra_apiKey: "valid_key",
    } as any);

    expect(error).toBeUndefined();
    expect(fetch).toHaveBeenCalledWith(
      "https://api.deepinfra.com/v1/audio/speech",
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer valid_key",
        }),
      }),
    );
  });

  it("validateConnection returns error message on 401", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 401,
      json: vi.fn().mockResolvedValue({ error: "Unauthorized" }),
    } as any);

    const error = await kokoroTextToSpeech.validateConnection({
      ...DEFAULT_SETTINGS,
      deepinfra_apiKey: "invalid_key",
    } as any);

    expect(error).toContain("Invalid API key");
  });

  it("call returns audio buffer on success", async () => {
    const mockAudio = new ArrayBuffer(8);
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: vi.fn().mockResolvedValue(mockAudio),
    } as any);

    const options = kokoroTextToSpeech.convertToOptions({
      ...DEFAULT_SETTINGS,
      deepinfra_apiKey: "key",
      deepinfra_voiceId: "af_bella",
      deepinfra_modelId: "hexgrad/Kokoro-82M",
    } as any);

    const buffer = await kokoroTextToSpeech.call(
      "Hello world",
      options,
      DEFAULT_SETTINGS,
    );

    expect(buffer.data.byteLength).toBe(8);
    expect(buffer.format).toBe("mp3");
    expect(fetch).toHaveBeenCalledWith(
      "https://api.deepinfra.com/v1/audio/speech",
      expect.objectContaining({
        method: "POST",
        body: expect.stringContaining("Hello world"),
      }),
    );
  });

  it("call throws error on failure", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      status: 500,
      json: vi.fn().mockResolvedValue({
        error: "Internal Server Error",
      }),
    } as any);

    const options = kokoroTextToSpeech.convertToOptions({
      ...DEFAULT_SETTINGS,
      deepinfra_apiKey: "key",
    } as any);

    await expect(
      kokoroTextToSpeech.call("Hello", options, DEFAULT_SETTINGS),
    ).rejects.toThrow(TTSErrorInfo);
  });

  it("call includes voice and model in request body", async () => {
    const mockAudio = new ArrayBuffer(8);
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      status: 200,
      arrayBuffer: vi.fn().mockResolvedValue(mockAudio),
    } as any);

    const options = kokoroTextToSpeech.convertToOptions({
      ...DEFAULT_SETTINGS,
      deepinfra_apiKey: "key",
      deepinfra_voiceId: "am_adam",
      deepinfra_modelId: "hexgrad/Kokoro-82M",
    } as any);

    await kokoroTextToSpeech.call("Hello", options, DEFAULT_SETTINGS);

    const callBody = JSON.parse(
      (vi.mocked(fetch).mock.calls[0] as any[])[1].body,
    );
    expect(callBody.voice).toBe("am_adam");
    expect(callBody.model).toBe("hexgrad/Kokoro-82M");
    expect(callBody.input).toBe("Hello");
    expect(callBody.response_format).toBe("mp3");
  });

  it("validateConnection returns error when API key is missing", async () => {
    const error = await kokoroTextToSpeech.validateConnection({
      ...DEFAULT_SETTINGS,
      deepinfra_apiKey: "",
    } as any);

    expect(error).toContain("API key");
  });
});