// Audio player - swap `src` for a Jellyfin stream URL when you're ready.
// e.g. src: 'https://your-jellyfin.home/Audio/{itemId}/stream?api_key=...'

const TRACKS = [
  {
    id: 'field_log_0001',
    label: 'field_log_0001.mp3',
    description: 'rain on canvas',
    src: 'root/media/field_log_0001.mp3',
    loop: true,
  },
];

let audio = null;
let currentTrack = null;

function announce(playing) {
  document.dispatchEvent(new CustomEvent('player:change', { detail: { playing } }));
}

export function getTrack(trackId) {
  return trackId ? TRACKS.find(t => t.id === trackId) ?? null : TRACKS[0];
}

export function play(trackId) {
  const track = getTrack(trackId);
  if (!track) return null;

  // Same track already loaded - resume if paused
  if (currentTrack?.id === track.id && audio) {
    if (audio.paused) {
      audio.play().catch(() => {});
      announce(true);
      return { status: 'resumed', track };
    }
    return { status: 'already_playing', track };
  }

  // New track
  stop();
  audio = new Audio(track.src);
  audio.loop = track.loop;
  currentTrack = track;
  audio.addEventListener('pause', () => announce(false));
  audio.addEventListener('ended', () => announce(false));
  audio.play().catch(() => {});
  announce(true);
  return { status: 'playing', track };
}

export function stop() {
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
    audio = null;
    currentTrack = null;
    announce(false);
    return true;
  }
  return false;
}

export function isPlaying() {
  return !!(audio && !audio.paused);
}

export function getNowPlaying() {
  return isPlaying() ? currentTrack : null;
}

export function listTracks() {
  return TRACKS;
}
