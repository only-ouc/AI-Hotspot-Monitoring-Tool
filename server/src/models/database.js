import initSqlJs from 'sql.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = path.join(__dirname, '../../data/hotspots.db');
const DATA_DIR = path.join(__dirname, '../../data');

let db;
let lastInsertRowid = 0;

export async function getDb() {
  if (!db) {
    const SQL = await initSqlJs();

    // 确保 data 目录存在
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }

    // 如果数据库文件存在，加载它
    if (fs.existsSync(DB_PATH)) {
      const fileBuffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(fileBuffer);
    } else {
      db = new SQL.Database();
    }
  }
  return db;
}

export function saveDb() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

export async function initDatabase() {
  const db = await getDb();

  // 创建关键词表
  db.run(`
    CREATE TABLE IF NOT EXISTS keywords (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      keyword TEXT NOT NULL UNIQUE,
      category TEXT DEFAULT 'general',
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建热点表
  db.run(`
    CREATE TABLE IF NOT EXISTS hotspots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      summary TEXT,
      content TEXT,
      source_url TEXT,
      source_platform TEXT,
      source_type TEXT DEFAULT 'unknown',
      author TEXT,
      category TEXT DEFAULT 'other',
      score INTEGER DEFAULT 0,
      keyword_id INTEGER,
      is_notified INTEGER DEFAULT 0,
      is_fake INTEGER DEFAULT 0,
      ai_analysis TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (keyword_id) REFERENCES keywords(id)
    )
  `);

  // 创建通知表
  db.run(`
    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      hotspot_id INTEGER,
      channel TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      message TEXT,
      sent_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (hotspot_id) REFERENCES hotspots(id)
    )
  `);

  // 创建监控范围表
  db.run(`
    CREATE TABLE IF NOT EXISTS monitor_scopes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      search_terms TEXT NOT NULL,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建索引
  db.run(`CREATE INDEX IF NOT EXISTS idx_hotspots_score ON hotspots(score DESC)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_hotspots_created ON hotspots(created_at DESC)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_hotspots_keyword ON hotspots(keyword_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_notifications_status ON notifications(status)`);

  // 插入默认监控范围
  const defaultScopes = [
    { name: 'AI 大模型', description: 'GPT、Claude、Gemini 等大模型更新', search_terms: 'GPT,Claude,Gemini,Llama,大模型,LLM' },
    { name: 'AI 编程', description: 'AI 编程工具和技术', search_terms: 'AI编程,Cursor,Copilot,Claude Code,AI IDE' },
    { name: 'AI 产品', description: 'AI 产品发布和更新', search_terms: 'AI产品,AI应用,AI工具,AI Agent' },
    { name: 'AI 融资', description: 'AI 公司融资和投资', search_terms: 'AI融资,AI投资,AI创业' },
    { name: 'AI 政策', description: 'AI 政策和法规', search_terms: 'AI政策,AI法规,AI监管' },
  ];

  for (const scope of defaultScopes) {
    try {
      db.run(`
        INSERT OR IGNORE INTO monitor_scopes (name, description, search_terms)
        VALUES (?, ?, ?)
      `, [scope.name, scope.description, scope.search_terms]);
    } catch (e) {
      // 忽略重复插入错误
    }
  }

  // 保存数据库
  saveDb();

  console.log('✅ 数据库表创建完成');
}

// 辅助函数：执行查询并返回结果
export function queryAll(sql, params = []) {
  const db = getDbSync();
  const stmt = db.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }

  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

export function queryOne(sql, params = []) {
  const db = getDbSync();
  const stmt = db.prepare(sql);
  if (params.length > 0) {
    stmt.bind(params);
  }

  let result = null;
  if (stmt.step()) {
    result = stmt.getAsObject();
  }
  stmt.free();
  return result;
}

export function run(sql, params = []) {
  const db = getDbSync();
  if (params.length > 0) {
    db.run(sql, params);
  } else {
    db.run(sql);
  }
  saveDb();
  return db.getRowsModified();
}

// 执行 INSERT 并返回最后插入的 ID
export function runInsert(sql, params = []) {
  const db = getDbSync();
  if (params.length > 0) {
    db.run(sql, params);
  } else {
    db.run(sql);
  }
  // 获取最后插入的行 ID
  const result = db.exec('SELECT last_insert_rowid() as id');
  lastInsertRowid = result.length > 0 ? result[0].values[0][0] : 0;
  saveDb();
  return lastInsertRowid;
}

// 同步获取数据库（假设已初始化）
function getDbSync() {
  if (!db) {
    throw new Error('数据库未初始化，请先调用 initDatabase()');
  }
  return db;
}

// 获取最后插入的 ID
export function getLastInsertId() {
  return lastInsertRowid;
}
