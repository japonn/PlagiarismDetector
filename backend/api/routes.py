from flask import Blueprint, request, jsonify
from werkzeug.utils import secure_filename
import os
import time
import json
from datetime import datetime

from database import db, CodeSubmission, Comparison, ComparisonResult
from utils import allowed_file, detect_language, count_lines
from analyzers.line_comparator import LineComparator
from analyzers.ngram_analyzer import NgramAnalyzer
from analyzers.winnowing import WinnowingAnalyzer
from analyzers.token_ngram import TokenNgramAnalyzer
from analyzers.comment_analyzer import CommentAnalyzer

api = Blueprint('api', __name__)

@api.route('/health', methods=['GET'])
def health_check():
    """Endpoint sprawdzający czy API działa"""
    return jsonify({
        'status': 'ok',
        'message': 'Plagiarism Detection API is running',
        'timestamp': datetime.utcnow().isoformat()
    })

@api.route('/upload', methods=['POST'])
def upload_file():
    """Upload pliku z kodem do analizy"""
    if 'file' not in request.files:
        return jsonify({'error': 'Brak pliku w żądaniu'}), 400

    file = request.files['file']

    if file.filename == '':
        return jsonify({'error': 'Nie wybrano pliku'}), 400

    if not allowed_file(file.filename):
        return jsonify({'error': 'Niedozwolony typ pliku'}), 400

    try:
        # Bezpieczna nazwa pliku
        original_filename = file.filename
        filename = secure_filename(file.filename)
        timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
        unique_filename = f"{timestamp}_{filename}"

        # Ścieżka zapisu
        from config import Config
        upload_folder = Config.UPLOAD_FOLDER
        file_path = os.path.join(upload_folder, unique_filename)

        # Zapis pliku
        file.save(file_path)

        # Informacje o pliku
        file_size = os.path.getsize(file_path)
        lines_count = count_lines(file_path)
        language = detect_language(original_filename)

        # Zapis do bazy danych
        session = db.get_session()
        try:
            submission = CodeSubmission(
                filename=unique_filename,
                original_filename=original_filename,
                file_path=file_path,
                language=language,
                file_size=file_size,
                lines_count=lines_count
            )
            session.add(submission)
            session.commit()

            return jsonify({
                'success': True,
                'message': 'Plik został przesłany pomyślnie',
                'file': {
                    'id': submission.id,
                    'filename': original_filename,
                    'language': language,
                    'size': file_size,
                    'lines': lines_count,
                    'uploaded_at': submission.uploaded_at.isoformat()
                }
            }), 201

        except Exception as e:
            session.rollback()
            raise e
        finally:
            session.close()

    except Exception as e:
        return jsonify({'error': f'Błąd podczas przesyłania pliku: {str(e)}'}), 500

@api.route('/submissions', methods=['GET'])
def get_submissions():
    """Pobiera listę wszystkich przesłanych plików"""
    session = db.get_session()
    try:
        submissions = session.query(CodeSubmission).order_by(CodeSubmission.uploaded_at.desc()).all()

        return jsonify({
            'success': True,
            'count': len(submissions),
            'submissions': [{
                'id': s.id,
                'filename': s.original_filename,
                'language': s.language,
                'size': s.file_size,
                'lines': s.lines_count,
                'uploaded_at': s.uploaded_at.isoformat()
            } for s in submissions]
        })

    finally:
        session.close()

@api.route('/submissions/<int:submission_id>', methods=['GET'])
def get_submission(submission_id):
    """Pobiera szczegóły konkretnego pliku"""
    session = db.get_session()
    try:
        submission = session.query(CodeSubmission).filter_by(id=submission_id).first()

        if not submission:
            return jsonify({'error': 'Nie znaleziono pliku'}), 404

        return jsonify({
            'success': True,
            'submission': {
                'id': submission.id,
                'filename': submission.original_filename,
                'language': submission.language,
                'size': submission.file_size,
                'lines': submission.lines_count,
                'uploaded_at': submission.uploaded_at.isoformat()
            }
        })

    finally:
        session.close()

