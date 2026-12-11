import { useState, useEffect } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

import { SKELETON_COLOR, USERNAME } from "../../constants/constants";

const FALLBACK_IMAGE = "/penguinnnn.jpg";

function LastDotFm() {
  const [track, setTrack] = useState(null);
  const [loading, setLoading] = useState(true);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    let active = true;

    const fetchLastListen = async () => {
      try {
        const url = `https://api.listenbrainz.org/1/user/${USERNAME}/listens?count=1`;

        const res = await fetch(url);

        if (!res.ok) {
          throw new Error(`ListenBrainz API error: ${res.status}`);
        }

        const data = await res.json();
        const latest = data.payload?.listens?.[0];

        if (!latest) {
          if (active) setTrack(null);
          return;
        }

        const metadata = latest.track_metadata;
        const mapping = metadata.mbid_mapping ?? {};

        const caaId = mapping.caa_id;
        const releaseMbid = mapping.caa_release_mbid;

        let albumImage = "";

        if (caaId && releaseMbid) {
          albumImage =
            `https://coverartarchive.org/release/${releaseMbid}/${caaId}-500.jpg`;
        }

        if (active) {
          setTrack({
            name: metadata.track_name,
            artist: metadata.artist_name,
            album: metadata.release_name ?? "",
            albumImage,
            listenedAt: latest.listened_at
          });

          setImageError(false);
        }

      } catch (err) {
        console.error("Error fetching ListenBrainz data:", err);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchLastListen();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <Skeleton
        borderRadius={7}
        height={112}
        baseColor={SKELETON_COLOR}
      />
    );
  }

  if (!track) {
    return (
      <div className="border h-full p-5 rounded-lg border-gray-300">
        <p className="text-[10px]">
          ListenBrainz | No listening history found
        </p>
      </div>
    );
  }

  const albumImage =
    !imageError && track.albumImage
      ? track.albumImage
      : FALLBACK_IMAGE;

  return (
    <div className="relative overflow-hidden flex gap-2 border h-full p-5 rounded-lg text-white border-gray-300">
      <div
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${albumImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          filter: "blur(7px)",
          transform: "scale(1.1)"
        }}
      />

      <div className="relative z-10 flex justify-center md:justify-start gap-2 w-full">

        <div className="hidden border p-1 w-20 rounded-lg md:flex border-gray-300 shrink-0">
          <img
            src={albumImage}
            alt={`${track.album || track.name} album artwork`}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover rounded-md"
          />
        </div>

        <div className="flex flex-col text-center justify-center md:text-start md:justify-start min-w-0">
          <h1 className="text-[10px] truncate">
            ListenBrainz | Last played song...
          </h1>
          <p className="text-[13px] font-bold truncate">
            {track.name}
          </p>
          <h2 className="text-[10px] truncate">
            {track.artist}
          </h2>
          {track.album && (
            <p className="text-[10px] opacity-80 truncate">
              {track.album}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default LastDotFm;