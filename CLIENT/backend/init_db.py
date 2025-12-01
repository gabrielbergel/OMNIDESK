# init_db.py
import os
import pandas as pd
import sqlite3
import numpy as np
from sentence_transformers import SentenceTransformer

# Configurações de Caminho
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_PATH = os.path.join(BASE_DIR, 'data', 'golden_dataset.csv')
DB_DIR = os.path.join(BASE_DIR, 'db')
DB_PATH = os.path.join(DB_DIR, 'knowledge_base.db')
EMBEDDINGS_PATH = os.path.join(DB_DIR, 'embeddings.npy')
MODEL_NAME = 'bert-base-multilingual-cased'

def init_system():
    # 1. Cria pastas se não existirem
    os.makedirs(DB_DIR, exist_ok=True)
    
    if not os.path.exists(DATA_PATH):
        print(f"❌ Erro: Arquivo {DATA_PATH} não encontrado.")
        return

    print("--- Iniciando Configuração ---")
    
    # 2. Carrega CSV
    df = pd.read_csv(DATA_PATH)
    print(f"📊 Dataset carregado: {len(df)} registros.")

    # 3. Gera Embeddings
    print("🧠 Carregando modelo BERT e gerando vetores (isso pode demorar)...")
    model = SentenceTransformer(MODEL_NAME)
    problems = df['problem_description'].astype(str).tolist()
    embeddings = model.encode(problems, show_progress_bar=True)
    np.save(EMBEDDINGS_PATH, embeddings)
    print("✅ Vetores salvos.")

    # 4. Cria Banco SQLite
    print("💾 Criando banco de dados...")
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("DROP TABLE IF EXISTS solutions")
    cursor.execute("""
    CREATE TABLE solutions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        problem_text TEXT,
        solution_text TEXT,
        score INTEGER DEFAULT 0
    )
    """)
    
    for index, row in df.iterrows():
        cursor.execute("INSERT INTO solutions (problem_text, solution_text) VALUES (?, ?)",
                       (row['problem_description'], row['solution_text']))
    
    conn.commit()
    conn.close()
    print("✅ Banco de dados pronto!")

if __name__ == "__main__":
    init_system()