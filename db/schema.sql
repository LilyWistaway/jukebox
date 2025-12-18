DROP TABLE IF EXISTS playlists_tracks;
DROP TABLE IF EXISTS playlists;
DROP TABLE IF EXISTS tracks;

CREATE TABLE playlists (
  id serial PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL
);

CREATE TABLE tracks (
  id serial PRIMARY KEY,
  name text NOT NULL,
  duration_ms integer NOT NULL
);

CREATE TABLE playlists_tracks (
  id serial PRIMARY KEY,
  playlist_id integer NOT NULL REFERENCES playlists(id) ON DELETE CASCADE,
  track_id integer NOT NULL REFERENCES tracks(id) ON DELETE CASCADE,
  UNIQUE (playlist_id, track_id)
);

INSERT INTO tracks (name, duration_ms)
SELECT 'Track ' || g, g * 1000
FROM generate_series(1, 20) AS g;

INSERT INTO playlists (name, description)
SELECT 'Playlist ' || g, 'Description ' || g
FROM generate_series(1, 10) AS g;

INSERT INTO playlists_tracks (playlist_id, track_id)
SELECT ((g - 1) % 10) + 1, ((g - 1) % 20) + 1
FROM generate_series(1, 15) AS g;
