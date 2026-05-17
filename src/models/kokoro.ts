import { TTSPluginSettings } from "../player/TTSPluginSettings";
import {
  AudioTextContext,
  REQUIRE_API_KEY,
  TTSErrorInfo,
  TTSModel,
  TTSModelOptions,
  validate200,
} from "./tts-model";
import { AudioData } from "./tts-model";

const DEEPINFRA_API_URL = "https://api.deepinfra.com/v1/audio/speech";

export const kokoroTextToSpeech: TTSModel = {
  call: kokoroCallTextToSpeech,
  validateConnection: async (settings) => {
    if (!settings.deepinfra_apiKey) {
      return REQUIRE_API_KEY;
    }

    try {
      await kokoroCallTextToSpeech(
        "Hi",
        kokoroTextToSpeech.convertToOptions(settings),
        settings,
      );
    } catch (ex) {
      console.error("Could not validate DeepInfra API key", ex);
      let message = "Cannot connect to DeepInfra";
      if (ex instanceof TTSErrorInfo) {
        if (ex.httpErrorCode === 401 || ex.httpErrorCode === 403) {
          message =
            "Invalid API key! Please check your DeepInfra API key.";
        } else {
          const msg = ex.ttsJsonMessage();
          if (msg) {
            message = msg;
          }
        }
      }
      return message;
    }
    return undefined;
  },
  convertToOptions: (settings): TTSModelOptions => {
    return {
      apiKey: settings.deepinfra_apiKey,
      model: settings.deepinfra_modelId,
      voice: settings.deepinfra_voiceId,
    };
  },
};

export async function kokoroCallTextToSpeech(
  text: string,
  options: TTSModelOptions,
  settings: TTSPluginSettings,
  context: AudioTextContext = {},
): Promise<AudioData> {
  const model = options.model || "hexgrad/Kokoro-82M";
  const body: Record<string, string> = {
    model,
    input: text,
    response_format: "mp3",
  };
  if (options.voice) {
    body.voice = options.voice;
  }

  const response = await fetch(DEEPINFRA_API_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${options.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  await validate200Kokoro(response);
  const arrayBuffer = await response.arrayBuffer();

  if (!arrayBuffer || arrayBuffer.byteLength === 0) {
    throw new Error("No audio content received from DeepInfra API");
  }

  return {
    data: arrayBuffer,
    format: "mp3",
  };
}

export async function validate200Kokoro(response: Response) {
  const getErrorMessage = (body: unknown) => {
    const err = body as Record<string, unknown> | undefined;
    // DeepInfra error format: { error: { message, type, code, param } } or { message, detail }
    const errorObj = err?.error as Record<string, unknown> | undefined;
    return {
      error: {
        message:
          typeof err?.message === "string"
            ? err.message
            : typeof errorObj === "object" && errorObj !== null
              ? String(errorObj)
              : typeof err?.error === "string"
                ? err.error
                : "Unknown error",
        type: "deepinfra_error",
        code: String(response.status),
        param: err?.detail ?? null,
      },
    };
  };
  await validate200(response, getErrorMessage);
}