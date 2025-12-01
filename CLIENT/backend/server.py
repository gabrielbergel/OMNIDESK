import os
import sqlite3
import numpy as np
import google.generativeai as genai
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from dotenv import load_dotenv
from flask import Flask, request, jsonify
from flask_cors import CORS

# --- CONFIGURAÇÃO ---
load_dotenv()
app = Flask(__name__)
CORS(app) # Permite que o React (porta 5173) converse com o Python (porta 5000)

# Caminhos
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, 'db', 'knowledge_base.db')
EMBEDDINGS_PATH = os.path.join(BASE_DIR, 'db', 'embeddings.npy')
MODEL_NAME = 'bert-base-multilingual-cased'
TOP_K = 3

# Configura Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# --- CARREGAMENTO DE RECURSOS (Global) ---
print("🚀 Iniciando servidor... Carregando modelos de IA...")
try:
    model = SentenceTransformer(MODEL_NAME)
    if os.path.exists(EMBEDDINGS_PATH):
        embeddings = np.load(EMBEDDINGS_PATH)
        print("✅ Modelos e Embeddings carregados com sucesso!")
    else:
        print("❌ ERRO: Embeddings não encontrados. Rode init_db.py primeiro.")
        embeddings = None
except Exception as e:
    print(f"❌ Erro ao carregar modelos: {e}")
    model = None
    embeddings = None

# --- FUNÇÕES AUXILIARES ---

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def update_score(solution_id):
    try:
        conn = get_db_connection()
        conn.execute("UPDATE solutions SET score = score + 1 WHERE id = ?", (solution_id,))
        conn.commit()
        conn.close()
        return True
    except Exception as e:
        print(f"Erro ao atualizar score: {e}")
        return False

def get_rag_data(query):
    """Busca os chamados mais parecidos no banco."""
    if model is None or embeddings is None:
        return []

    query_embedding = model.encode([query])
    similarities = cosine_similarity(query_embedding, embeddings)[0]
    
    # Pega os Top K índices
    top_indices = np.argsort(similarities)[-TOP_K:][::-1]
    
    conn = get_db_connection()
    results = []
    
    for idx in top_indices:
        db_id = int(idx + 1) # Assumindo que IDs no banco começam em 1 e são sequenciais ao índice
        # Nota: Em produção, seria melhor buscar pelo ID real mapeado, mas para este dataset sequencial funciona
        
        record = conn.execute("SELECT * FROM solutions WHERE id = ?", (db_id,)).fetchone()
        
        if record:
            results.append({
                'id': record['id'],
                'problem': record['problem_text'],
                'solution': record['solution_text'],
                'score': record['score']
            })
    conn.close()
    return results

def generate_gemini_response(query, context_items):
    """Gera o texto final amigável usando Gemini."""
    if not context_items:
        return "Não encontrei informações suficientes na base de dados para responder isso com precisão. Recomendo abrir um chamado técnico."

    context_text = "\n---\n".join([f"PROBLEMA ANTERIOR: {item['problem']}\nSOLUÇÃO APLICADA: {item['solution']}" for item in context_items])
    
    system_prompt = """
    Você é a OmniDesk IA, um assistente de suporte técnico Nível 1.
    Sua missão é ler o problema do usuário e as soluções de casos passados (contexto) para sugerir uma solução direta e passo-a-passo.
    Seja educado, técnico mas acessível. Não invente fatos, baseie-se no contexto.
    """
    
    user_prompt = f"""
    CONTEXTO (Casos Resolvidos):
    {context_text}
    
    PROBLEMA ATUAL DO USUÁRIO:
    {query}
    
    Dê a melhor solução baseada no contexto acima.
    """
    
    try:
        gemini_model = genai.GenerativeModel('gemini-2.5-flash')
        response = gemini_model.generate_content(system_prompt + "\n" + user_prompt)
        return response.text
    except Exception as e:
        return f"Desculpe, a IA está indisponível no momento. Erro: {e}"

# --- ROTAS DA API ---

@app.route('/api/analyze', methods=['POST'])
def analyze_ticket():
    data = request.json
    description = data.get('description', '')
    
    if not description:
        return jsonify({"error": "Descrição vazia"}), 400

    print(f"📩 Recebido chamado: {description[:50]}...")
    
    # 1. RAG Search
    sources = get_rag_data(description)
    
    # 2. Gemini Generation
    ai_response = generate_gemini_response(description, sources)
    
    # 3. Retorno para o React
    return jsonify({
        "ai_response": ai_response,
        "sources": sources # Enviamos as fontes para mostrar "Top Soluções Encontradas"
    })

@app.route('/api/feedback', methods=['POST'])
def feedback():
    """Rota para dar 'Joinha' em uma solução"""
    data = request.json
    solution_id = data.get('solution_id')
    
    if update_score(solution_id):
        return jsonify({"success": True, "message": "Score atualizado"})
    else:
        return jsonify({"success": False}), 500

if __name__ == '__main__':
    # Roda o servidor na porta 5000
    app.run(port=5000, debug=True)