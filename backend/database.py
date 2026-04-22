import sqlite3
import os
from datetime import datetime

DB_PATH = os.path.join(os.path.dirname(__file__), "database.db")


def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS scans (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            filename TEXT NOT NULL,
            original_filename TEXT NOT NULL,
            prediction TEXT NOT NULL,
            confidence REAL NOT NULL,
            stroke_variance REAL,
            texture_entropy REAL,
            edge_sharpness REAL,
            details TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    """)
    conn.commit()
    conn.close()
    print("Database initialized successfully!")


def save_scan(filename, original_filename, prediction, confidence,
              stroke_variance, texture_entropy, edge_sharpness, details):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        INSERT INTO scans
        (filename, original_filename, prediction, confidence,
         stroke_variance, texture_entropy, edge_sharpness, details, timestamp)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        filename, original_filename, prediction, confidence,
        stroke_variance, texture_entropy, edge_sharpness,
        details, datetime.now().isoformat()
    ))
    conn.commit()
    scan_id = cursor.lastrowid
    conn.close()
    return scan_id


def get_recent_scans(limit=5):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, filename, original_filename, prediction,
               confidence, stroke_variance, texture_entropy,
               edge_sharpness, details, timestamp
        FROM scans
        ORDER BY timestamp DESC
        LIMIT ?
    """, (limit,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(row) for row in rows]


if __name__ == "__main__":
    init_db()