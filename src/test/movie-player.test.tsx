import { fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import MoviePlayer from "@/components/MoviePlayer";

const captured = vi.hoisted(() => ({ player: {} as Record<string, unknown>, layout: {} as Record<string, unknown>, renderLayout: vi.fn() }));
vi.mock("@vidstack/react", () => ({
  MediaPlayer: (props: Record<string, unknown> & { children: ReactNode; onContextMenu: React.MouseEventHandler; onError: React.ReactEventHandler }) => {
    captured.player = props;
    return <div data-testid="player" onContextMenu={props.onContextMenu} onError={props.onError}>{props.children}</div>;
  },
  MediaProvider: ({ children }: { children: ReactNode }) => children,
  Poster: () => null,
  isVideoProvider: (provider: unknown) => Boolean(provider && typeof provider === "object" && "video" in provider),
}));
vi.mock("@vidstack/react/player/layouts/default", () => ({
  defaultLayoutIcons: {},
  DefaultVideoLayout: (props: Record<string, unknown>) => { captured.layout = props; captured.renderLayout(); return null; },
}));

describe("Vidstack playback configuration", () => {
  it("loads only when visible and requests metadata rather than automatic buffering", () => {
    render(<MoviePlayer src="https://example.com/movie.mp4" title="Movie" onError={vi.fn()} />);
    expect(captured.player['load']).toBe("visible");
    expect(captured.player['preload']).toBe("metadata");
  });
  it("disables native and download controls and suppresses the context menu", () => {
    render(<MoviePlayer src="https://example.com/movie.mp4" title="Movie" onError={vi.fn()} />);
    expect(captured.player['controls']).toBe(false);
    expect(captured.layout['download']).toBeUndefined();
    expect(captured.layout['slots']).toEqual({ downloadButton: null });
    expect(fireEvent.contextMenu(screen.getByTestId("player"))).toBe(false);
    const video = document.createElement("video");
    const configure = captured.player['onProviderChange'];
    if (typeof configure !== "function") throw new Error("Missing provider configuration");
    configure({ video });
    expect(video.getAttribute("controlsList")).toBe("nodownload");
    expect(video.controls).toBe(false);
    expect(video.playsInline).toBe(true);
  });

  it("explicitly treats extensionless catalog URLs as MP4", () => {
    render(<MoviePlayer src="https://example.com/downloadmp4.php?file=movie" title="Movie" onError={vi.fn()} />);
    expect(captured.player['src']).toEqual({ src: "https://example.com/downloadmp4.php?file=movie", type: "video/mp4" });
  });

  it("passes YouTube URLs to the YouTube provider and forwards playback errors", () => {
    const onError = vi.fn();
    render(<MoviePlayer src="https://www.youtube.com/watch?v=abc123" youtube title="Trailer" onError={onError} />);
    expect(captured.player['src']).toBe("https://www.youtube.com/watch?v=abc123");
    const forwardError = captured.player['onError'];
    if (typeof forwardError !== "function") throw new Error("Missing playback error handler");
    forwardError({ code: 4, message: "Unavailable" });
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it("uses the same custom controls for trailers without native YouTube controls", () => {
    captured.renderLayout.mockClear();
    render(<MoviePlayer src="https://www.youtube.com/watch?v=abc123" youtube title="Trailer" onError={vi.fn()} />);
    expect(captured.player['controls']).toBe(false);
    expect(captured.renderLayout).toHaveBeenCalledTimes(1);
    expect(captured.layout['noGestures']).not.toBe(true);
    expect(captured.layout['slots']).toEqual({ downloadButton: null });
  });

  it("does not start a separate poster download during playback startup", () => {
    render(<MoviePlayer src="https://example.com/movie.mp4" title="Movie" onError={vi.fn()} />);
    expect(captured.player['posterLoad']).toBe("custom");
    expect(captured.player['poster']).toBeUndefined();
  });
});