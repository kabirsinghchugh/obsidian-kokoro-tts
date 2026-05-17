import { observer } from "mobx-react-lite";
import React from "react";
import { TTSPluginSettingsStore } from "../../../player/TTSPluginSettings";
import { ApiKeyComponent } from "../api-key-component";
import { TextInputSetting } from "../setting-components";

export const KokoroSettings = observer(
  ({ store }: { store: TTSPluginSettingsStore }) => {
    return (
      <>
        <ApiKeyComponent
          store={store}
          provider="kokoro"
          fieldName="deepinfra_apiKey"
          displayName="DeepInfra API Key"
          helpText={
            <>
              Enter your DeepInfra API key. You can create one{" "}
              <a
                href="https://deepinfra.com/dash/api_keys"
                target="_blank"
                rel="noopener noreferrer"
              >
                here
              </a>
              .
            </>
          }
          showValidation={true}
        />
        <KokoroModelComponent store={store} />
        <KokoroVoiceComponent store={store} />
      </>
    );
  },
);

const KokoroModelComponent: React.FC<{
  store: TTSPluginSettingsStore;
}> = observer(({ store }) => {
  return (
    <TextInputSetting
      name="Model"
      description="The DeepInfra model ID to use for text-to-speech."
      store={store}
      provider="kokoro"
      fieldName="deepinfra_modelId"
      placeholder="hexgrad/Kokoro-82M"
    />
  );
});

const KokoroVoiceComponent: React.FC<{
  store: TTSPluginSettingsStore;
}> = observer(({ store }) => {
  return (
    <TextInputSetting
      name="Voice"
      description="The Kokoro voice ID to use (e.g. af_bella, am_adam, bf_emma)."
      store={store}
      provider="kokoro"
      fieldName="deepinfra_voiceId"
      placeholder="af_bella"
    />
  );
});