@api.route('/compare', methods=['POST'])
def compare_files():
    """Porównuje dwa pliki pod kątem plagiatu"""
    data = request.get_json()

    if not data or 'source_id' not in data or 'target_id' not in data:
        return jsonify({'error': 'Brak wymaganych parametrów (source_id, target_id)'}), 400

    source_id = data['source_id']
    target_id = data['target_id']

    session = db.get_session()
    try:
        # Pobierz pliki z bazy
        source = session.query(CodeSubmission).filter_by(id=source_id).first()
        target = session.query(CodeSubmission).filter_by(id=target_id).first()

        if not source or not target:
            return jsonify({'error': 'Nie znaleziono jednego lub obu plików'}), 404

        # Lista algorytmów do uruchomienia
        algorithms_results = []

        # 1. Line Comparator
        line_comparator = LineComparator()
        start_time = time.time()
        try:
            line_result = line_comparator.compare(source.file_path, target.file_path)
            execution_time = time.time() - start_time

            algorithms_results.append({
                'name': 'Line Comparison',
                'score': line_result['similarity'],
                'execution_time': round(execution_time, 3),
                'details': line_result
            })
        except Exception as e:
            print(f"Error in line comparator: {str(e)}")
            algorithms_results.append({
                'name': 'Line Comparison',
                'score': 0.0,
                'execution_time': 0.0,
                'details': {'error': str(e)}
            })

        # 2. N-gram Analyzer
        ngram_analyzer = NgramAnalyzer(n=5)
        start_time = time.time()
        try:
            ngram_result = ngram_analyzer.compare(source.file_path, target.file_path)
            execution_time = time.time() - start_time

            algorithms_results.append({
                'name': 'N-gram Analysis (n=5)',
                'score': ngram_result['similarity'],
                'execution_time': round(execution_time, 3),
                'details': ngram_result
            })
        except Exception as e:
            print(f"Error in ngram analyzer: {str(e)}")
            algorithms_results.append({
                'name': 'N-gram Analysis (n=5)',
                'score': 0.0,
                'execution_time': 0.0,
                'details': {'error': str(e)}
            })

        # 3. Winnowing Analyzer
        winnowing_analyzer = WinnowingAnalyzer(k=5, w=4)
        start_time = time.time()
        try:
            winnowing_result = winnowing_analyzer.compare(source.file_path, target.file_path)
            execution_time = time.time() - start_time

            algorithms_results.append({
                'name': 'Winnowing (k=5, w=4)',
                'score': winnowing_result['similarity'],
                'execution_time': round(execution_time, 3),
                'details': winnowing_result
            })
        except Exception as e:
            print(f"Error in winnowing analyzer: {str(e)}")
            algorithms_results.append({
                'name': 'Winnowing (k=5, w=4)',
                'score': 0.0,
                'execution_time': 0.0,
                'details': {'error': str(e)}
            })

        # 4. Token N-gram Analyzer
        token_ngram_analyzer = TokenNgramAnalyzer(n=3)
        start_time = time.time()
        try:
            token_ngram_result = token_ngram_analyzer.compare(source.file_path, target.file_path)
            execution_time = time.time() - start_time

            algorithms_results.append({
                'name': 'Token N-gram (n=3)',
                'score': token_ngram_result['similarity'],
                'execution_time': round(execution_time, 3),
                'details': token_ngram_result
            })
        except Exception as e:
            print(f"Error in token ngram analyzer: {str(e)}")
            algorithms_results.append({
                'name': 'Token N-gram (n=3)',
                'score': 0.0,
                'execution_time': 0.0,
                'details': {'error': str(e)}
            })

        # 5. Comment & String Analyzer (nie wliczany do średniej - tylko informacja dodatkowa)
        comment_analyzer = CommentAnalyzer()
        start_time = time.time()
        try:
            comment_result = comment_analyzer.compare(source.file_path, target.file_path)
            execution_time = time.time() - start_time

            algorithms_results.append({
                'name': 'Comment & String Analysis',
                'score': comment_result['similarity'],
                'execution_time': round(execution_time, 3),
                'details': comment_result
            })
        except Exception as e:
            print(f"Error in comment analyzer: {str(e)}")
            algorithms_results.append({
                'name': 'Comment & String Analysis',
                'score': 0.0,
                'execution_time': 0.0,
                'details': {'error': str(e)}
            })

        # Oblicz średnie podobieństwo (tylko z 4 głównych algorytmów, bez Comment & String)
        # Comment & String jest tylko dodatkiem informacyjnym
        main_algorithms = algorithms_results[:4]  # Pierwsze 4 algorytmy (bez Comment & String)
        if main_algorithms:
            avg_similarity = sum(r['score'] for r in main_algorithms) / len(main_algorithms)
        else:
            avg_similarity = 0.0

        # Zapisz porównanie do bazy
        comparison = Comparison(
            source_id=source_id,
            target_id=target_id,
            similarity_score=avg_similarity
        )
        session.add(comparison)
        session.flush()  # Aby uzyskać ID

        # Zapisz wyniki poszczególnych algorytmów
        for algo_result in algorithms_results:
            comp_result = ComparisonResult(
                comparison_id=comparison.id,
                algorithm_name=algo_result['name'],
                similarity_score=algo_result['score'],
                execution_time=algo_result['execution_time'],
                details=json.dumps(algo_result['details'])
            )
            session.add(comp_result)

        session.commit()

        # Przygotuj odpowiedź
        return jsonify({
            'success': True,
            'comparison': {
                'id': comparison.id,
                'source_id': source_id,
                'target_id': target_id,
                'source_filename': source.original_filename,
                'target_filename': target.original_filename,
                'similarity': round(avg_similarity, 4),
                'compared_at': comparison.comparison_date.isoformat(),
                'algorithms': [
                    {
                        'name': r['name'],
                        'score': round(r['score'], 4),
                        'execution_time': r['execution_time'],
                        'matching_lines': r['details'].get('matching_lines', 0),
                        'total_lines_file1': r['details'].get('total_lines_file1', 0),
                        'total_lines_file2': r['details'].get('total_lines_file2', 0)
                    }
                    for r in algorithms_results
                ]
            }
        })

    except Exception as e:
        session.rollback()
        return jsonify({'error': f'Błąd podczas porównywania: {str(e)}'}), 500

    finally:
        session.close()

