import express from "express";
import db from "#db/client";

const app = express();
export default app;

app.use(express.json());

function parseId(raw) {
  const id = Number(raw);
  if (!Number.isInteger(id)) return null;
  return id;
}

app.get("/tracks", async (req, res, next) => {
  try {
    const { rows } = await db.query("SELECT * FROM tracks");
    res.status(200).json(rows);
  } catch (err) {
    next(err);
  }
});

app.get("/tracks/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.sendStatus(400);

    const { rows } = await db.query("SELECT * FROM tracks WHERE id = $1", [id]);
    const track = rows[0];
    if (!track) return res.sendStatus(404);

    res.status(200).json(track);
  } catch (err) {
    next(err);
  }
});

app.get("/playlists", async (req, res, next) => {
  try {
    const { rows } = await db.query("SELECT * FROM playlists");
    res.status(200).json(rows);
  } catch (err) {
    next(err);
  }
});

app.post("/playlists", async (req, res, next) => {
  try {
    if (!req.body) return res.sendStatus(400);
    const { name, description } = req.body;
    if (name == null || description == null) return res.sendStatus(400);

    const { rows } = await db.query(
      `INSERT INTO playlists (name, description)
       VALUES ($1, $2)
       RETURNING *;`,
      [name, description]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

app.get("/playlists/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (id === null) return res.sendStatus(400);

    const { rows } = await db.query("SELECT * FROM playlists WHERE id = $1", [
      id,
    ]);
    const playlist = rows[0];
    if (!playlist) return res.sendStatus(404);

    res.status(200).json(playlist);
  } catch (err) {
    next(err);
  }
});

app.get("/playlists/:id/tracks", async (req, res, next) => {
  try {
    const playlistId = parseId(req.params.id);
    if (playlistId === null) return res.sendStatus(400);

    const { rows: playlistRows } = await db.query(
      "SELECT * FROM playlists WHERE id = $1",
      [playlistId]
    );
    if (!playlistRows[0]) return res.sendStatus(404);

    const sql = `
      SELECT tracks.*
      FROM playlists_tracks
      JOIN tracks ON playlists_tracks.track_id = tracks.id
      WHERE playlists_tracks.playlist_id = $1
    `;
    const { rows } = await db.query(sql, [playlistId]);
    res.status(200).json(rows);
  } catch (err) {
    next(err);
  }
});

app.post("/playlists/:id/tracks", async (req, res, next) => {
  try {
    const playlistId = parseId(req.params.id);
    if (playlistId === null) return res.sendStatus(400);

    if (!req.body) return res.sendStatus(400);
    const { trackId } = req.body;
    if (trackId == null) return res.sendStatus(400);

    const trackIdNum = parseId(trackId);
    if (trackIdNum === null) return res.sendStatus(400);

    const { rows: playlistRows } = await db.query(
      "SELECT * FROM playlists WHERE id = $1",
      [playlistId]
    );
    if (!playlistRows[0]) return res.sendStatus(404);

    const { rows: trackRows } = await db.query(
      "SELECT * FROM tracks WHERE id = $1",
      [trackIdNum]
    );
    if (!trackRows[0]) return res.sendStatus(400);

    try {
      const { rows } = await db.query(
        `INSERT INTO playlists_tracks (playlist_id, track_id)
         VALUES ($1, $2)
         RETURNING *;`,
        [playlistId, trackIdNum]
      );
      res.status(201).json(rows[0]);
    } catch (err) {
      if (err.code === "23505") return res.sendStatus(400);
      throw err;
    }
  } catch (err) {
    next(err);
  }
});
