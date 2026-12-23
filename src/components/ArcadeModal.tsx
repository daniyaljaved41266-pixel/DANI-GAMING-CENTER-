import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Trophy,
  Keyboard,
  Mouse,
} from 'lucide-react';
import { GameItem } from '../types/gaming';
import { sound } from '../utils/sound';

interface ArcadeModalProps {
  game: GameItem | null;
  highScore: number;
  onClose: () => void;
  onHighScore: (gameId: string, score: number) => void;
}

type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

interface HudSnapshot {
  score: number;
  secondaryLabel: string;
  secondaryValue: string;
  integrityLabel: string;
  integrity: number;
  maxIntegrity: number;
  statusNote: string;
}

export function ArcadeModal({
  game,
  highScore,
  onClose,
  onHighScore,
}: ArcadeModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');
  const [muted, setMuted] = useState(sound.isMuted());
  const [hud, setHud] = useState<HudSnapshot>({
    score: 0,
    secondaryLabel: 'Combo',
    secondaryValue: 'x1',
    integrityLabel: 'Integrity',
    integrity: 100,
    maxIntegrity: 100,
    statusNote: '',
  });
  const [finalScore, setFinalScore] = useState(0);
  const [isNewRecord, setIsNewRecord] = useState(false);
  const [runId, setRunId] = useState(0);

  const phaseRef = useRef<GamePhase>('TITLE_MENU');
  const highScoreRef = useRef(highScore);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    highScoreRef.current = highScore;
  }, [highScore]);

  useEffect(() => {
    if (!game) return;
    setPhase('TITLE_MENU');
    setFinalScore(0);
    setIsNewRecord(false);
    setRunId(0);
    setHud({
      score: 0,
      secondaryLabel:
        game.playMode === 'shoot'
          ? 'Ammo'
          : game.playMode === 'race'
            ? 'Speed'
            : game.playMode === 'horror'
              ? 'Battery'
              : game.playMode === 'relic'
                ? 'Depth'
                : 'Combo',
      secondaryValue:
        game.playMode === 'shoot'
          ? '10/10'
          : game.playMode === 'race'
            ? '210 km/h'
            : game.playMode === 'horror'
              ? '100%'
              : game.playMode === 'relic'
                ? 'Lv 1'
                : 'x1',
      integrityLabel:
        game.playMode === 'race'
          ? 'Shield'
          : game.playMode === 'horror'
            ? 'Sanity'
            : 'Health',
      integrity: 100,
      maxIntegrity: 100,
      statusNote: '',
    });
  }, [game]);

  // Escape to close & Space/P pause handler when active
  useEffect(() => {
    if (!game) return;
    const handleGlobalKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
      if ((e.key === 'p' || e.key === 'P') && (phaseRef.current === 'PLAYING' || phaseRef.current === 'PAUSED')) {
        setPhase((prev) => (prev === 'PLAYING' ? 'PAUSED' : 'PLAYING'));
      }
    };
    window.addEventListener('keydown', handleGlobalKey);
    return () => {
      window.removeEventListener('keydown', handleGlobalKey);
    };
  }, [game, onClose]);

  // Main Canvas Game Loop (restarts only when game or runId changes)
  useEffect(() => {
    if (!game || runId === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 800;
    const H = 480;
    canvas.width = W;
    canvas.height = H;

    const diff = game.difficultyScale || 1;
    const keys = new Set<string>();
    let pointerX = W / 2;
    let pointerY = H / 2;
    let pointerActive = false;

    let score = 0;
    let integrity = 100;
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let lastHudPush = 0;

    // Shared particles
    const particles: { x: number; y: number; vx: number; vy: number; life: number; maxLife: number; color: string; size: number }[] = [];
    const spawnBurst = (x: number, y: number, color: string, count = 12, speed = 170) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = (0.4 + Math.random() * 0.8) * speed;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color,
          size: 2 + Math.random() * 3,
        });
      }
    };

    const endRun = (computedScore: number) => {
      const clean = Math.max(0, Math.round(computedScore));
      sound.gameOver();
      setHud((prev) => ({
        ...prev,
        score: clean,
        integrity: 0,
      }));
      setFinalScore(clean);
      if (clean > highScoreRef.current) {
        setIsNewRecord(true);
        onHighScore(game.id, clean);
      } else {
        setIsNewRecord(false);
      }
      setPhase('GAME_OVER');
    };

    // Action Slasher State
    const slashState = {
      px: W / 2,
      py: H / 2,
      dashCd: 0,
      slashTimer: 0,
      slashAngle: 0,
      combo: 1,
      comboTimer: 0,
      spawnTimer: 0.4,
      enemies: [] as { x: number; y: number; r: number; speed: number; hp: number }[],
      shake: 0,
    };

    // Adventure Relic State
    const relicState = {
      px: W / 2,
      py: H - 100,
      dashCd: 0,
      invuln: 0,
      level: 1,
      collected: 0,
      hazardTimer: 0.7,
      relic: { x: W / 2, y: 120, pulse: 0 },
      hazards: [] as { x: number; y: number; r: number; speed: number; warned: number }[],
      beams: [] as { y: number; timer: number; active: boolean }[],
      beamTimer: 3.5,
    };

    // Horror Flashlight State
    const horrorState = {
      battery: 100,
      pulseCd: 0,
      pulseFlash: 0,
      spawnTimer: 0.75,
      ghosts: [] as { x: number; y: number; r: number; speed: number; burn: number; maxBurn: number }[],
    };

    // Racing State
    const raceState = {
      lane: 1,
      carX: W / 2 - 60,
      speed: 220 * diff,
      roadOffset: 0,
      nitroTimer: 0,
      invuln: 0,
      spawnTimer: 0.65,
      boostTimer: 2.2,
      obstacles: [] as { lane: number; y: number; w: number; h: number; color: string }[],
      boosts: [] as { lane: number; y: number }[],
      rain: Array.from({ length: 48 }).map(() => ({
        x: Math.random() * W,
        y: Math.random() * H,
        l: 14 + Math.random() * 18,
        s: 420 + Math.random() * 340,
      })),
    };

    // Shooting State
    const shootState = {
      ammo: 10,
      maxAmmo: 10,
      reloading: 0,
      muzzle: 0,
      spawnTimer: 0.55,
      kills: 0,
      targets: [] as { x: number; y: number; r: number; maxHp: number; hp: number; life: number; maxLife: number; vx: number }[],
      floats: [] as { x: number; y: number; text: string; color: string; life: number }[],
    };

    const triggerSlash = () => {
      slashState.slashTimer = 0.18;
      slashState.slashAngle = Math.atan2(pointerY - slashState.py, pointerX - slashState.px);
      sound.slash();
      let hitCount = 0;
      for (let i = slashState.enemies.length - 1; i >= 0; i--) {
        const e = slashState.enemies[i];
        const dist = Math.hypot(e.x - slashState.px, e.y - slashState.py);
        if (dist <= 118 + e.r) {
          hitCount++;
          slashState.combo = Math.min(12, slashState.combo + 1);
          slashState.comboTimer = 2.4;
          score += 50 * slashState.combo;
          spawnBurst(e.x, e.y, '#FF2432', 14, 210);
          slashState.enemies.splice(i, 1);
        }
      }
      if (hitCount > 0) {
        sound.hit();
        slashState.shake = 6;
      }
    };

    const triggerShot = (cx: number, cy: number) => {
      if (shootState.reloading > 0) return;
      if (shootState.ammo <= 0) {
        shootState.reloading = 1.0;
        sound.reload();
        return;
      }
      shootState.ammo -= 1;
      shootState.muzzle = 0.09;
      sound.shot();
      spawnBurst(cx, cy, '#FF4D58', 6, 120);

      for (let i = shootState.targets.length - 1; i >= 0; i--) {
        const t = shootState.targets[i];
        const d = Math.hypot(cx - t.x, cy - t.y);
        if (d <= t.r + 8) {
          const isCrit = d <= t.r * 0.44;
          t.hp -= isCrit ? 2 : 1;
          if (t.hp <= 0) {
            const pts = (isCrit ? 200 : 100) * (t.maxHp > 1 ? 1.5 : 1);
            score += Math.round(pts);
            shootState.kills++;
            spawnBurst(t.x, t.y, isCrit ? '#FFFFFF' : '#E50914', 16, 220);
            shootState.floats.push({
              x: t.x,
              y: t.y - 16,
              text: isCrit ? `CRIT +${Math.round(pts)}` : `+${Math.round(pts)}`,
              color: isCrit ? '#FFFFFF' : '#FF3B47',
              life: 0.7,
            });
            sound.hit();
            shootState.targets.splice(i, 1);
          } else {
            shootState.floats.push({ x: t.x, y: t.y - 12, text: 'ARMOR', color: '#F59E0B', life: 0.5 });
          }
          break;
        }
      }

      if (shootState.ammo === 0) {
        shootState.reloading = 1.0;
        sound.reload();
      }
    };

    const getCanvasCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / (rect.width || 1)) * W,
        y: ((clientY - rect.top) / (rect.height || 1)) * H,
      };
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const lower = e.key.toLowerCase();
      keys.add(lower);

      if (phaseRef.current !== 'PLAYING') return;

      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(lower)) {
        e.preventDefault();
      }

      if (game.playMode === 'slash') {
        if (lower === ' ') triggerSlash();
        if (lower === 'shift' && slashState.dashCd <= 0) {
          slashState.dashCd = 0.85;
          const dx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
          const dy = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
          const ang = dx || dy ? Math.atan2(dy, dx) : slashState.slashAngle;
          slashState.px = Math.max(36, Math.min(W - 36, slashState.px + Math.cos(ang) * 95));
          slashState.py = Math.max(36, Math.min(H - 36, slashState.py + Math.sin(ang) * 95));
          spawnBurst(slashState.px, slashState.py, '#FFFFFF', 10, 140);
          sound.boost();
        }
      }

      if (game.playMode === 'relic' && (lower === 'shift' || lower === ' ') && relicState.dashCd <= 0) {
        relicState.dashCd = 1.1;
        relicState.invuln = 0.35;
        sound.boost();
        spawnBurst(relicState.px, relicState.py, '#FF5964', 10, 120);
      }

      if (game.playMode === 'race') {
        if (lower === 'a' || lower === 'arrowleft') {
          raceState.lane = Math.max(0, raceState.lane - 1);
          sound.click();
        }
        if (lower === 'd' || lower === 'arrowright') {
          raceState.lane = Math.min(3, raceState.lane + 1);
          sound.click();
        }
        if ((lower === 'w' || lower === 'arrowup' || lower === ' ') && raceState.nitroTimer <= 0) {
          raceState.nitroTimer = 1.4;
          sound.boost();
        }
      }

      if (game.playMode === 'horror' && lower === ' ' && horrorState.pulseCd <= 0) {
        horrorState.pulseCd = 4.0;
        horrorState.pulseFlash = 0.55;
        sound.banish();
        horrorState.ghosts.forEach((g) => {
          spawnBurst(g.x, g.y, '#FF2432', 12, 160);
          score += 75;
        });
        horrorState.ghosts = [];
      }

      if (game.playMode === 'shoot' && lower === 'r' && shootState.reloading <= 0 && shootState.ammo < shootState.maxAmmo) {
        shootState.reloading = 0.95;
        sound.reload();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keys.delete(e.key.toLowerCase());
    };

    const onPointerMove = (e: PointerEvent) => {
      const pos = getCanvasCoords(e.clientX, e.clientY);
      pointerX = pos.x;
      pointerY = pos.y;
      pointerActive = true;
    };

    const onPointerDown = (e: PointerEvent) => {
      const pos = getCanvasCoords(e.clientX, e.clientY);
      pointerX = pos.x;
      pointerY = pos.y;
      pointerActive = true;

      if (phaseRef.current !== 'PLAYING') return;

      if (game.playMode === 'slash') {
        triggerSlash();
      } else if (game.playMode === 'shoot') {
        triggerShot(pos.x, pos.y);
      } else if (game.playMode === 'race') {
        if (pos.x < W / 2) {
          raceState.lane = Math.max(0, raceState.lane - 1);
        } else {
          raceState.lane = Math.min(3, raceState.lane + 1);
        }
        sound.click();
      } else if (game.playMode === 'horror' && horrorState.pulseCd <= 0) {
        horrorState.pulseCd = 4.0;
        horrorState.pulseFlash = 0.55;
        sound.banish();
        horrorState.ghosts.forEach((g) => {
          spawnBurst(g.x, g.y, '#FF2432', 12, 160);
          score += 75;
        });
        horrorState.ghosts = [];
      }
    };

    const onBlur = () => {
      keys.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);

    const drawGridBg = (strokeAlpha = 0.05) => {
      ctx.fillStyle = '#09090C';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = `rgba(255,255,255,${strokeAlpha})`;
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 48) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y += 48) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    };

    const tick = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));

      if (phaseRef.current === 'PLAYING') {
        elapsed += dt;

        // ===== ACTION SLASH =====
        if (game.playMode === 'slash') {
          const speed = 310;
          const mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
          const my = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
          slashState.px = Math.max(32, Math.min(W - 32, slashState.px + mx * speed * dt));
          slashState.py = Math.max(32, Math.min(H - 32, slashState.py + my * speed * dt));
          slashState.dashCd = Math.max(0, slashState.dashCd - dt);
          slashState.slashTimer = Math.max(0, slashState.slashTimer - dt);
          slashState.shake = Math.max(0, slashState.shake - dt * 28);
          if (slashState.comboTimer > 0) {
            slashState.comboTimer -= dt;
            if (slashState.comboTimer <= 0) slashState.combo = 1;
          }

          slashState.spawnTimer -= dt;
          if (slashState.spawnTimer <= 0) {
            const edge = Math.floor(Math.random() * 4);
            let ex = 0;
            let ey = 0;
            if (edge === 0) {
              ex = Math.random() * W;
              ey = -22;
            } else if (edge === 1) {
              ex = W + 22;
              ey = Math.random() * H;
            } else if (edge === 2) {
              ex = Math.random() * W;
              ey = H + 22;
            } else {
              ex = -22;
              ey = Math.random() * H;
            }
            slashState.enemies.push({
              x: ex,
              y: ey,
              r: 15,
              speed: (95 + Math.min(130, elapsed * 3.8)) * diff,
              hp: 1,
            });
            slashState.spawnTimer = Math.max(0.32, (1.15 - elapsed * 0.015) / diff);
          }

          for (let i = slashState.enemies.length - 1; i >= 0; i--) {
            const e = slashState.enemies[i];
            const ang = Math.atan2(slashState.py - e.y, slashState.px - e.x);
            e.x += Math.cos(ang) * e.speed * dt;
            e.y += Math.sin(ang) * e.speed * dt;
            if (Math.hypot(e.x - slashState.px, e.y - slashState.py) < e.r + 18) {
              integrity -= 20;
              slashState.combo = 1;
              slashState.shake = 10;
              spawnBurst(slashState.px, slashState.py, '#E50914', 18, 220);
              sound.damage();
              slashState.enemies.splice(i, 1);
              if (integrity <= 0) {
                endRun(score);
                return;
              }
            }
          }

          ctx.save();
          if (slashState.shake > 0) {
            ctx.translate((Math.random() - 0.5) * slashState.shake, (Math.random() - 0.5) * slashState.shake);
          }
          drawGridBg(0.055);

          // Center emblem glow
          const bgGrad = ctx.createRadialGradient(slashState.px, slashState.py, 10, slashState.px, slashState.py, 180);
          bgGrad.addColorStop(0, 'rgba(229,9,20,0.2)');
          bgGrad.addColorStop(1, 'rgba(229,9,20,0)');
          ctx.fillStyle = bgGrad;
          ctx.fillRect(0, 0, W, H);

          // Slash arc
          if (slashState.slashTimer > 0) {
            ctx.save();
            ctx.strokeStyle = '#FF2432';
            ctx.lineWidth = 14 * (slashState.slashTimer / 0.18);
            ctx.beginPath();
            ctx.arc(slashState.px, slashState.py, 92, slashState.slashAngle - 1.35, slashState.slashAngle + 1.35);
            ctx.stroke();
            ctx.strokeStyle = 'rgba(255,255,255,0.85)';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.arc(slashState.px, slashState.py, 96, slashState.slashAngle - 1.15, slashState.slashAngle + 1.15);
            ctx.stroke();
            ctx.restore();
          }

          // Slash range ring hint
          ctx.strokeStyle = 'rgba(229,9,20,0.22)';
          ctx.lineWidth = 1;
          ctx.setLineDash([6, 8]);
          ctx.beginPath();
          ctx.arc(slashState.px, slashState.py, 114, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          // Enemies
          slashState.enemies.forEach((e) => {
            ctx.fillStyle = '#1E080B';
            ctx.strokeStyle = '#FF2432';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(e.x, e.y, e.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#FF5964';
            ctx.beginPath();
            ctx.arc(e.x, e.y, 4.5, 0, Math.PI * 2);
            ctx.fill();
          });

          // Player
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#E50914';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(slashState.px, slashState.py, 17, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }

        // ===== ADVENTURE RELIC =====
        if (game.playMode === 'relic') {
          const speed = 285;
          const mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
          const my = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
          if (mx || my) {
            relicState.px = Math.max(28, Math.min(W - 28, relicState.px + mx * speed * dt));
            relicState.py = Math.max(28, Math.min(H - 28, relicState.py + my * speed * dt));
          } else if (pointerActive) {
            relicState.px += (pointerX - relicState.px) * Math.min(1, dt * 6.5);
            relicState.py += (pointerY - relicState.py) * Math.min(1, dt * 6.5);
          }

          relicState.dashCd = Math.max(0, relicState.dashCd - dt);
          relicState.invuln = Math.max(0, relicState.invuln - dt);
          relicState.relic.pulse += dt * 4;

          if (Math.hypot(relicState.px - relicState.relic.x, relicState.py - relicState.relic.y) < 34) {
            relicState.collected++;
            relicState.level = 1 + Math.floor(relicState.collected / 4);
            score += 120 * relicState.level;
            sound.score();
            spawnBurst(relicState.relic.x, relicState.relic.y, '#FF4B56', 18, 190);
            relicState.relic = {
              x: 70 + Math.random() * (W - 140),
              y: 70 + Math.random() * (H - 140),
              pulse: 0,
            };
          }

          relicState.hazardTimer -= dt;
          if (relicState.hazardTimer <= 0) {
            relicState.hazards.push({
              x: 36 + Math.random() * (W - 72),
              y: -25,
              r: 18 + Math.random() * 14,
              speed: (145 + relicState.level * 22) * diff,
              warned: 0.45,
            });
            relicState.hazardTimer = Math.max(0.28, (0.95 - relicState.level * 0.06) / diff);
          }

          relicState.beamTimer -= dt;
          if (relicState.beamTimer <= 0) {
            relicState.beams.push({ y: 65 + Math.random() * (H - 130), timer: 1.45, active: false });
            relicState.beamTimer = Math.max(2.0, 4.2 / diff);
          }

          drawGridBg(0.04);

          // Lantern ambient glow
          const lg = ctx.createRadialGradient(relicState.px, relicState.py, 10, relicState.px, relicState.py, 210);
          lg.addColorStop(0, 'rgba(229,9,20,0.22)');
          lg.addColorStop(0.55, 'rgba(120,10,16,0.08)');
          lg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lg;
          ctx.fillRect(0, 0, W, H);

          // Sweeping beams
          for (let i = relicState.beams.length - 1; i >= 0; i--) {
            const b = relicState.beams[i];
            b.timer -= dt;
            b.active = b.timer < 0.45;
            if (b.active) {
              ctx.fillStyle = 'rgba(255,36,50,0.78)';
              ctx.fillRect(0, b.y - 10, W, 20);
              if (relicState.invuln <= 0 && Math.abs(relicState.py - b.y) < 22) {
                integrity -= 25;
                relicState.invuln = 0.7;
                sound.damage();
                if (integrity <= 0) {
                  endRun(score);
                  return;
                }
              }
            } else {
              ctx.strokeStyle = 'rgba(255,36,50,0.35)';
              ctx.lineWidth = 2;
              ctx.setLineDash([12, 10]);
              ctx.beginPath();
              ctx.moveTo(0, b.y);
              ctx.lineTo(W, b.y);
              ctx.stroke();
              ctx.setLineDash([]);
            }
            if (b.timer <= 0) relicState.beams.splice(i, 1);
          }

          // Relic diamond
          const rx = relicState.relic.x;
          const ry = relicState.relic.y;
          const rs = 15 + Math.sin(relicState.relic.pulse) * 3;
          ctx.fillStyle = '#FF2432';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(rx, ry - rs);
          ctx.lineTo(rx + rs * 0.85, ry);
          ctx.lineTo(rx, ry + rs);
          ctx.lineTo(rx - rs * 0.85, ry);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Hazards (falling basalt)
          for (let i = relicState.hazards.length - 1; i >= 0; i--) {
            const h = relicState.hazards[i];
            h.y += h.speed * dt;
            ctx.fillStyle = '#24242D';
            ctx.strokeStyle = '#DC2626';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(h.x, h.y, h.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            if (relicState.invuln <= 0 && Math.hypot(h.x - relicState.px, h.y - relicState.py) < h.r + 14) {
              integrity -= 25;
              relicState.invuln = 0.65;
              sound.damage();
              spawnBurst(relicState.px, relicState.py, '#E50914', 15, 190);
              relicState.hazards.splice(i, 1);
              if (integrity <= 0) {
                endRun(score);
                return;
              }
            } else if (h.y > H + 40) {
              relicState.hazards.splice(i, 1);
            }
          }

          // Player explorer
          ctx.fillStyle = relicState.invuln > 0 ? 'rgba(255,255,255,0.45)' : '#FFFFFF';
          ctx.strokeStyle = '#E50914';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(relicState.px, relicState.py, 15, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // ===== HORROR FLASHLIGHT =====
        if (game.playMode === 'horror') {
          horrorState.pulseCd = Math.max(0, horrorState.pulseCd - dt);
          horrorState.pulseFlash = Math.max(0, horrorState.pulseFlash - dt);
          horrorState.battery = Math.min(100, horrorState.battery + dt * 5);

          horrorState.spawnTimer -= dt;
          if (horrorState.spawnTimer <= 0) {
            const side = Math.floor(Math.random() * 4);
            const gx = side === 0 ? Math.random() * W : side === 1 ? W + 24 : side === 2 ? Math.random() * W : -24;
            const gy = side === 0 ? -24 : side === 1 ? Math.random() * H : side === 2 ? H + 24 : Math.random() * H;
            horrorState.ghosts.push({
              x: gx,
              y: gy,
              r: 22,
              speed: (52 + Math.min(72, elapsed * 2.2)) * diff,
              burn: 0,
              maxBurn: 0.42,
            });
            horrorState.spawnTimer = Math.max(0.65, (1.7 - elapsed * 0.02) / diff);
          }

          // Pitch dark backdrop
          ctx.fillStyle = '#050507';
          ctx.fillRect(0, 0, W, H);

          // Corridor perspective lines
          ctx.strokeStyle = 'rgba(255,255,255,0.06)';
          ctx.lineWidth = 1;
          ctx.strokeRect(180, 108, 440, 264);
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(180, 108);
          ctx.moveTo(W, 0);
          ctx.lineTo(620, 108);
          ctx.moveTo(0, H);
          ctx.lineTo(180, 372);
          ctx.moveTo(W, H);
          ctx.lineTo(620, 372);
          ctx.stroke();

          // Flashlight beam cone
          const beamR = diff > 1.15 ? 92 : 112;
          const beamGrad = ctx.createRadialGradient(pointerX, pointerY, 12, pointerX, pointerY, beamR);
          beamGrad.addColorStop(0, 'rgba(255,244,244,0.34)');
          beamGrad.addColorStop(0.65, 'rgba(229,9,20,0.16)');
          beamGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = beamGrad;
          ctx.beginPath();
          ctx.arc(pointerX, pointerY, beamR, 0, Math.PI * 2);
          ctx.fill();

          // Ghosts
          for (let i = horrorState.ghosts.length - 1; i >= 0; i--) {
            const g = horrorState.ghosts[i];
            const ang = Math.atan2(H / 2 - g.y, W / 2 - g.x);
            g.x += Math.cos(ang) * g.speed * dt;
            g.y += Math.sin(ang) * g.speed * dt;

            const distToBeam = Math.hypot(g.x - pointerX, g.y - pointerY);
            const lit = distToBeam < beamR * 0.85;
            if (lit) {
              g.burn += dt;
              horrorState.battery = Math.max(0, horrorState.battery - dt * 12);
              if (g.burn >= g.maxBurn) {
                score += 110;
                sound.banish();
                spawnBurst(g.x, g.y, '#FF2432', 16, 170);
                horrorState.ghosts.splice(i, 1);
                continue;
              }
            }

            // Always draw faint crimson eyes even outside light so player has fair warning
            ctx.fillStyle = lit ? 'rgba(255,36,50,0.85)' : 'rgba(229,9,20,0.22)';
            ctx.beginPath();
            ctx.arc(g.x - 6, g.y - 3, lit ? 3.5 : 2, 0, Math.PI * 2);
            ctx.arc(g.x + 6, g.y - 3, lit ? 3.5 : 2, 0, Math.PI * 2);
            ctx.fill();

            if (lit) {
              ctx.strokeStyle = '#FF3B47';
              ctx.lineWidth = 2;
              ctx.beginPath();
              ctx.arc(g.x, g.y, g.r, 0, Math.PI * 2);
              ctx.stroke();
              // Burn ring
              ctx.strokeStyle = '#FFFFFF';
              ctx.beginPath();
              ctx.arc(g.x, g.y, g.r + 5, -Math.PI / 2, -Math.PI / 2 + (g.burn / g.maxBurn) * Math.PI * 2);
              ctx.stroke();
            }

            if (Math.hypot(g.x - W / 2, g.y - H / 2) < 28) {
              integrity -= 25;
              sound.damage();
              spawnBurst(W / 2, H / 2, '#E50914', 20, 200);
              horrorState.ghosts.splice(i, 1);
              if (integrity <= 0) {
                endRun(score);
                return;
              }
            }
          }

          // Safe center marker
          ctx.strokeStyle = 'rgba(255,255,255,0.28)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(W / 2, H / 2, 20, 0, Math.PI * 2);
          ctx.stroke();

          if (horrorState.pulseFlash > 0) {
            ctx.fillStyle = `rgba(229,9,20,${horrorState.pulseFlash * 0.5})`;
            ctx.fillRect(0, 0, W, H);
          }
        }

        // ===== RACING APEX =====
        if (game.playMode === 'race') {
          const laneW = 110;
          const roadW = laneW * 4;
          const roadX = (W - roadW) / 2;
          const targetX = roadX + raceState.lane * laneW + laneW / 2;
          raceState.carX += (targetX - raceState.carX) * Math.min(1, dt * 15);
          raceState.invuln = Math.max(0, raceState.invuln - dt);

          const baseSpeed = (220 + Math.min(190, elapsed * 5.2)) * diff;
          if (raceState.nitroTimer > 0) {
            raceState.nitroTimer -= dt;
            raceState.speed = baseSpeed + 135;
          } else {
            raceState.speed = baseSpeed;
          }
          raceState.roadOffset = (raceState.roadOffset + raceState.speed * 1.9 * dt) % 64;
          score += raceState.speed * dt * 0.12;

          raceState.spawnTimer -= dt;
          if (raceState.spawnTimer <= 0) {
            const lane = Math.floor(Math.random() * 4);
            raceState.obstacles.push({
              lane,
              y: -85,
              w: 58,
              h: 82,
              color: Math.random() > 0.4 ? '#23232B' : '#3A1115',
            });
            raceState.spawnTimer = Math.max(0.38, (1.02 - elapsed * 0.012) / diff);
          }

          raceState.boostTimer -= dt;
          if (raceState.boostTimer <= 0) {
            raceState.boosts.push({ lane: Math.floor(Math.random() * 4), y: -40 });
            raceState.boostTimer = 3.0;
          }

          // Background shoulders
          ctx.fillStyle = '#070709';
          ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#121217';
          ctx.fillRect(roadX, 0, roadW, H);

          // Red side barriers
          ctx.fillStyle = '#E50914';
          ctx.fillRect(roadX - 6, 0, 6, H);
          ctx.fillRect(roadX + roadW, 0, 6, H);

          // Lane dividers
          ctx.strokeStyle = 'rgba(255,255,255,0.22)';
          ctx.lineWidth = 3;
          ctx.setLineDash([28, 36]);
          ctx.lineDashOffset = -raceState.roadOffset;
          for (let i = 1; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(roadX + i * laneW, 0);
            ctx.lineTo(roadX + i * laneW, H);
            ctx.stroke();
          }
          ctx.setLineDash([]);

          // Boost strips
          for (let i = raceState.boosts.length - 1; i >= 0; i--) {
            const b = raceState.boosts[i];
            b.y += raceState.speed * 1.45 * dt;
            const bx = roadX + b.lane * laneW + laneW / 2;
            ctx.strokeStyle = '#FF2432';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(bx - 22, b.y + 10);
            ctx.lineTo(bx, b.y - 10);
            ctx.lineTo(bx + 22, b.y + 10);
            ctx.stroke();

            if (Math.abs(b.y - (H - 86)) < 42 && Math.abs(bx - raceState.carX) < 38) {
              score += 180;
              raceState.nitroTimer = 1.6;
              sound.boost();
              spawnBurst(raceState.carX, H - 86, '#FF2432', 12, 160);
              raceState.boosts.splice(i, 1);
            } else if (b.y > H + 40) {
              raceState.boosts.splice(i, 1);
            }
          }

          // Enemy traffic
          for (let i = raceState.obstacles.length - 1; i >= 0; i--) {
            const o = raceState.obstacles[i];
            o.y += raceState.speed * 1.38 * dt;
            const ox = roadX + o.lane * laneW + laneW / 2;
            ctx.fillStyle = o.color;
            ctx.strokeStyle = 'rgba(255,255,255,0.22)';
            ctx.lineWidth = 2;
            ctx.fillRect(ox - o.w / 2, o.y - o.h / 2, o.w, o.h);
            ctx.strokeRect(ox - o.w / 2, o.y - o.h / 2, o.w, o.h);
            // Headlights facing player
            ctx.fillStyle = '#FF3B47';
            ctx.fillRect(ox - o.w / 2 + 8, o.y + o.h / 2 - 8, 14, 5);
            ctx.fillRect(ox + o.w / 2 - 22, o.y + o.h / 2 - 8, 14, 5);

            if (
              raceState.invuln <= 0 &&
              Math.abs(ox - raceState.carX) < 42 &&
              Math.abs(o.y - (H - 86)) < 68
            ) {
              integrity -= 34;
              raceState.invuln = 0.8;
              sound.damage();
              spawnBurst(raceState.carX, H - 86, '#E50914', 20, 220);
              raceState.obstacles.splice(i, 1);
              if (integrity <= 0) {
                endRun(score);
                return;
              }
            } else if (o.y > H + 90) {
              raceState.obstacles.splice(i, 1);
            }
          }

          // Player hypercar
          const carY = H - 86;
          if (raceState.nitroTimer > 0) {
            ctx.fillStyle = 'rgba(255,36,50,0.65)';
            ctx.beginPath();
            ctx.moveTo(raceState.carX - 18, carY + 38);
            ctx.lineTo(raceState.carX, carY + 76);
            ctx.lineTo(raceState.carX + 18, carY + 38);
            ctx.closePath();
            ctx.fill();
          }
          ctx.fillStyle = raceState.invuln > 0 ? '#55555F' : '#16161C';
          ctx.strokeStyle = '#FF2432';
          ctx.lineWidth = 2.5;
          ctx.fillRect(raceState.carX - 27, carY - 38, 54, 76);
          ctx.strokeRect(raceState.carX - 27, carY - 38, 54, 76);
          ctx.fillStyle = '#E50914';
          ctx.fillRect(raceState.carX - 22, carY + 28, 16, 6);
          ctx.fillRect(raceState.carX + 6, carY + 28, 16, 6);

          // Rain streaks
          ctx.strokeStyle = 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 1;
          raceState.rain.forEach((drop) => {
            drop.y += drop.s * dt;
            if (drop.y > H) {
              drop.y = -20;
              drop.x = Math.random() * W;
            }
            ctx.beginPath();
            ctx.moveTo(drop.x, drop.y);
            ctx.lineTo(drop.x - 2, drop.y + drop.l);
            ctx.stroke();
          });
        }

        // ===== SHOOTING BREACH =====
        if (game.playMode === 'shoot') {
          shootState.muzzle = Math.max(0, shootState.muzzle - dt);
          if (shootState.reloading > 0) {
            shootState.reloading -= dt;
            if (shootState.reloading <= 0) {
              shootState.ammo = shootState.maxAmmo;
            }
          }

          shootState.spawnTimer -= dt;
          if (shootState.spawnTimer <= 0) {
            const heavy = Math.random() > 0.72;
            shootState.targets.push({
              x: 90 + Math.random() * (W - 180),
              y: 80 + Math.random() * (H - 180),
              r: heavy ? 34 : 26,
              maxHp: heavy ? 2 : 1,
              hp: heavy ? 2 : 1,
              life: Math.max(1.5, 3.0 / diff),
              maxLife: Math.max(1.5, 3.0 / diff),
              vx: (Math.random() - 0.5) * 90 * diff,
            });
            shootState.spawnTimer = Math.max(0.45, (1.15 - elapsed * 0.015) / diff);
          }

          drawGridBg(0.05);

          // Bunker depth frame
          ctx.strokeStyle = 'rgba(229,9,20,0.22)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(48, 42, W - 96, H - 84);

          for (let i = shootState.targets.length - 1; i >= 0; i--) {
            const t = shootState.targets[i];
            t.life -= dt;
            t.x += t.vx * dt;
            if (t.x < 70 || t.x > W - 70) t.vx *= -1;

            // Target body
            ctx.fillStyle = '#18181F';
            ctx.strokeStyle = t.maxHp > 1 ? '#F59E0B' : '#E50914';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Inner critical bullseye
            ctx.fillStyle = '#FF2432';
            ctx.beginPath();
            ctx.arc(t.x, t.y, t.r * 0.36, 0, Math.PI * 2);
            ctx.fill();

            // Shrinking timer ring
            const pct = Math.max(0, t.life / t.maxLife);
            ctx.strokeStyle = 'rgba(255,255,255,0.65)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(t.x, t.y, t.r + 7, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
            ctx.stroke();

            if (t.life <= 0) {
              integrity -= 20;
              sound.damage();
              spawnBurst(t.x, t.y, '#E50914', 12, 160);
              shootState.targets.splice(i, 1);
              if (integrity <= 0) {
                endRun(score);
                return;
              }
            }
          }

          // Floating damage/crit text
          for (let i = shootState.floats.length - 1; i >= 0; i--) {
            const f = shootState.floats[i];
            f.life -= dt;
            f.y -= 42 * dt;
            ctx.font = 'bold 14px "JetBrains Mono", monospace';
            ctx.fillStyle = f.color;
            ctx.textAlign = 'center';
            ctx.fillText(f.text, f.x, f.y);
            if (f.life <= 0) shootState.floats.splice(i, 1);
          }

          // Laser reticle
          ctx.strokeStyle = '#FF2432';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pointerX, pointerY, 18, 0, Math.PI * 2);
          ctx.moveTo(pointerX - 28, pointerY);
          ctx.lineTo(pointerX - 9, pointerY);
          ctx.moveTo(pointerX + 9, pointerY);
          ctx.lineTo(pointerX + 28, pointerY);
          ctx.moveTo(pointerX, pointerY - 28);
          ctx.lineTo(pointerX, pointerY - 9);
          ctx.moveTo(pointerX, pointerY + 9);
          ctx.lineTo(pointerX, pointerY + 28);
          ctx.stroke();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(pointerX, pointerY, 2.5, 0, Math.PI * 2);
          ctx.fill();

          if (shootState.muzzle > 0) {
            ctx.fillStyle = 'rgba(255,36,50,0.12)';
            ctx.fillRect(0, 0, W, H);
          }
        }

        // Particles update & draw
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life -= dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
          if (p.life <= 0) particles.splice(i, 1);
        }
        ctx.globalAlpha = 1;

        // Throttled HUD updates
        if (now - lastHudPush > 90) {
          lastHudPush = now;
          if (game.playMode === 'slash') {
            setHud({
              score: Math.round(score),
              secondaryLabel: 'Combo',
              secondaryValue: `x${slashState.combo}`,
              integrityLabel: 'Health',
              integrity: Math.max(0, integrity),
              maxIntegrity: 100,
              statusNote: slashState.dashCd > 0 ? 'Dash Recharging' : 'Dash Ready',
            });
          } else if (game.playMode === 'relic') {
            setHud({
              score: Math.round(score),
              secondaryLabel: 'Depth',
              secondaryValue: `Lv ${relicState.level}`,
              integrityLabel: 'Health',
              integrity: Math.max(0, integrity),
              maxIntegrity: 100,
              statusNote: `${relicState.collected} Relics`,
            });
          } else if (game.playMode === 'horror') {
            setHud({
              score: Math.round(score),
              secondaryLabel: 'Battery',
              secondaryValue: `${Math.round(horrorState.battery)}%`,
              integrityLabel: 'Sanity',
              integrity: Math.max(0, integrity),
              maxIntegrity: 100,
              statusNote: horrorState.pulseCd > 0 ? `Pulse ${horrorState.pulseCd.toFixed(1)}s` : 'Pulse Ready',
            });
          } else if (game.playMode === 'race') {
            setHud({
              score: Math.round(score),
              secondaryLabel: 'Speed',
              secondaryValue: `${Math.round(raceState.speed)} km/h`,
              integrityLabel: 'Shield',
              integrity: Math.max(0, integrity),
              maxIntegrity: 100,
              statusNote: raceState.nitroTimer > 0 ? 'Nitro Active' : 'Lane Clear',
            });
          } else {
            setHud({
              score: Math.round(score),
              secondaryLabel: 'Ammo',
              secondaryValue: shootState.reloading > 0 ? 'Reloading' : `${shootState.ammo}/${shootState.maxAmmo}`,
              integrityLabel: 'Armor',
              integrity: Math.max(0, integrity),
              maxIntegrity: 100,
              statusNote: `${shootState.kills} Eliminated`,
            });
          }
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, [game, runId, onHighScore]);

  if (!game) return null;

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    sound.setMuted(next);
  };

  const restart = () => {
    sound.click();
    setFinalScore(0);
    setIsNewRecord(false);
    setRunId((n) => n + 1);
    setPhase('PLAYING');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Play ${game.title}`}
    >
      <div className="relative flex w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-white/10 bg-[#0E0E12] shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <h2 className="truncate font-display text-2xl font-bold tracking-wide text-white">
              {game.title}
            </h2>
            <p className="text-xs text-zinc-400">
              {game.category}
              <span className="mx-1.5 text-zinc-600" aria-hidden="true">·</span>
              {game.modeLabel}
              <span className="mx-1.5 text-zinc-600" aria-hidden="true">·</span>
              Best: <span className="font-mono tabular-nums text-white">{highScore.toLocaleString()}</span>
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {(phase === 'PLAYING' || phase === 'PAUSED') && (
              <button
                type="button"
                onClick={() => setPhase(phase === 'PLAYING' ? 'PAUSED' : 'PLAYING')}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-200 transition-colors hover:border-[#E50914] hover:text-white cursor-pointer"
                aria-label={phase === 'PLAYING' ? 'Pause game' : 'Resume game'}
              >
                {phase === 'PLAYING' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>
            )}
            <button
              type="button"
              onClick={toggleMute}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-200 transition-colors hover:border-[#E50914] hover:text-white cursor-pointer"
              aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            >
              {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-zinc-200 transition-colors hover:bg-[#E50914] hover:text-white cursor-pointer"
              aria-label="Close game"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Live HUD strip */}
        {phase !== 'TITLE_MENU' && (
          <div className="grid grid-cols-3 items-center gap-4 border-b border-white/10 bg-[#121217] px-4 py-2.5 text-xs sm:px-6">
            <div>
              <span className="text-zinc-500">Score </span>
              <span className="font-mono text-sm font-semibold tabular-nums text-white">
                {hud.score.toLocaleString()}
              </span>
            </div>
            <div className="text-center">
              <span className="text-zinc-500">{hud.secondaryLabel} </span>
              <span className="font-mono text-sm font-semibold tabular-nums text-[#FF3B47]">
                {hud.secondaryValue}
              </span>
            </div>
            <div className="flex items-center justify-end gap-2">
              <span className="hidden text-zinc-500 sm:inline">{hud.integrityLabel}</span>
              <div className="h-2 w-20 overflow-hidden rounded-full bg-zinc-800 sm:w-28">
                <div
                  className="h-full bg-[#E50914] transition-transform duration-150 origin-left"
                  style={{ transform: `scaleX(${Math.max(0, Math.min(1, hud.integrity / hud.maxIntegrity))})` }}
                />
              </div>
              <span className="font-mono text-xs tabular-nums text-white">{hud.integrity}%</span>
            </div>
          </div>
        )}

        {/* Stage area */}
        <div className="relative aspect-[5/3] w-full bg-[#070709]">
          <canvas
            ref={canvasRef}
            className={`h-full w-full touch-none ${
              game.playMode === 'shoot' ? 'cursor-crosshair' : 'cursor-pointer'
            }`}
          />

          {/* Title overlay */}
          {phase === 'TITLE_MENU' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-black via-black/82 to-black/75 p-6 text-center">
              <h3 className="font-display text-4xl font-extrabold tracking-wide text-white sm:text-5xl">
                {game.title}
              </h3>
              <p className="mt-2 max-w-md text-sm text-zinc-300">{game.objective}</p>

              <div className="mt-6 grid w-full max-w-lg grid-cols-1 gap-2 sm:grid-cols-3">
                {game.controls.map((c) => (
                  <div
                    key={c.key}
                    className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 text-left"
                  >
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#FF3B47]">
                      {c.key.includes('Mouse') || c.key.includes('Click') ? (
                        <Mouse className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <Keyboard className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span className="truncate">{c.key}</span>
                    </div>
                    <p className="mt-1 text-xs text-zinc-300">{c.action}</p>
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={restart}
                className="glow-red glow-red-hover mt-7 inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-8 py-3 text-sm font-semibold text-white hover:bg-[#FF1E2B] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                Start Game
              </button>
            </div>
          )}

          {/* Paused overlay */}
          {phase === 'PAUSED' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/75 p-6 text-center backdrop-blur-sm">
              <h3 className="font-display text-4xl font-bold tracking-wide text-white">Paused</h3>
              <div className="mt-5 flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPhase('PLAYING')}
                  className="glow-red-hover inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#FF1E2B] cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-current" />
                  Resume
                </button>
                <button
                  type="button"
                  onClick={restart}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10 cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Restart
                </button>
              </div>
            </div>
          )}

          {/* Game Over overlay */}
          {phase === 'GAME_OVER' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/82 p-6 text-center backdrop-blur-sm">
              {isNewRecord && (
                <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF3B47]">
                  <Trophy className="h-4 w-4" />
                  New High Score
                </div>
              )}
              <h3 className="font-display text-4xl font-extrabold tracking-wide text-white sm:text-5xl">
                Run Complete
              </h3>
              <div className="mt-4 flex items-center gap-8 border-y border-white/10 py-3">
                <div>
                  <p className="text-xs text-zinc-400">Score</p>
                  <p className="font-mono text-2xl font-bold tabular-nums text-white">
                    {finalScore.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-zinc-400">Personal Best</p>
                  <p className="font-mono text-2xl font-bold tabular-nums text-[#FF3B47]">
                    {Math.max(finalScore, highScore).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={restart}
                  className="glow-red glow-red-hover inline-flex items-center gap-2 rounded-lg bg-[#E50914] px-7 py-2.5 text-sm font-semibold text-white hover:bg-[#FF1E2B] cursor-pointer"
                >
                  <RotateCcw className="h-4 w-4" />
                  Play Again
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-6 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  Back to Catalog
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
