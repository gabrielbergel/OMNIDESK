# app.py
import streamlit as st
import os
import sqlite3
import numpy as np
import google.generativeai as genai
from sentence_transformers import SentenceTransformer
from sklearn.metrics.pairwise import cosine_similarity
from dotenv import load_dotenv

# --- CONFIGURAÇÃO INICIAL ---
st.set_page_config(page_title="Suporte TI Inteligente", layout="wide")
load_dotenv() # Carrega a chave do arquivo .env

# Caminhos
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, 'db', 'knowledge_base.db')
EMBEDDINGS_PATH = os.path.join(BASE_DIR, 'db', 'embeddings.npy')
MODEL_NAME = 'bert-base-multilingual-cased'
TOP_K = 5

# Configura Gemini
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# --- FUNÇÕES DE BACKEND (CACHED) ---

@st.cache_resource
def load_resources():
    """Carrega o modelo e os vetores apenas uma vez na memória."""
    print("Carregando recursos...")
    model = SentenceTransformer(MODEL_NAME)
    if os.path.exists(EMBEDDINGS_PATH):
        embeddings = np.load(EMBEDDINGS_PATH)
        return model, embeddings
    return None, None

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def update_score(solution_id):
    """Incrementa o score no banco de dados."""
    try:
        conn = get_db_connection()
        conn.execute("UPDATE solutions SET score = score + 1 WHERE id = ?", (solution_id,))
        conn.commit()
        conn.close()
        return True
    except Exception as e:
        st.error(f"Erro ao atualizar score: {e}")
        return False

def get_rag_data(query, model, all_embeddings):
    """Realiza a busca vetorial e prepara o contexto."""
    query_embedding = model.encode([query])
    similarities = cosine_similarity(query_embedding, all_embeddings)[0]
    
    top_indices = np.argsort(similarities)[-TOP_K:][::-1]
    top_similarities = similarities[top_indices]
    
    conn = get_db_connection()
    results = []
    
    for i, idx in enumerate(top_indices):
        db_id = int(idx + 1)
        record = conn.execute("SELECT * FROM solutions WHERE id = ?", (db_id,)).fetchone()
        
        if record:
            score = record['score']
            similarity = top_similarities[i]
            
            # Ranking Híbrido
            normalized_score = np.log(max(1, score) + 1)
            ranking_final = (similarity * 0.7) + (normalized_score * 0.3)
            
            results.append({
                'id': db_id,
                'problem': record['problem_text'],
                'solution': record['solution_text'],
                'similarity': similarity,
                'score': score,
                'ranking_final': ranking_final
            })
    conn.close()
    
    results.sort(key=lambda x: x['ranking_final'], reverse=True)
    return results[:3] # Retorna TOP 3

def generate_ai_response(query, context_items):
    """Gera a resposta usando o Gemini."""
    context_text = "\n---\n".join([f"PROBLEMA: {item['problem']}\nSOLUÇÃO: {item['solution']}" for item in context_items])
    
    system_prompt = "Você é um Especialista de Suporte Nível 2. Use o contexto para responder de forma técnica e direta."
    user_prompt = f"""
    CONTEXTO DO BANCO DE DADOS:
    {context_text}
    
    PERGUNTA DO USUÁRIO:
    {query}
    
    Responda com base no contexto. Se não houver solução, diga que precisa investigar mais.
    """
    
    model = genai.GenerativeModel('gemini-2.5-flash')
    try:
        response = model.generate_content(user_prompt)
        return response.text
    except Exception as e:
        return f"Erro na IA: {e}"

# --- FRONTEND (INTERFACE) ---

st.title("🤖 Assistente de Suporte TI")
st.markdown("---")

# Carregamento
model, embeddings = load_resources()

if not model:
    st.error("Erro crítico: Banco de dados não encontrado. Rode 'init_db.py' primeiro.")
    st.stop()

# 1. ÁREA DE INPUT
col_input, col_img = st.columns([2, 1])
with col_input:
    user_query = st.text_area("Descreva o problema:", height=100, placeholder="Ex: Impressora piscando luz laranja...")
    btn_buscar = st.button("🔍 Buscar Solução", type="primary")

# Lógica de Busca
if "last_query" not in st.session_state:
    st.session_state["last_query"] = ""
if "rag_results" not in st.session_state:
    st.session_state["rag_results"] = None
if "ai_response" not in st.session_state:
    st.session_state["ai_response"] = None

if btn_buscar and user_query:
    with st.spinner("Analisando base de conhecimento e consultando IA..."):
        # Busca Backend
        results = get_rag_data(user_query, model, embeddings)
        st.session_state["rag_results"] = results
        
        # Geração IA
        ai_response = generate_ai_response(user_query, results)
        st.session_state["ai_response"] = ai_response
        st.session_state["last_query"] = user_query

# Exibição dos Resultados
if st.session_state["rag_results"]:
    
    # 2. ÁREA DA RESPOSTA IA (Destaque)
    st.markdown("### 💡 Solução Sugerida pela IA")
    st.info(st.session_state["ai_response"])
    
    st.markdown("---")
    
    # 3. ÁREA DAS FONTES + FEEDBACK
    st.markdown("### 📚 Fontes Consultadas (Ranking)")
    st.caption("A IA baseou a resposta nestes chamados anteriores. Vote no melhor para ensinar o sistema.")
    
    cols = st.columns(3) # Cria 3 colunas para os cards
    
    for i, item in enumerate(st.session_state["rag_results"]):
        with cols[i]:
            with st.container(border=True):
                # Cabeçalho do Card
                st.markdown(f"**Fonte #{i+1}** (ID: {item['id']})")
                st.progress(float(item['similarity']), text=f"Similaridade: {item['similarity']:.1%}")
                
                # Detalhes
                with st.expander("Ver Detalhes", expanded=True):
                    st.markdown(f"**Problema:** {item['problem'][:100]}...")
                    st.markdown(f"**Solução:** {item['solution'][:100]}...")
                    st.caption(f"Score Atual: {item['score']}")
                
                # Botão de Like (Feedback)
                # Usamos uma chave única para o botão
                btn_key = f"btn_{item['id']}_{st.session_state['last_query']}"
                
                if st.button(f"👍 Útil (+1)", key=btn_key, use_container_width=True):
                    if update_score(item['id']):
                        st.toast(f"Obrigado! O ID {item['id']} ganhou relevancia.", icon="✅")
                        # Atualiza o score visualmente na tela sem recarregar tudo
                        item['score'] += 1
                        st.rerun()