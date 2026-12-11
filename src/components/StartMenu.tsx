import { Play, Trophy, Volume2, VolumeX } from 'lucide-react';
import {
  APP_AUTHOR,
  APP_CHANGELOG,
  APP_VERSION_NAME,
  CHARACTERS,
  CharacterId,
  DIFFICULTIES,
  DifficultyId,
  HighScores,
  WORLDS,
  WorldId,
} from '../types/game';
import { BanankoPreviewCanvas } from './BanankoPreviewCanvas';
import { CharacterPreviewCanvas } from './CharacterPreviewCanvas';
import { PWAInstallButton } from './PWAInstallButton';
import { WorldPreviewCanvas } from './WorldPreviewCanvas';

interface StartMenuProps {
  selectedCharacter: CharacterId;
  selectedWorld: WorldId;
  selectedDifficulty: DifficultyId;
  highScores: HighScores;
  isMuted: boolean;
  onSelectCharacter: (id: CharacterId) => void;
  onSelectWorld: (id: WorldId) => void;
  onSelectDifficulty: (id: DifficultyId) => void;
  onToggleMute: () => void;
  onStartGame: () => void;
}

export function StartMenu({
  selectedCharacter,
  selectedWorld,
  selectedDifficulty,
  highScores,
  isMuted,
  onSelectCharacter,
  onSelectWorld,
  onSelectDifficulty,
  onToggleMute,
  onStartGame,
}: StartMenuProps) {
  const activeDiff = DIFFICULTIES[selectedDifficulty];
  const currentRecord = highScores[selectedDifficulty];

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-3 sm:p-5 overflow-hidden">
      <div className="w-full max-w-2xl bg-white/92 backdrop-blur-md rounded-3xl border-2 border-slate-900/15 shadow-2xl p-4 sm:p-6 flex flex-col gap-3 sm:gap-3.5 max-h-full overflow-y-auto">
        {/* Top bar inside menu card */}
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-slate-900 leading-none">
              Veseli Polet
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
              Prečkaj ciljne črte nivojev in podri rekord
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 text-sm font-bold text-amber-700 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200">
              <Trophy className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="tabular-nums">Rekord: {currentRecord}</span>
            </div>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? 'Vklopi zvok' : 'Izklopi zvok'}
              title={isMuted ? 'Vklopi zvok' : 'Izklopi zvok'}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-800 border border-slate-300/80 transition-transform cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-5 h-5 text-rose-600" /> : <Volume2 className="w-5 h-5 text-sky-600" />}
            </button>
          </div>
        </div>

        {/* Character Selection */}
        <section aria-labelledby="heading-lik">
          <h2 id="heading-lik" className="text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
            Izberi lika
          </h2>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {CHARACTERS.map((char) => {
              const isSelected = char.id === selectedCharacter;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => onSelectCharacter(char.id)}
                  aria-pressed={isSelected}
                  className={`min-h-[44px] rounded-2xl p-2 sm:p-2.5 flex flex-col items-center text-center transition-all cursor-pointer border-2 ${
                    isSelected
                      ? 'bg-sky-50/90 border-sky-500 shadow-md -translate-y-0.5'
                      : 'bg-slate-50/80 border-slate-200 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <CharacterPreviewCanvas character={char.id} selected={isSelected} />
                  <span className="font-display font-bold text-sm sm:text-base text-slate-900 mt-0.5">
                    {char.name}
                  </span>
                  <span className="text-[11px] sm:text-xs text-slate-600 leading-tight mt-0.5 line-clamp-2">
                    {char.subtitle}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* World Selection */}
        <section aria-labelledby="heading-svet">
          <h2 id="heading-svet" className="text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
            Izberi svet
          </h2>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {WORLDS.map((world) => {
              const isSelected = world.id === selectedWorld;
              return (
                <button
                  key={world.id}
                  type="button"
                  onClick={() => onSelectWorld(world.id)}
                  aria-pressed={isSelected}
                  className={`min-h-[44px] rounded-2xl p-2 sm:p-2.5 flex flex-col items-center text-center transition-all cursor-pointer border-2 ${
                    isSelected
                      ? 'bg-emerald-50/85 border-emerald-500 shadow-md -translate-y-0.5'
                      : 'bg-slate-50/80 border-slate-200 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <WorldPreviewCanvas world={world.id} />
                  <span className="font-display font-bold text-xs sm:text-sm text-slate-900 mt-1.5 whitespace-nowrap">
                    {world.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Difficulty + Bananko Companion Card */}
        <section
          aria-labelledby="heading-tezavnost"
          className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 items-stretch pt-0.5"
        >
          {/* Difficulty Selection */}
          <div className="flex flex-col justify-between gap-2 bg-slate-50/90 rounded-2xl p-3 border border-slate-200">
            <div>
              <h2 id="heading-tezavnost" className="text-xs sm:text-sm font-bold text-slate-700">
                Težavnost
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">{activeDiff.description}</p>
            </div>

            <div
              role="group"
              aria-label="Izbira težavnosti"
              className="grid grid-cols-2 gap-1 p-1 bg-slate-200/70 rounded-xl"
            >
              {(['otroci', 'klasika'] as DifficultyId[]).map((diffId) => {
                const isSelected = diffId === selectedDifficulty;
                return (
                  <button
                    key={diffId}
                    type="button"
                    onClick={() => onSelectDifficulty(diffId)}
                    aria-pressed={isSelected}
                    className={`min-h-[44px] px-3 py-1.5 rounded-lg text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {DIFFICULTIES[diffId].name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bananko NPC Spotlight Card */}
          <div className="flex items-center gap-2.5 bg-amber-50/85 rounded-2xl p-2.5 sm:p-3 border border-amber-200">
            <BanankoPreviewCanvas world={selectedWorld} />
            <div className="min-w-0 flex-1 text-left">
              <div className="font-display font-bold text-base text-slate-900 leading-tight">
                Bananko
              </div>
              <p className="text-xs font-semibold text-amber-800 mt-0.5">
                Pazi na banano!
              </p>
              <p className="text-[11px] text-slate-600 leading-snug mt-0.5">
                {selectedWorld === 'antarktika'
                  ? 'Zimska opica · meče banane od 2. nivoja'
                  : 'Navihana opica · meče banane od 2. nivoja'}
              </p>
            </div>
          </div>
        </section>

        {/* Clean unboxed bonus legend */}
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-slate-600 font-medium border-t border-slate-200/80 pt-2">
          <span>Zvezdica +5</span>
          <span aria-hidden="true">·</span>
          <span>Prigrizek +10</span>
          <span aria-hidden="true">·</span>
          <span>Ščit 5s zaščita</span>
        </div>

        {/* Primary Play CTA + optional PWA home-screen shortcut */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            onClick={onStartGame}
            className="flex-1 min-h-[52px] rounded-2xl bg-gradient-to-b from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 active:translate-y-0.5 text-slate-950 font-display font-bold text-xl tracking-wide border-2 border-slate-900 shadow-[0_4px_0_#0f172a] active:shadow-[0_1px_0_#0f172a] flex items-center justify-center gap-2.5 transition-all cursor-pointer whitespace-nowrap"
          >
            <Play className="w-6 h-6 fill-slate-950" />
            <span>Igraj!</span>
          </button>

          <PWAInstallButton />
        </div>

        {/* Version name, changelog & author credit */}
        <div
          title={APP_CHANGELOG}
          className="flex flex-col gap-1 border-t border-slate-200/70 pt-2 text-[11px] text-slate-500"
        >
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
            <span className="font-semibold text-slate-600">{APP_VERSION_NAME}</span>
            <span className="truncate max-w-full">{APP_CHANGELOG}</span>
          </div>
          <div className="text-center font-display text-xs tracking-wide text-slate-500 pt-0.5">
            Izdelava by{' '}
            <span className="font-bold text-slate-800">{APP_AUTHOR.replace('Izdelava by ', '')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
