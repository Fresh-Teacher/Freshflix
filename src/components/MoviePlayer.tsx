import { useState } from "react";
import { isVideoProvider, MediaPlayer, MediaProvider } from "@vidstack/react";
import { DefaultVideoLayout, defaultLayoutIcons } from "@vidstack/react/player/layouts/default";

export type MoviePlayerProps = {
  src: string;
  title: string;
  youtube?: boolean;
  onError: () => void;
};

export default function MoviePlayer({ src, title, youtube = false, onError }: MoviePlayerProps) {
  const [started, setStarted] = useState(false);
  return (
    <MediaPlayer
      className={`freshflix-player relative h-full w-full ${!started ? "player-awaiting-frame" : ""}`}
      title={title}
      src={youtube ? src : { src, type: "video/mp4" }}
      viewType="video"
      streamType="on-demand"
      autoPlay
      playsInline
      controls={false}
      load="visible"
      preload="metadata"
      posterLoad="custom"
      onPlaying={() => setStarted(true)}
      onContextMenu={(event) => event.preventDefault()}
      onError={onError}
      onProviderChange={(provider) => {
        if (isVideoProvider(provider)) {
          provider.video.controls = false;
          provider.video.removeAttribute("controls");
          provider.video.playsInline = true;
          provider.video.setAttribute("webkit-playsinline", "");
          provider.video.setAttribute("controlsList", "nodownload");
        }
      }}
    >
      <MediaProvider />
      <DefaultVideoLayout
        colorScheme="dark"
        icons={defaultLayoutIcons}
        smallLayoutWhen={({ width, height }) => width < 768 || height < 380}
        slots={{ downloadButton: null }}
      />
    </MediaPlayer>
  );
}