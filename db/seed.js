import db from "#db/client";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

async function seed() {
  for (let i = 1; i <= 20; i++) {
    await db.query(`INSERT INTO tracks (name, duration_ms) VALUES ($1, $2);`, [
      `Track ${i}`,
      i * 1000,
    ]);
  }

  for (let i = 1; i <= 10; i++) {
    await db.query(
      `INSERT INTO playlists (name, description) VALUES ($1, $2);`,
      [`Playlist ${i}`, `Description ${i}`]
    );
  }

  for (let i = 1; i <= 15; i++) {
    const playlistId = ((i - 1) % 10) + 1;
    const trackId = ((i - 1) % 20) + 1;
    await db.query(
      `INSERT INTO playlists_tracks (playlist_id, track_id)
       VALUES ($1, $2);`,
      [playlistId, trackId]
    );
  }
}
