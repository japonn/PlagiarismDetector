import os
from pathlib import Path

# Ścieżka bazowa projektu
BASE_DIR = Path(__file__).parent.parent

class Config:
    """Konfiguracja aplikacji Flask"""

    # Flask
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-change-in-production'
    DEBUG = True

    # Database
    DATABASE_PATH = BASE_DIR / 'data' / 'plagiarism.db'
    SQLALCHEMY_DATABASE_URI = f'sqlite:///{DATABASE_PATH}'
    SQLALCHEMY_TRACK_MODIFICATIONS = False

    # Upload
    UPLOAD_FOLDER = BASE_DIR / 'data' / 'uploads'
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max file size
    ALLOWED_EXTENSIONS = {'py', 'java', 'cpp', 'c', 'js', 'jsx', 'ts', 'tsx'}

    # CORS
    CORS_ORIGINS = ['http://localhost:3000']

    @staticmethod
    def init_app(app):
        """Inicjalizacja aplikacji"""
        # Tworzenie katalogów jeśli nie istnieją
        os.makedirs(Config.DATABASE_PATH.parent, exist_ok=True)
        os.makedirs(Config.UPLOAD_FOLDER, exist_ok=True)
