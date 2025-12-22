import os
from werkzeug.utils import secure_filename
from config import Config

def allowed_file(filename):
    """Sprawdza czy plik ma dozwolone rozszerzenie"""
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in Config.ALLOWED_EXTENSIONS

def get_file_extension(filename):
    """Zwraca rozszerzenie pliku"""
    if '.' in filename:
        return filename.rsplit('.', 1)[1].lower()
    return None

def detect_language(filename):
    """Wykrywa język programowania na podstawie rozszerzenia"""
    extension_map = {
        'py': 'Python',
        'java': 'Java',
        'cpp': 'C++',
        'c': 'C',
        'js': 'JavaScript',
        'jsx': 'JavaScript (React)',
        'ts': 'TypeScript',
        'tsx': 'TypeScript (React)'
    }
    ext = get_file_extension(filename)
    return extension_map.get(ext, 'Unknown')

def count_lines(file_path):
    """Liczy liczbę linii w pliku"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return sum(1 for _ in f)
    except Exception:
        return 0

def read_file_content(file_path):
    """Odczytuje zawartość pliku"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            return f.read()
    except Exception as e:
        raise Exception(f"Nie można odczytać pliku: {str(e)}")
