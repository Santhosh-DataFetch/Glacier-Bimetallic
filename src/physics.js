/** Clamps a numeric value between inclusive min and max bounds. */
export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/** Linearly interpolates between a and b by normalized factor t. */
export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/** Returns true when two axis-aligned bounding boxes overlap. */
export function aabbOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

const WORLD_BOUNDS = { minX: 8, maxX: 1272 };

/**
 * Resolves player movement against solid platforms, one-way decks, moving platforms,
 * and angled bimetallic bridges without jitter or ledge snagging.
 */
export function resolvePlayerWorldCollisions(player, level, dt) {
  const prevX = player.x;
  const prevY = player.y;
  const prevFootY = prevY + player.h;

  // Apply moving platform carry from previous frame before integrating own velocity
  if (player.carriedByPlatform) {
    player.x += player.carriedByPlatform.dx;
    player.y += player.carriedByPlatform.dy;
  }

  // Horizontal integration
  player.x += player.vx * dt;

  // Keep player inside horizontal world bounds
  if (player.x < WORLD_BOUNDS.minX) {
    player.x = WORLD_BOUNDS.minX;
    player.vx = 0;
  } else if (player.x + player.w > WORLD_BOUNDS.maxX) {
    player.x = WORLD_BOUNDS.maxX - player.w;
    player.vx = 0;
  }

  const allSolidPlatforms = [...level.platforms, ...level.movingPlatforms];

  // Horizontal collision only against full solid blocks (not one-way decks)
  for (const plat of allSolidPlatforms) {
    if (plat.oneWay) continue;
    if (aabbOverlap(player, plat)) {
      // Allow stepping smoothly onto a platform if feet are within 6px of top (for bridge-to-ledge transitions)
      const footDepth = player.y + player.h - plat.y;
      if (footDepth > 0 && footDepth <= 10 && player.vy >= 0) {
        continue;
      }
      if (prevX + player.w <= plat.x + 4) {
        player.x = plat.x - player.w;
        player.vx = 0;
      } else if (prevX >= plat.x + plat.w - 4) {
        player.x = plat.x + plat.w;
        player.vx = 0;
      }
    }
  }

  // Vertical integration
  player.y += player.vy * dt;

  const wasOnGround = player.onGround;
  const wasBridgeId = player.onBridgeId;
  player.onGround = false;
  player.carriedByPlatform = null;
  player.onBridgeId = null;

  // Vertical collision with solid & one-way platforms
  for (const plat of allSolidPlatforms) {
    if (!aabbOverlap(player, plat)) continue;

    if (plat.oneWay) {
      if (player.vy >= 0 && prevFootY <= plat.y + 10) {
        player.y = plat.y - player.h;
        player.vy = 0;
        player.onGround = true;
        player.groundSurface = plat.surface || 'metal';
        if (plat.isMoving) {
          player.carriedByPlatform = plat;
        }
      }
      continue;
    }

    // Solid block vertical resolution
    if (player.vy >= 0 && prevFootY <= plat.y + 14) {
      player.y = plat.y - player.h;
      player.vy = 0;
      player.onGround = true;
      player.groundSurface = plat.surface || 'snow';
      if (plat.isMoving) {
        player.carriedByPlatform = plat;
      }
    } else if (player.vy < 0 && prevY >= plat.y + plat.h - 10) {
      player.y = plat.y + plat.h;
      player.vy = 0;
    }
  }

  // Sloped/rotating bimetallic bridge collisions
  for (const bridge of level.bridges) {
    const seg = bridge.getSurfaceSegment();
    const minX = Math.min(seg.x1, seg.x2);
    const maxX = Math.max(seg.x1, seg.x2);
    const leftY = seg.x1 <= seg.x2 ? seg.y1 : seg.y2;
    const rightY = seg.x1 <= seg.x2 ? seg.y2 : seg.y1;

    const footLeft = player.x + 4;
    const footRight = player.x + player.w - 4;
    if (footRight < minX - 2 || footLeft > maxX + 2) continue;

    // Sample contact X near player center, biased slightly toward bridge interior at edges
    const centerX = clamp(player.x + player.w * 0.5, minX, maxX);
    const span = Math.max(1, maxX - minX);
    const t = clamp((centerX - minX) / span, 0, 1);
    const surfY = leftY + t * (rightY - leftY);

    const currFootY = player.y + player.h;
    const wasOnThisBridge = wasOnGround && wasBridgeId === bridge.id;

    // Snap down onto bridge if descending or walking along its slope
    const snapTolerance = wasOnThisBridge ? 18 : 12;
    if (player.vy >= -25 && prevFootY <= surfY + snapTolerance && currFootY >= surfY - (wasOnThisBridge ? 14 : 4)) {
      player.y = surfY - player.h;
      player.vy = 0;
      player.onGround = true;
      player.groundSurface = 'metal';
      player.onBridgeId = bridge.id;
    }
  }

  // Edge detection telemetry (useful for subtle leaning/dust effects)
  player.atLedgeEdge = false;
  if (player.onGround && !player.onBridgeId) {
    const probeLeft = player.x + 2;
    const probeRight = player.x + player.w - 2;
    const footY = player.y + player.h + 2;
    let leftSupported = false;
    let rightSupported = false;
    for (const plat of allSolidPlatforms) {
      if (footY >= plat.y && footY <= plat.y + 12) {
        if (probeLeft >= plat.x && probeLeft <= plat.x + plat.w) leftSupported = true;
        if (probeRight >= plat.x && probeRight <= plat.x + plat.w) rightSupported = true;
      }
    }
    if (leftSupported !== rightSupported) {
      player.atLedgeEdge = true;
    }
  }
}
