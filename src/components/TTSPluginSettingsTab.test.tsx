import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import React from "react";
import { TTSSettingsTabComponent } from "./TTSSettingsTabComponent";
import { AudioStore } from "../player/AudioStore";
import { TTSPluginSettingsStore } from "../player/TTSPluginSettings";
import { createTestAudioStore, createTestSettingsStore } from "./test-utils";

// Mock components that have obsidian dependencies
vi.mock("./IconButton", () => ({
  IconButton: ({ children, onClick }: any) => (
    <button onClick={onClick}>{children}</button>
  ),
  IconSpan: ({ children }: any) => <span>{children}</span>,
  TooltipSpan: ({ children }: any) => <span>{children}</span>,
  Spinner: () => <div>Loading...</div>,
}));

vi.mock("./PlayerView", () => ({
  TTSErrorInfoView: () => <div>Error View</div>,
  TTSErrorInfoDetails: () => <div>Error Details</div>,
}));

// Helper to create test stores
async function createTestStores() {
  const audioStore = createTestAudioStore();
  const settingsStore = await createTestSettingsStore();
  return { audioStore, settingsStore };
}

describe("TTSPluginSettingsTab", () => {
  let stores: { audioStore: AudioStore; settingsStore: TTSPluginSettingsStore };

  beforeEach(async () => {
    stores = await createTestStores();
  });

  it("should render the kokoro settings", async () => {
    render(
      <TTSSettingsTabComponent
        store={stores.settingsStore}
        player={stores.audioStore}
      />,
    );

    expect(screen.getByText("Kokoro Settings")).toBeDefined();
    expect(screen.getByRole("button", { name: /play/i })).toBeDefined();
    expect(screen.getByLabelText("DeepInfra API Key")).toBeDefined();
    expect(screen.getByDisplayValue("hexgrad/Kokoro-82M")).toBeDefined();
    expect(screen.getByDisplayValue("af_bella")).toBeDefined();
  });
});