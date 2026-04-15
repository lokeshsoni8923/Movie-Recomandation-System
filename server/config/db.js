const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'cineai.db');

let db = null;

// Persist DB to disk after every write
const persist = () => {
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
};

const initSchema = () => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      email            TEXT UNIQUE NOT NULL,
      password_hash    TEXT NOT NULL,
      username         TEXT NOT NULL,
      preferred_genres TEXT DEFAULT '[]',
      is_admin         INTEGER DEFAULT 0,
      created_at       TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS movies (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      title        TEXT NOT NULL,
      description  TEXT,
      genres       TEXT DEFAULT '[]',
      cast         TEXT DEFAULT '[]',
      director     TEXT,
      poster_url   TEXT,
      backdrop_url TEXT,
      release_year INTEGER,
      rating       REAL DEFAULT 0,
      category     TEXT,
      created_at   TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS viewing_history (
      id                 INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id            INTEGER NOT NULL,
      movie_id           INTEGER NOT NULL,
      watch_duration_pct REAL DEFAULT 0,
      watched_at         TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS ratings (
      id       INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id  INTEGER NOT NULL,
      movie_id INTEGER NOT NULL,
      rating   INTEGER NOT NULL,
      rated_at TEXT DEFAULT (datetime('now')),
      UNIQUE(user_id, movie_id)
    );
  `);
};

const seedMovies = () => {
  const count = db.exec('SELECT COUNT(*) as c FROM movies')[0]?.values[0][0];
  if (count > 0) return;

  const movies = [
    [1,  'Inception',                        'A thief who steals corporate secrets through dream-sharing technology.',                                    '["Sci-Fi","Thriller"]',       '["Leonardo DiCaprio","Joseph Gordon-Levitt"]', 'Christopher Nolan',  'https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg', 'https://image.tmdb.org/t/p/original/s3TBrRGB1iav7gFOCNx3H31MoES.jpg', 2010, 8.8, 'trending'],
    [2,  'The Dark Knight',                   'Batman faces the Joker, a criminal mastermind who plunges Gotham into chaos.',                             '["Action","Thriller"]',       '["Christian Bale","Heath Ledger"]',            'Christopher Nolan',  'https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg', 'https://image.tmdb.org/t/p/original/hkBaDkMWbLaf8B1lsWsKX7Ew3Xq.jpg', 2008, 9.0, 'trending'],
    [3,  'Interstellar',                      "A team of explorers travel through a wormhole in space to ensure humanity's survival.",                    '["Sci-Fi","Drama"]',          '["Matthew McConaughey","Anne Hathaway"]',      'Christopher Nolan',  'https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', 'https://image.tmdb.org/t/p/original/xJHokMbljvjADYdit5fK5VQsXEG.jpg', 2014, 8.6, 'sci-fi'],
    [4,  'John Wick',                         'An ex-hitman comes out of retirement to track down the gangsters who killed his dog.',                     '["Action","Thriller"]',       '["Keanu Reeves","Michael Nyqvist"]',           'Chad Stahelski',     'https://image.tmdb.org/t/p/w500/fZPSd91yGE9fCcCe6OoQr6E3Bev.jpg', 'https://image.tmdb.org/t/p/original/umC04Cozevu8nn3ZTIU9rNyfXRh.jpg', 2014, 7.4, 'action'],
    [5,  'Arrival',                           'A linguist works with the military to communicate with alien lifeforms.',                                  '["Sci-Fi","Drama"]',          '["Amy Adams","Jeremy Renner"]',                'Denis Villeneuve',   'https://image.tmdb.org/t/p/w500/x2FJsf1ElAgr63Y3PNPtJrcmpoe.jpg', 'https://image.tmdb.org/t/p/original/rAiYTfKGqDCRIIqo664sY9XZIvQ.jpg', 2016, 7.9, 'sci-fi'],
    [6,  'The Avengers',                      "Earth's mightiest heroes must come together to stop Loki and his alien army.",                             '["Action","Sci-Fi"]',         '["Robert Downey Jr.","Chris Evans"]',          'Joss Whedon',        'https://image.tmdb.org/t/p/w500/RYMX2wcKCBAr24UyPD7KE3wYQly.jpg', 'https://image.tmdb.org/t/p/original/9BBTo108Kje4bXe0397PteQJRQe.jpg', 2012, 8.0, 'action'],
    [7,  'Parasite',                          'A poor family schemes to become employed by a wealthy family.',                                            '["Drama","Thriller"]',        '["Song Kang-ho","Lee Sun-kyun"]',              'Bong Joon-ho',       'https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', 'https://image.tmdb.org/t/p/original/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg', 2019, 8.5, 'drama'],
    [8,  'Get Out',                           "A young African-American man visits his white girlfriend's family estate.",                                '["Horror","Thriller"]',       '["Daniel Kaluuya","Allison Williams"]',        'Jordan Peele',       'https://image.tmdb.org/t/p/w500/tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg', 'https://image.tmdb.org/t/p/original/b5pDzauqJGEFJFMHHFBMnHJFnFl.jpg', 2017, 7.7, 'thriller'],
    [9,  'La La Land',                        'A jazz musician and an aspiring actress fall in love while pursuing their dreams.',                        '["Romance","Drama"]',         '["Ryan Gosling","Emma Stone"]',                'Damien Chazelle',    'https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg', 'https://image.tmdb.org/t/p/original/nadTlnTE6DdgmYsN4iWc2a2wiaI.jpg', 2016, 8.0, 'drama'],
    [10, 'Mad Max: Fury Road',                'In a post-apocalyptic wasteland, Max teams with Furiosa to flee a warlord.',                               '["Action","Sci-Fi"]',         '["Tom Hardy","Charlize Theron"]',              'George Miller',      'https://image.tmdb.org/t/p/w500/8tZYtuWezp8JbcsvHYO0O46tFbo.jpg', 'https://image.tmdb.org/t/p/original/phszHPFMBMkBDFjCOFzFMqKBMFM.jpg', 2015, 8.1, 'action'],
    [11, 'The Shawshank Redemption',          'Two imprisoned men bond over years, finding solace and redemption.',                                       '["Drama"]',                   '["Tim Robbins","Morgan Freeman"]',             'Frank Darabont',     'https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg', 'https://image.tmdb.org/t/p/original/kXfqcdQKsToO0OUXHcrrNCHDBzO.jpg', 1994, 9.3, 'drama'],
    [12, 'Dune',                              "A noble family becomes embroiled in a war for control over the galaxy's most valuable asset.",             '["Sci-Fi","Action"]',         '["Timothée Chalamet","Zendaya"]',             'Denis Villeneuve',   'https://image.tmdb.org/t/p/w500/d5NXSklpcvkCgnpLIOuTG6asDfY.jpg', 'https://image.tmdb.org/t/p/original/iopYFB1b6Bh7FWZh3onQhph1sih.jpg', 2021, 8.0, 'sci-fi'],
    [13, 'The Silence of the Lambs',          'A young FBI cadet seeks the help of an imprisoned cannibal to catch a serial killer.',                    '["Thriller","Horror"]',       '["Jodie Foster","Anthony Hopkins"]',           'Jonathan Demme',     'https://image.tmdb.org/t/p/w500/uS9m8OBk1A8eM9I042bx8XXpqAq.jpg', 'https://image.tmdb.org/t/p/original/mfwq2nMBzArzQ7Y9RKE8SKeeTkg.jpg', 1991, 8.6, 'thriller'],
    [14, 'Superbad',                          'Two co-dependent high school seniors are forced to deal with separation anxiety.',                         '["Comedy"]',                  '["Jonah Hill","Michael Cera"]',                'Greg Mottola',       'https://image.tmdb.org/t/p/w500/ek8e8txUyUwd2BNqj6lFEerJfbq.jpg', 'https://image.tmdb.org/t/p/original/8Yx4FQFGjkgCmbjazAcfqFCFCBq.jpg', 2007, 7.6, 'comedy'],
    [15, 'The Grand Budapest Hotel',          'The adventures of a legendary concierge and his lobby boy protégé.',                                      '["Comedy","Drama"]',          '["Ralph Fiennes","Tony Revolori"]',            'Wes Anderson',       'https://image.tmdb.org/t/p/w500/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg', 'https://image.tmdb.org/t/p/original/eWdyYQreja6JGCzqHWXpWHDrrPo.jpg', 2014, 8.1, 'comedy'],
    [16, 'Blade Runner 2049',                 'A young blade runner discovers a secret that leads him to track down former blade runner Rick Deckard.',   '["Sci-Fi","Thriller"]',       '["Ryan Gosling","Harrison Ford"]',             'Denis Villeneuve',   'https://image.tmdb.org/t/p/w500/gajva2L0rPYkEWjzgFlBXCAVBE5.jpg', 'https://image.tmdb.org/t/p/original/ilRyazdMJwN05exqhwK4tMKBYZs.jpg', 2017, 8.0, 'sci-fi'],
    [17, 'Knives Out',                        'A detective investigates the death of a patriarch of an eccentric, combative family.',                    '["Thriller","Comedy"]',       '["Daniel Craig","Ana de Armas"]',             'Rian Johnson',       'https://image.tmdb.org/t/p/w500/pThyQovXQrws2hmLinLdkYyyLfd.jpg', 'https://image.tmdb.org/t/p/original/mY7SeH4HFFxW1hiI6cWuwCRKptN.jpg', 2019, 7.9, 'thriller'],
    [18, 'Everything Everywhere All at Once', 'A middle-aged Chinese immigrant is swept up in an insane adventure to save the multiverse.',               '["Sci-Fi","Comedy","Drama"]', '["Michelle Yeoh","Ke Huy Quan"]',             'Daniel Kwan',        'https://image.tmdb.org/t/p/w500/w3LxiVYdWWRvEVdn5RYq6jIqkb1.jpg', 'https://image.tmdb.org/t/p/original/feSiISwgEpVzR1v3zv2n2AU4ANJ.jpg', 2022, 8.0, 'trending'],
    [19, 'Oppenheimer',                       'The story of J. Robert Oppenheimer and his role in the development of the atomic bomb.',                  '["Drama","Thriller"]',        '["Cillian Murphy","Emily Blunt"]',             'Christopher Nolan',  'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg', 'https://image.tmdb.org/t/p/original/rLb2cwF3Pazuxaj0sRXQ037tGI1.jpg', 2023, 8.9, 'trending'],
    [20, 'The Notebook',                      'A poor yet passionate young man falls in love with a rich young woman.',                                   '["Romance","Drama"]',         '["Ryan Gosling","Rachel McAdams"]',            'Nick Cassavetes',    'https://image.tmdb.org/t/p/w500/rNzQyW4f8B8cQeg7Dgj3n6eT5k9.jpg', 'https://image.tmdb.org/t/p/original/qom1SZSENdmHFNZBXbtLAGselIZ.jpg', 2004, 7.8, 'drama'],
  ];

  movies.forEach(([id, title, description, genres, cast, director, poster_url, backdrop_url, release_year, rating, category]) => {
    db.run(
      `INSERT OR IGNORE INTO movies (id, title, description, genres, cast, director, poster_url, backdrop_url, release_year, rating, category)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
      [id, title, description, genres, cast, director, poster_url, backdrop_url, release_year, rating, category]
    );
  });

  persist();
  console.log('[DB] Seeded 20 sample movies');
};

