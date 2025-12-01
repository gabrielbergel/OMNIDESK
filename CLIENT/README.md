🤖 OmniDesk Project

Este é o repositório central do projeto OmniDesk, um sistema de Helpdesk Inteligente que utiliza RAG (Retrieval-Augmented Generation) para auxiliar no suporte técnico.

O projeto está dividido em dois grandes módulos:

ADMIN: Painel administrativo para gestores visualizarem métricas e status dos chamados.

CLIENT: Sistema completo para o usuário final, composto por um Front-end moderno e um Back-end Python com Inteligência Artificial.

📂 Estrutura de Pastas

OmniDesk-Project/
├── ADMIN/                 # Dashboard Administrativo (React + Vite)
│
└── CLIENT/                # Portal do Cliente (Sistema RAG)
    ├── backend/           # API Python (Flask + Gemini + Vector DB)
    └── frontend/          # Interface do Cliente (React + Vite)


🛠️ Pré-requisitos

Para rodar este projeto completo, você precisará ter instalado na sua máquina:

Node.js (v18 ou superior)

Python (v3.10 ou superior)

Uma chave de API do Google Gemini (para o módulo CLIENT)

🚀 Como Rodar o Módulo ADMIN

O painel administrativo é uma aplicação Front-end pura (mockada).

Abra um terminal e entre na pasta:

cd ADMIN


Instale as dependências:

npm install


Inicie o servidor:

npm run dev


Acesse em: http://localhost:5173

🚀 Como Rodar o Módulo CLIENT

Este módulo requer que dois terminais estejam rodando simultaneamente: um para o cérebro (Python) e outro para a interface (React).

Passo 1: Configurar o Backend (Cérebro)

Abra um terminal e entre na pasta:

cd CLIENT/backend


Crie e ative um ambiente virtual (recomendado):

python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate


Instale as dependências:

pip install -r requirements.txt


Configure as variáveis de ambiente:

Crie um arquivo .env na pasta backend.

Adicione sua chave: GEMINI_API_KEY=sua_chave_aqui

Inicialize o Banco de Dados (apenas na primeira vez):

python init_db.py


Rode o servidor API:

python server.py


O servidor rodará em: http://localhost:5000

Passo 2: Configurar o Frontend (Visual)

Abra outro terminal e entre na pasta:

cd CLIENT/frontend


Instale as dependências:

npm install


Inicie a interface:

npm run dev


Acesse em: http://localhost:5173

🧩 Tecnologias Utilizadas

Frontend: React, Vite, Tailwind CSS, Lucide React.

Backend: Python, Flask, Flask-CORS.

IA & Dados: Google Gemini 2.5 Flash, Sentence-Transformers (BERT), SQLite, FAISS/Numpy (Vetores).

🤝 Como Contribuir

Certifique-se de não subir as pastas node_modules ou venv.

Nunca suba o arquivo .env com suas chaves de API.