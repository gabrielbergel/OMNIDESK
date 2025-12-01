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
    
    # Variável para guardar as linhas ruins
    bad_lines_log = []

    def bad_line_handler(line):
        """Função chamada pelo Pandas quando encontra uma linha quebrada."""
        bad_lines_log.append(line)
        return None  # Retorna None para pular a linha

    # 2. Carrega CSV com Diagnóstico
    try:
        # Usa o handler para capturar erros em vez de apenas 'skip'
        df = pd.read_csv(DATA_PATH, engine='python', on_bad_lines=bad_line_handler)
    except Exception as e:
        print(f"❌ Erro crítico ao tentar ler o arquivo: {e}")
        return

    # Cálculos de Estatística
    total_valid = len(df)
    total_bad = len(bad_lines_log)
    total_lines = total_valid + total_bad
    
    success_rate = (total_valid / total_lines) * 100 if total_lines > 0 else 0

    print(f"\n📊 Relatório de Qualidade do Dataset:")
    print(f"   ✅ Linhas Válidas: {total_valid}")
    print(f"   🚫 Linhas Com Erro: {total_bad}")
    print(f"   📈 Taxa de Aproveitamento: {success_rate:.1f}%")

    # Mostra as linhas com erro, se houver
    if total_bad > 0:
        print("\n⚠️  DETALHE DOS ERROS ENCONTRADOS:")
        print("   (Estas linhas foram ignoradas e não entrarão na IA)")
        for i, line in enumerate(bad_lines_log):
            print(f"   🔴 Erro #{i+1}: {line}")
        print("\n   DICA: Geralmente isso acontece por excesso de vírgulas sem aspas.")
        
        # Alerta se a perda for muito grande (mais de 10%)
        if success_rate < 90:
            print("\n   ❌ ATENÇÃO: Você está perdendo muitos dados! Recomendado corrigir o CSV.")
    else:
        print("\n   ✨ Arquivo perfeito! Nenhuma linha foi perdida.")

    print("-" * 30)

    # Garante colunas e nomes
    if len(df.columns) > 2:
        df = df.iloc[:, :2]
    df.columns = ['problem_description', 'solution_text']

    # 3. Gera Embeddings (Lógica Original)
    print("🧠 Carregando modelo BERT e gerando vetores (isso pode demorar)...")
    model = SentenceTransformer(MODEL_NAME)
    problems = df['problem_description'].astype(str).tolist()
    
    if not problems:
        print("❌ Erro: Nenhum dado válido para treinar.")
        return

    embeddings = model.encode(problems, show_progress_bar=True)
    np.save(EMBEDDINGS_PATH, embeddings)
    print("✅ Vetores salvos.")

    # 4. Cria Banco SQLite (Lógica Original)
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
                       (str(row['problem_description']), str(row['solution_text'])))
    
    conn.commit()
    conn.close()
    print("✅ Banco de dados pronto!")

if __name__ == "__main__":
    init_system()