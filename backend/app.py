from flask import Flask
from flask_cors import CORS
from config import Config
from database import db
from api import api

def create_app(config_class=Config):
    """Factory function do tworzenia aplikacji Flask"""
    app = Flask(__name__)
    app.config.from_object(config_class)

    # Inicjalizacja konfiguracji
    config_class.init_app(app)

    # CORS
    CORS(app, resources={r"/api/*": {"origins": config_class.CORS_ORIGINS}})

    # Inicjalizacja bazy danych
    db.init_db(app)

    # Rejestracja blueprintów
    app.register_blueprint(api, url_prefix='/api')

    # Route główny
    @app.route('/')
    def index():
        return {
            'name': 'Plagiarism Detection API',
            'version': '1.0.0',
            'status': 'running',
            'endpoints': {
                'health': '/api/health',
                'upload': '/api/upload',
                'submissions': '/api/submissions',
                'compare': '/api/compare'
            }
        }

    return app

if __name__ == '__main__':
    app = create_app()
    print("=" * 50)
    print("[START] Plagiarism Detection API")
    print("=" * 50)
    print(f"[SERVER] Running on: http://localhost:5000")
    print(f"[API] Endpoints: http://localhost:5000/api")
    print(f"[HEALTH] Check: http://localhost:5000/api/health")
    print("=" * 50)
    app.run(host='0.0.0.0', port=5000, debug=True)