const migrate = () => {
  try {
    db.run('ALTER TABLE movies ADD COLUMN tmdb_id INTEGER');
    db.run('CREATE UNIQUE INDEX IF NOT EXISTS idx_movies_tmdb_id ON movies(tmdb_id)');
  } catch { /* column already exists */ }
  try { db.run('ALTER TABLE users ADD COLUMN phone TEXT'); } catch { /* exists */ }
  try { db.run('ALTER TABLE users ADD COLUMN avatar_color TEXT DEFAULT "#e50914"'); } catch { /* exists */ }
  try { db.run('ALTER TABLE users ADD COLUMN avatar_url TEXT'); } catch { /* exists */ }
  try {
    db.run(`CREATE TABLE IF NOT EXISTS sessions (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL,
      ip         TEXT,
      user_agent TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      last_active TEXT DEFAULT (datetime('now'))
    )`);
    db.run('CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)');
  } catch { /* exists */ }
  // type column: 'movie' | 'tv'
  try {
    db.run("ALTER TABLE movies ADD COLUMN type TEXT DEFAULT 'movie'");
    db.run("CREATE INDEX IF NOT EXISTS idx_movies_type ON movies(type)");
  } catch { /* exists */ }
  try {
    db.run(`CREATE TABLE IF NOT EXISTS watchlist (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL,
      movie_id   INTEGER NOT NULL,
      added_at   TEXT DEFAULT (datetime('now')),
      UNIQUE(user_id, movie_id)
    )`);
    db.run('CREATE INDEX IF NOT EXISTS idx_watchlist_user ON watchlist(user_id)');
  } catch { /* exists */ }
  try {
    db.run(`CREATE TABLE IF NOT EXISTS notifications (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL,
      type       TEXT NOT NULL,
      title      TEXT NOT NULL,
      message    TEXT NOT NULL,
      is_read    INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    )`);
    db.run('CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id)');
  } catch { /* exists */ }
};

const testConnection = async () => {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
    console.log(`[DB] SQLite loaded from ${DB_PATH}`);
  } else {
    db = new SQL.Database();
    console.log('[DB] SQLite new database created');
  }

  initSchema();
  migrate();
  seedMovies();
  return db;
};

// Helper: run a query and return all rows as objects
const query = (sql, params = []) => {
  if (!db) throw new Error('Database not initialized');
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
};

// Helper: run INSERT/UPDATE/DELETE and return lastInsertRowid
const run = (sql, params = []) => {
  if (!db) throw new Error('Database not initialized');
  db.run(sql, params);
  persist();
};

module.exports = { testConnection, query, run, persist, getDb: () => db };