@api.route('/compare-with-all/<int:file_id>', methods=['POST'])
def compare_with_all(file_id):
    """
    Porównuje wybrany plik ze wszystkimi innymi plikami w bazie (tego samego języka)

    Zwraca wszystkie porównane pliki posortowane według podobieństwa malejąco

    Accepts custom weights in request body:
    {
        "weights": {
            "line_score": 0.25,
            "ngram_score": 0.25,
            "winnowing_score": 0.25,
            "token_ngram_score": 0.25
        }
    }
    """
    # Get custom weights from request or use defaults
    data = request.get_json() or {}
    weights = data.get('weights', {
        'line_score': 0.25,
        'ngram_score': 0.25,
        'winnowing_score': 0.25,
        'token_ngram_score': 0.25
    })

    session = db.get_session()
    try:
        # Pobierz plik źródłowy
        source = session.query(CodeSubmission).filter_by(id=file_id).first()

        if not source:
            return jsonify({'error': 'Nie znaleziono pliku'}), 404

        # Pobierz wszystkie inne pliki tego samego języka
        all_files = session.query(CodeSubmission).filter(
            CodeSubmission.id != file_id,
            CodeSubmission.language == source.language
        ).all()

        if not all_files:
            return jsonify({
                'success': True,
                'source': {
                    'id': source.id,
                    'filename': source.original_filename,
                    'language': source.language
                },
                'results': [],
                'message': 'Brak innych plików tego samego języka w bazie'
            })

        # Inicjalizuj algorytmy
        line_comparator = LineComparator()
        ngram_analyzer = NgramAnalyzer(n=5)
        winnowing_analyzer = WinnowingAnalyzer(k=5, w=4)
        token_ngram_analyzer = TokenNgramAnalyzer(n=3)
        comment_analyzer = CommentAnalyzer()

        results = []

        # Porównaj z każdym plikiem
        for target in all_files:
            try:
                # Line Comparison
                line_result = line_comparator.compare(source.file_path, target.file_path)
                line_score = line_result['similarity']

                # N-gram Analysis
                ngram_result = ngram_analyzer.compare(source.file_path, target.file_path)
                ngram_score = ngram_result['similarity']

                # Winnowing Analysis
                winnowing_result = winnowing_analyzer.compare(source.file_path, target.file_path)
                winnowing_score = winnowing_result['similarity']

                # Token N-gram Analysis
                token_ngram_result = token_ngram_analyzer.compare(source.file_path, target.file_path)
                token_ngram_score = token_ngram_result['similarity']

                # Comment & String Analysis (tylko informacyjnie, nie wliczane do średniej)
                comment_result = comment_analyzer.compare(source.file_path, target.file_path)
                comment_score = comment_result['similarity']

                # Średnia ważona z czterech głównych algorytmów (bez Comment & String)
                # Use custom weights from user settings
                avg_similarity = (
                    line_score * weights.get('line_score', 0.25) +
                    ngram_score * weights.get('ngram_score', 0.25) +
                    winnowing_score * weights.get('winnowing_score', 0.25) +
                    token_ngram_score * weights.get('token_ngram_score', 0.25)
                )

                results.append({
                    'target_id': target.id,
                    'target_filename': target.original_filename,
                    'target_language': target.language,
                    'target_lines': target.lines_count,
                    'uploaded_at': target.uploaded_at.isoformat(),
                    'similarity': round(avg_similarity, 4),
                    'line_score': round(line_score, 4),
                    'ngram_score': round(ngram_score, 4),
                    'winnowing_score': round(winnowing_score, 4),
                    'token_ngram_score': round(token_ngram_score, 4),
                    'comment_score': round(comment_score, 4),  # Dodatkowa informacja
                    # Czasy wykonania algorytmów
                    'line_execution_time': round(line_result.get('execution_time', 0), 4),
                    'ngram_execution_time': round(ngram_result.get('execution_time', 0), 4),
                    'winnowing_execution_time': round(winnowing_result.get('execution_time', 0), 4),
                    'token_execution_time': round(token_ngram_result.get('execution_time', 0), 4),
                    'comment_execution_time': round(comment_result.get('execution_time', 0), 4),
                    # Szczegóły algorytmów dla modalu
                    'line_details': {
                        'matching_lines': line_result.get('matching_lines'),
                        'total_lines_file1': line_result.get('total_lines_file1'),
                        'total_lines_file2': line_result.get('total_lines_file2')
                    },
                    'ngram_details': {
                        'common_ngrams': ngram_result.get('common_ngrams'),
                        'total_ngrams_file1': ngram_result.get('total_ngrams_file1'),
                        'total_ngrams_file2': ngram_result.get('total_ngrams_file2')
                    },
                    'winnowing_details': {
                        'common_fingerprints': winnowing_result.get('common_fingerprints'),
                        'total_fingerprints_file1': winnowing_result.get('total_fingerprints_file1'),
                        'total_fingerprints_file2': winnowing_result.get('total_fingerprints_file2')
                    },
                    'token_details': {
                        'common_ngrams': token_ngram_result.get('common_ngrams'),
                        'tokens_file1': token_ngram_result.get('tokens_file1'),
                        'tokens_file2': token_ngram_result.get('tokens_file2')
                    },
                    'comment_details': {
                        'common_comments': comment_result.get('common_comments'),
                        'common_strings': comment_result.get('common_strings'),
                        'total_comments_file1': comment_result.get('total_comments_file1'),
                        'total_comments_file2': comment_result.get('total_comments_file2')
                    }
                })

            except Exception as e:
                print(f"Error comparing with file {target.id}: {str(e)}")
                continue

        # Sortuj malejąco po podobieństwie
        results.sort(key=lambda x: x['similarity'], reverse=True)

        # Zwróć wszystkie wyniki (frontend sam zdecyduje ile pokazać)
        return jsonify({
            'success': True,
            'source': {
                'id': source.id,
                'filename': source.original_filename,
                'language': source.language,
                'lines': source.lines_count
            },
            'total_compared': len(results),
            'results': results  # Zwracamy wszystkie wyniki zamiast tylko TOP 5
        })

    except Exception as e:
        return jsonify({'error': f'Błąd podczas porównywania: {str(e)}'}), 500

    finally:
        session.close()

@api.route('/get-file-content/<int:file_id>', methods=['GET'])
def get_file_content(file_id):
    """
    Zwraca zawartość pliku źródłowego dla porównania side-by-side
    """
    session = db.get_session()
    try:
        submission = session.query(CodeSubmission).filter_by(id=file_id).first()

        if not submission:
            return jsonify({'error': 'Nie znaleziono pliku'}), 404

        # Odczytaj zawartość pliku
        with open(submission.file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        return jsonify({
            'success': True,
            'file_id': file_id,
            'filename': submission.original_filename,
            'language': submission.language,
            'content': content,
            'lines': submission.lines_count
        })

    except Exception as e:
        return jsonify({'error': f'Błąd podczas odczytu pliku: {str(e)}'}), 500

    finally:
        session.close()
