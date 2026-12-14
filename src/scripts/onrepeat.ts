import songsData from './songs.json';
import playIcon from '../assets/icons/player/play-fill.svg?raw';
import pauseIcon from '../assets/icons/player/pause-fill.svg?raw';
import previousIcon from '../assets/icons/player/skip-back.svg?raw';
import nextIcon from '../assets/icons/player/skip-forward.svg?raw';
import musicIcon from '../assets/icons/interests/music.svg?raw';
import lyricsIcon from '../assets/icons/player/subtitles.svg?raw';
import closeIcon from '../assets/icons/player/x.svg?raw';

interface Track {
    id: string; title: string; artist: string;
    onrepeat?: boolean; cover?: string; lyrics?: [number, string][];
}

declare global { interface Window { YT?: any; onYouTubeIframeAPIReady?: () => void } }

const tracks = (songsData as Track[]).filter((t) => t.onrepeat && t.id);

function loadYT(): Promise<void> {
    return new Promise((resolve, reject) => {
        if (window.YT?.Player) return resolve();
        window.onYouTubeIframeAPIReady = () => resolve();
        const s = document.createElement('script');
        s.src = 'https://www.youtube.com/iframe_api';
        s.onerror = () => reject(new Error('YouTube failed to load'));
        document.head.appendChild(s);
    });
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const ICON = {
    play: playIcon,
    pause: pauseIcon,
    prev: previousIcon,
    next: nextIcon,
    lyrics: lyricsIcon,
    close: closeIcon,
};

export function initOnRepeat() {
    if (!tracks.length || document.getElementById('onrepeat')) return;

    const style = document.createElement('style');
    style.textContent = `
  #onrepeat{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,calc(100vw - 28px));height:84px;z-index:900;
    box-sizing:border-box;border-radius:21px;overflow:hidden;color:var(--text);font-family:'Geist Sans',system-ui,sans-serif;
    background:linear-gradient(145deg,color-mix(in srgb,var(--surface) 92%,var(--text) 8%),color-mix(in srgb,var(--surface) 97%,transparent));
    backdrop-filter:blur(28px) saturate(155%);-webkit-backdrop-filter:blur(28px) saturate(155%);
    border:1px solid color-mix(in srgb,var(--border) 82%,var(--text) 18%);
    box-shadow:0 18px 60px color-mix(in srgb,#000 36%,transparent),inset 0 1px color-mix(in srgb,var(--text) 8%,transparent)}
  #onrepeat .row{box-sizing:border-box;height:64px;display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:14px;padding:6px 15px 10px}
  #onrepeat::before{content:'';position:absolute;z-index:4;top:0;left:10px;right:10px;height:14px;opacity:0;pointer-events:none;background:linear-gradient(180deg,#fff 0%,#f5fbff 48%,#d7e4ee 100%);clip-path:polygon(0 20%,5% 12%,10% 18%,15% 4%,20% 14%,25% 8%,30% 18%,35% 4%,40% 13%,45% 7%,50% 18%,55% 4%,60% 13%,65% 8%,70% 18%,75% 4%,80% 14%,85% 7%,90% 18%,95% 4%,100% 17%,100% 58%,96% 62%,93% 100%,90% 60%,83% 62%,80% 78%,77% 60%,68% 62%,65% 96%,62% 60%,53% 62%,50% 78%,47% 60%,38% 62%,35% 96%,32% 60%,23% 62%,20% 82%,17% 60%,8% 62%,5% 94%,2% 60%,0 58%);filter:drop-shadow(0 2px 3px rgb(8 24 40 / .2));transition:opacity .2s ease}
  :root[data-season='christmas'] #onrepeat::before{opacity:.92}
  #onrepeat .track-info{display:flex;align-items:center;gap:11px;min-width:0}
  #onrepeat .cover-frame{position:relative;width:44px;height:44px;min-width:44px;flex:none}
  #onrepeat .cover-frame::before,#onrepeat .cover-frame::after{position:absolute;z-index:2;opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s ease}
  #onrepeat .cover-frame::before{content:'';top:-2px;left:5px;width:68%;height:8px;border-radius:70% 50% 35% 35%;background:#f5fbff;box-shadow:0 2px 3px rgb(8 24 20 / .24);transform:rotate(-9deg) translateY(3px)}
  #onrepeat .cover-frame::after{content:'❄';right:-5px;top:-5px;color:#f5fbff;font:700 11px/1 Georgia,serif;text-shadow:0 1px 5px rgb(20 62 47 / .48);transform:rotate(-15deg) scale(.7)}
  :root[data-season='christmas'] #onrepeat .cover-frame::before{opacity:1;transform:rotate(-9deg) translateY(0)}
  :root[data-season='christmas'] #onrepeat .cover-frame::after{opacity:1;transform:rotate(-15deg) scale(1)}
  #onrepeat img.cover{width:100%;height:100%;min-width:0;max-width:none;border-radius:12px !important;object-fit:cover;flex:none;
    background:var(--surface-sunken);box-shadow:0 5px 18px color-mix(in srgb,#000 28%,transparent);display:block;transition:transform .35s cubic-bezier(.2,.8,.2,1)}
  #onrepeat.playing .cover{transform:scale(1.025)}
  #onrepeat .meta{min-width:0;flex:1;line-height:1.25}
  #onrepeat .title{font-family:'Geist Sans',system-ui,sans-serif;font-weight:650;font-size:14px;letter-spacing:-.015em;
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #onrepeat .sub{font-family:'Geist Sans',system-ui,sans-serif;font-weight:450;font-size:12px;letter-spacing:.005em;opacity:.68;
    white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:14px}
  #onrepeat .ctl{display:flex;align-items:center;gap:3px;flex:none}
  #onrepeat button{all:unset;box-sizing:border-box;width:32px;height:32px;border-radius:11px;display:grid;place-items:center;
    cursor:pointer;color:var(--text);opacity:.76;transition:background .18s ease,opacity .18s ease,transform .18s cubic-bezier(.2,.8,.2,1),color .18s ease}
  #onrepeat button:hover{background:color-mix(in srgb,var(--accent) 12%,transparent);color:var(--accent);opacity:1;transform:translateY(-1px)}
  #onrepeat button:active{transform:scale(.94);transition-duration:70ms}
  #onrepeat button svg{display:block;width:17px;height:17px}
  #onrepeat button:focus-visible,#onrepeat input:focus-visible{outline:2px solid var(--focus-ring);outline-offset:1px}
  #onrepeat .play{position:relative;width:40px;height:40px;border-radius:14px;opacity:1;color:var(--surface);background:var(--accent);box-shadow:0 4px 12px color-mix(in srgb,var(--accent) 24%,transparent)}
  :root[data-season='christmas'] #onrepeat .play::after{content:'❄';position:absolute;top:1px;right:4px;color:#f5fbff;font:700 7px/1 Georgia,serif;pointer-events:none;text-shadow:0 1px 3px rgb(0 0 0 / .24)}
  #onrepeat .play:hover{background:var(--accent);color:var(--text);filter:brightness(1.08)}
  #onrepeat .play-icon{position:absolute;inset:0;display:grid;place-items:center;transition:opacity .2s ease,transform .28s cubic-bezier(.2,.8,.2,1)}
  #onrepeat .play-icon svg{width:19px;height:19px}
  #onrepeat .play-icon.pause-shape{opacity:0;transform:scale(.72) rotate(-12deg)}
  #onrepeat.playing .play-icon.play-shape{opacity:0;transform:scale(.72) rotate(12deg)}
  #onrepeat.playing .play-icon.pause-shape{opacity:1;transform:scale(1) rotate(0)}
  #onrepeat .volume{display:flex;align-items:center;gap:8px;width:144px;flex:none;color:var(--text)}
  #onrepeat .volume .lyrics-toggle{width:30px;height:30px;flex:none}
  #onrepeat .volume .lyrics-toggle svg{width:17px;height:17px}
  #onrepeat .volume-icon{width:20px;height:20px;display:grid;place-items:center;flex:none;color:var(--accent)}
  #onrepeat .volume-icon svg{display:block;width:20px;height:20px}
  #onrepeat input.volume-slider{appearance:none;width:76px;height:18px;margin:0;background:transparent;cursor:pointer}
  #onrepeat input.volume-slider::-webkit-slider-runnable-track{height:3px;border-radius:99px;background:linear-gradient(to right,var(--accent) 0 var(--volume,70%),color-mix(in srgb,var(--text) 22%,transparent) var(--volume,70%) 100%)}
  #onrepeat input.volume-slider::-moz-range-track{height:3px;border-radius:99px;background:color-mix(in srgb,var(--text) 22%,transparent)}
  #onrepeat input.volume-slider::-moz-range-progress{height:3px;border-radius:99px;background:var(--accent)}
  #onrepeat input.volume-slider::-webkit-slider-thumb{appearance:none;width:11px;height:11px;margin-top:-4px;border:1px solid var(--border);border-radius:50%;background:var(--surface);box-shadow:0 0 0 3px var(--accent-subtle);transition:transform var(--dur-fast) var(--ease-out)}
  #onrepeat input.volume-slider::-moz-range-thumb{width:11px;height:11px;border:1px solid var(--border);border-radius:50%;background:var(--surface);box-shadow:0 0 0 3px var(--accent-subtle);transition:transform var(--dur-fast) var(--ease-out)}
  #onrepeat input.volume-slider:hover::-webkit-slider-thumb{transform:scale(1.16)}
  #onrepeat input.volume-slider:active::-webkit-slider-thumb{transform:scale(.9)}
  #onrepeat input.volume-slider:hover::-moz-range-thumb{transform:scale(1.16)}
  #onrepeat input.volume-slider:active::-moz-range-thumb{transform:scale(.9)}
  #onrepeat .seek-row{position:absolute;inset-inline:0;bottom:3px;height:16px;display:flex;align-items:center;gap:9px;padding:0 15px}
  #onrepeat .seek{position:relative;flex:1;min-width:0;height:16px;display:flex;align-items:center;cursor:pointer;touch-action:none;border-radius:99px}
  #onrepeat .track{position:relative;width:100%;height:4px;border-radius:99px;background:color-mix(in srgb,var(--text) 19%,transparent);transition:height .16s ease,filter .16s ease}
  #onrepeat .fill{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:inherit;background:linear-gradient(90deg,var(--accent),color-mix(in srgb,var(--accent) 72%,var(--text)))}
  #onrepeat .knob{position:absolute;z-index:1;top:50%;width:10px;height:10px;border:2px solid var(--surface);border-radius:50%;background:var(--accent);transform:translate(-50%,-50%);
    transition:width .16s ease,height .16s ease,box-shadow .16s ease;box-shadow:0 0 0 2px var(--accent-subtle),0 1px 4px color-mix(in srgb,#000 24%,transparent);left:0}
  #onrepeat .time{position:static;z-index:1;flex:none;font-size:10px;line-height:1;font-variant-numeric:tabular-nums;pointer-events:none;
    color:var(--text-muted);font-feature-settings:'tnum'}
  #onrepeat:hover .track,#onrepeat.scrub .track{height:6px;filter:brightness(1.06)}
  #onrepeat:hover .knob,#onrepeat.scrub .knob{width:12px;height:12px;box-shadow:0 0 0 3px var(--accent-subtle),0 2px 6px color-mix(in srgb,#000 30%,transparent)}
  #onrepeat .seek:focus-visible{outline:2px solid var(--focus-ring);outline-offset:3px}
  #onrepeat .yt-host{position:absolute;width:2px;height:2px;opacity:.01;pointer-events:none}
  #lyrics-panel{position:fixed;z-index:899;left:50%;bottom:calc(112px + env(safe-area-inset-bottom));transform:translateX(-50%) translateY(8px);width:min(430px,calc(100vw - 24px));max-height:min(65vh,560px);display:flex;flex-direction:column;
    color:var(--text);background:var(--surface);border:1px solid var(--border);border-radius:20px;box-shadow:var(--elev-4);backdrop-filter:blur(24px);opacity:0;pointer-events:none;transition:opacity .2s ease,transform .2s ease}
  #lyrics-panel.open{opacity:1;pointer-events:auto;transform:translateX(-50%) translateY(0)}
  #lyrics-panel .ly-head{display:flex;align-items:center;gap:12px;padding:16px 16px 12px;border-bottom:1px solid var(--border)}
  #lyrics-panel .ly-meta{min-width:0;flex:1}.ly-title{font:600 14px/1.3 'Geist Sans',system-ui,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #lyrics-panel .ly-artist{font:400 12px/1.4 'Geist Sans',system-ui,sans-serif;opacity:.65;margin-top:3px}
  #lyrics-panel .ly-actions{display:flex;align-items:center;gap:4px}
  #lyrics-panel .ly-actions button{width:32px;height:32px}
  #lyrics-panel button,#lyrics-panel a{transition:transform .18s cubic-bezier(.2,.8,.2,1),background .18s ease,opacity .18s ease,color .18s ease}
  #lyrics-panel button:hover,#lyrics-panel a:hover{transform:translateY(-1px) scale(1.04);opacity:1}
  #lyrics-panel button:active,#lyrics-panel a:active{transform:translateY(1px) scale(.94);transition-duration:70ms}
  #lyrics-panel :focus-visible{outline:2px solid var(--focus-ring);outline-offset:2px}
  .ly-source{border:0;background:none;color:inherit;font:500 11px 'Geist Sans',system-ui,sans-serif;opacity:.65;cursor:pointer;padding:8px 11px;border-radius:99px;white-space:nowrap}
  .ly-sources{display:flex;gap:2px;padding:10px 12px 4px;overflow-x:auto}.ly-source:hover,.ly-source.active{background:var(--accent-subtle);color:var(--accent);opacity:1}
  .ly-body{padding:10px 20px 20px;overflow:auto;overflow-wrap:anywhere;white-space:pre-wrap;font:400 14px/1.9 'Geist Sans',system-ui,sans-serif;color:var(--text)}
  .ly-status{padding:16px 20px 22px;font:400 12px/1.5 'Geist Sans',system-ui,sans-serif;opacity:.62}
  @media(max-width:620px){#onrepeat{width:calc(100vw - 20px);height:106px;border-radius:19px}#onrepeat .row{height:92px;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:42px 22px;column-gap:8px;row-gap:2px;padding:7px 12px 17px}#onrepeat .track-info{gap:9px}#onrepeat .cover-frame{width:38px;height:38px;min-width:38px}#onrepeat img.cover{border-radius:10px !important}#onrepeat .ctl{gap:1px}#onrepeat .volume{grid-column:1/-1;width:100%;gap:8px}#onrepeat .seek-row{padding-inline:12px;bottom:3px}#lyrics-panel{bottom:calc(130px + env(safe-area-inset-bottom))}}
  @media(max-width:500px){#onrepeat input.volume-slider{width:54px}}
  @media(max-width:390px){#onrepeat .row{column-gap:5px;padding-inline:9px}#onrepeat .track-info{gap:7px}#onrepeat .cover-frame{width:36px;height:36px;min-width:36px}#onrepeat .title{font-size:13px}#onrepeat .sub{font-size:11px}#onrepeat .ctl{gap:0}#onrepeat .ctl button{width:29px;height:30px}#onrepeat .ctl .play{width:36px;height:36px}}
  @media (prefers-reduced-motion:reduce){#onrepeat *,#onrepeat::before,#onrepeat .cover-frame::before,#onrepeat .cover-frame::after,#lyrics-panel{transition:none!important;animation:none!important}}
  `;
    document.head.appendChild(style);

    const root = document.createElement('div');
    root.id = 'onrepeat';
    root.innerHTML = `
    <div class="row">
      <div class="track-info"><span class="cover-frame"><img class="cover" alt="" /></span>
      <div class="meta"><div class="title"></div><div class="sub"></div></div></div>
      <div class="ctl">
        <button class="prev" aria-label="Previous track">${ICON.prev}</button>
        <button class="play" aria-label="Play" aria-pressed="false"><span class="play-icon play-shape">${ICON.play}</span><span class="play-icon pause-shape">${ICON.pause}</span></button>
        <button class="next" aria-label="Next track">${ICON.next}</button>
      </div>
      <div class="volume" role="group" aria-label="Audio controls"><button class="lyrics-toggle" aria-label="Show lyrics" aria-expanded="false">${ICON.lyrics}</button><span class="volume-icon" aria-hidden="true"></span><input class="volume-slider" type="range" min="0" max="100" value="70" aria-label="Volume" /></div>
    </div>
    <div class="seek-row">
      <span class="time l">0:00</span>
      <div class="seek" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
        <div class="track"><div class="fill"></div><div class="knob"></div></div>
      </div>
      <span class="time r">0:00</span>
    </div>
    <div class="yt-host"></div>`;
    document.body.appendChild(root);

    const panel = document.createElement('section');
    panel.id = 'lyrics-panel';
    panel.setAttribute('aria-label', 'Track details and lyrics');
    panel.inert = true;
    panel.innerHTML = `<div class="ly-head"><div class="ly-meta"><div class="ly-title"></div><div class="ly-artist"></div></div><div class="ly-actions"><a class="ly-genius ly-source" target="_blank" rel="noopener noreferrer">Genius ↗</a><a class="ly-mxm ly-source" target="_blank" rel="noopener noreferrer">Musixmatch ↗</a><button class="ly-close" aria-label="Close lyrics">${ICON.close}</button></div></div><div class="ly-sources"><button class="ly-source active" data-provider="lrclib">LRCLIB</button><button class="ly-source" data-provider="lyricsovh">Lyrics.ovh</button></div><div class="ly-status" role="status">Choose a source to load lyrics.</div><div class="ly-body" hidden></div>`;
    document.body.appendChild(panel);

    const $ = <T extends Element>(q: string) => root.querySelector(q) as T;
    const cover = $<HTMLImageElement>('.cover'), title = $<HTMLElement>('.title'), sub = $<HTMLElement>('.sub');
    const play = $<HTMLButtonElement>('.play');
    const seek = $<HTMLElement>('.seek'), fill = $<HTMLElement>('.fill'), knob = $<HTMLElement>('.knob');
    const tl = $<HTMLElement>('.time.l'), tr = $<HTMLElement>('.time.r');
    const lyricsToggle = $<HTMLButtonElement>('.lyrics-toggle');
    const volume = $<HTMLInputElement>('.volume-slider');
    const volumeIcon = $<HTMLElement>('.volume-icon');
    const lyTitle = panel.querySelector('.ly-title') as HTMLElement, lyArtist = panel.querySelector('.ly-artist') as HTMLElement;
    const lyStatus = panel.querySelector('.ly-status') as HTMLElement, lyBody = panel.querySelector('.ly-body') as HTMLElement;
    const sourceButtons = [...panel.querySelectorAll<HTMLButtonElement>('[data-provider]')];
    let lyricsRequest = 0;

    function updateVolumeIcon() {
        volumeIcon.innerHTML = musicIcon;
    }

    function setLyricsOpen(open: boolean) {
        panel.classList.toggle('open', open);
        panel.inert = !open;
        panel.setAttribute('aria-hidden', String(!open));
        lyricsToggle.setAttribute('aria-expanded', String(open));
        if (open) void loadLyrics('lrclib');
    }

    async function loadLyrics(provider: string) {
        const requestId = ++lyricsRequest;
        const t = tracks[i]!;
        sourceButtons.forEach((b) => b.classList.toggle('active', b.dataset.provider === provider));
        lyStatus.hidden = false; lyBody.hidden = true; lyStatus.textContent = 'Looking for lyrics…';
        try {
            let lyrics = '';
            let synced: string | null = null;
            if (provider === 'lrclib') {
                const params = new URLSearchParams({ artist_name: t.artist, track_name: t.title });
                const response = await fetch(`https://lrclib.net/api/get?${params}`);
                if (response.ok) {
                    const data = await response.json() as { plainLyrics?: string | null; syncedLyrics?: string | null; instrumental?: boolean };
                    lyrics = data.plainLyrics || '';
                    synced = data.syncedLyrics || null;
                    if (!lyrics && synced) lyrics = synced.replace(/^\[\d{2}:\d{2}(?:\.\d+)?\]\s?/gm, '');
                    if (!lyrics && data.instrumental) lyrics = 'This track is marked as instrumental.';
                }
                if (!lyrics || lyrics.trim().length < 120) {
                    const search = await fetch(`https://lrclib.net/api/search?${params}`);
                    if (!search.ok && !lyrics) throw new Error(search.status === 429 ? 'LRCLIB is busy right now. Try again shortly.' : 'LRCLIB could not find lyrics for this track.');
                    if (search.ok) {
                    const results = await search.json() as Array<{ trackName?: string; artistName?: string; plainLyrics?: string | null; syncedLyrics?: string | null; instrumental?: boolean }>;
                    const normalize = (value: string) => value.toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
                    const wantedTitle = normalize(t.title);
                    const wantedArtist = normalize(t.artist);
                    const exactMatches = results.filter((item) => normalize(item.trackName ?? '') === wantedTitle && normalize(item.artistName ?? '').includes(wantedArtist));
                    exactMatches.sort((a, b) => `${b.plainLyrics ?? ''}${b.syncedLyrics ?? ''}`.length - `${a.plainLyrics ?? ''}${a.syncedLyrics ?? ''}`.length);
                    const match = exactMatches[0] ?? results.find((item) => normalize(item.trackName ?? '') === wantedTitle);
                    if (match) {
                        let candidate = match.plainLyrics || '';
                        const candidateSynced = match.syncedLyrics || null;
                        if (!candidate && candidateSynced) candidate = candidateSynced.replace(/^\[\d{2}:\d{2}(?:\.\d+)?\]\s?/gm, '');
                        if (candidate.length > lyrics.length) {
                            lyrics = candidate;
                            synced = candidateSynced;
                        }
                        if (!lyrics && match.instrumental) lyrics = 'This track is marked as instrumental.';
                    }
                    }
                }
            } else {
                const response = await fetch(`https://api.lyrics.ovh/v1/${encodeURIComponent(t.artist)}/${encodeURIComponent(t.title)}`);
                if (!response.ok) throw new Error(response.status === 404 ? 'No lyrics found in Lyrics.ovh for this track.' : 'Lyrics.ovh could not load lyrics right now.');
                const data = await response.json() as { lyrics?: string };
                lyrics = data.lyrics || '';
            }
            if (requestId !== lyricsRequest) return;
            lyrics = lyrics
                .replace(/\\n/g, '\n')
                .replace(/<br\s*\/?>/gi, '\n')
                .replace(/\r\n?/g, '\n')
                .trim();
            if (!lyrics) throw new Error('No lyrics found for this track.');
            lyStatus.hidden = true; lyBody.hidden = false; lyBody.textContent = lyrics;
            panel.dataset.syncedLyrics = synced || '';
        } catch (error) {
            if (requestId !== lyricsRequest) return;
            lyStatus.hidden = false; lyBody.hidden = true;
            lyStatus.textContent = error instanceof Error ? error.message : 'Lyrics are unavailable right now.';
        }
    }

    let i = Math.floor(Math.random() * tracks.length), player: any = null, ready = false, playing = false, scrubbing = false;
    let playerReadyPromise: Promise<void> | null = null;
    let lyricLine = '';

    window.addEventListener('quesz:pause-onrepeat', () => {
        if (player && ready) player.pauseVideo();
    });

    const subText = () => lyricLine || tracks[i]!.artist;

    function show() {
        const t = tracks[i]!;
        cover.src = t.cover || `https://i.ytimg.com/vi/${t.id}/hqdefault.jpg`;
        title.textContent = t.title;
        lyricLine = '';
        sub.textContent = subText();
        lyTitle.textContent = t.title; lyArtist.textContent = t.artist;
        (panel.querySelector('.ly-genius') as HTMLAnchorElement).href = `https://genius.com/search?q=${encodeURIComponent(`${t.artist} ${t.title}`)}`;
        (panel.querySelector('.ly-mxm') as HTMLAnchorElement).href = `https://www.musixmatch.com/search/${encodeURIComponent(`${t.artist} ${t.title}`)}`;
        if (panel.classList.contains('open')) void loadLyrics('lrclib');
        setProgress(0); tl.textContent = '0:00'; tr.textContent = '0:00';
    }

    function setProgress(p: number) {
        const pct = Math.max(0, Math.min(1, p)) * 100;
        fill.style.width = pct + '%'; knob.style.left = pct + '%';
        seek.setAttribute('aria-valuenow', String(Math.round(pct)));
    }

    function setPlaying(v: boolean) {
        playing = v;
        root.classList.toggle('playing', v);
        play.setAttribute('aria-label', v ? 'Pause' : 'Play');
        play.setAttribute('aria-pressed', String(v));
    }

    async function ensurePlayer() {
        if (ready) return;
        if (playerReadyPromise) return playerReadyPromise;
        playerReadyPromise = (async () => {
            await loadYT();
            await new Promise<void>((resolve) => {
                player = new window.YT.Player(root.querySelector('.yt-host'), {
                    width: 200, height: 200, videoId: tracks[i]!.id,
                    playerVars: { playsinline: 1, controls: 0 },
                    events: {
                        onReady: () => { ready = true; player.setVolume(Number(volume.value)); resolve(); },
                        onStateChange: (e: any) => {
                            setPlaying(e.data === 1);
                            if (e.data === 0) void go(1, true);
                        },
                    },
                });
            });
        })();
        return playerReadyPromise;
    }

    async function toggle() {
        await ensurePlayer();
        if (!ready) return;
        playing ? player.pauseVideo() : player.playVideo();
    }

    async function go(d: number, autoplay = playing) {
        i = (i + d + tracks.length) % tracks.length;
        show();
        if (player && ready) {
            if (autoplay) player.loadVideoById(tracks[i]!.id);
            else player.cueVideoById(tracks[i]!.id);
        }
    }

    function seekTo(clientX: number) {
        const r = seek.getBoundingClientRect();
        const p = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
        setProgress(p);
        if (ready) player.seekTo(p * (player.getDuration() || 0), true);
    }

    play.addEventListener('click', () => void toggle());
    $('.prev').addEventListener('click', () => void go(-1));
    $('.next').addEventListener('click', () => void go(1));
    volume.addEventListener('input', () => {
        volume.style.setProperty('--volume', `${volume.value}%`);
        updateVolumeIcon();
        if (ready) player.setVolume(Number(volume.value));
    });
    lyricsToggle.addEventListener('click', () => setLyricsOpen(!panel.classList.contains('open')));
    panel.querySelector('.ly-close')!.addEventListener('click', () => setLyricsOpen(false));
    sourceButtons.forEach((button) => button.addEventListener('click', () => void loadLyrics(button.dataset.provider!)));
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && panel.classList.contains('open')) setLyricsOpen(false); });

    seek.addEventListener('pointerdown', (e) => {
        scrubbing = true; root.classList.add('scrub');
        seek.setPointerCapture(e.pointerId); seekTo(e.clientX);
    });
    seek.addEventListener('pointermove', (e) => { if (scrubbing) seekTo(e.clientX); });
    const stop = () => { scrubbing = false; root.classList.remove('scrub'); };
    seek.addEventListener('pointerup', stop);
    seek.addEventListener('pointercancel', stop);
    seek.addEventListener('keydown', (e) => {
        if (!ready) return;
        if (e.key === 'ArrowRight') player.seekTo(player.getCurrentTime() + 5, true);
        if (e.key === 'ArrowLeft') player.seekTo(Math.max(0, player.getCurrentTime() - 5), true);
    });
    seek.tabIndex = 0;

    setInterval(() => {
        if (!ready || !player) return;
        let t = 0, d = 0;
        try { t = player.getCurrentTime(); d = player.getDuration(); } catch { return; }
        if (!scrubbing && d > 0) setProgress(t / d);
        tl.textContent = fmt(t); tr.textContent = fmt(d);
        const lines = tracks[i]!.lyrics;
        if (lines?.length) {
            let line = '';
            for (const [at, text] of lines) { if (t >= at) line = text; else break; }
            if (line !== lyricLine) { lyricLine = line; sub.textContent = subText(); }
        }
    }, 250);

    volume.style.setProperty('--volume', `${volume.value}%`);
    updateVolumeIcon();
    show();
    void ensurePlayer().catch(() => { /* The player remains available if YouTube is temporarily blocked. */ });
}
