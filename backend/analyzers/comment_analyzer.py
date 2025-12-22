"""
Comment & String Analyzer - Analiza komentarzy i stringów

Algorytm:
1. Ekstraktuje wszystkie komentarze z kodu (liniowe i blokowe)
2. Ekstraktuje wszystkie literały stringowe
3. Normalizuje i porównuje te elementy używając Jaccard similarity

Zastosowanie:
- Wykrywa skopiowane komentarze (często zapominane podczas "czyszczenia" plagiatu)
- Wykrywa identyczne stringi (komunikaty błędów, nazwy, stałe tekstowe)
- Uzupełnia algorytmy strukturalne (tokeny, n-gramy)

Zalety:
- Wykrywa komentarze - często ignorowane przez plagiatora
- Proste w implementacji
- Szybkie wykonanie O(n)
- Wykrywa identyczne stringi (trudne do ukrycia)

Wady:
- Łatwe do obejścia (usunięcie komentarzy)
- Mało skuteczne przy zminimalizowanym kodzie
- Nie wykrywa zmian strukturalnych

Przykład:
Kod 1:
    # Calculate sum of two numbers
    def add(a, b):
        return a + b  # Simple addition

Kod 2:
    # Calculate sum of two numbers
    def sum(x, y):
        return x + y  # Simple addition

Comment similarity: 100% (identyczne komentarze mimo zmiany nazw)
"""

import re
import time
from typing import Dict, List, Set, Tuple
from collections import Counter


class CommentAnalyzer:
    """Analizator komentarzy i stringów w kodzie"""

    def __init__(self):
        self.name = "Comment & String Analysis"
        self.description = "Porównanie komentarzy i literałów stringowych"

    def extract_comments(self, text: str, language: str = 'python') -> List[str]:
        """
        Ekstraktuje komentarze z kodu

        Obsługuje:
        - Python: # komentarze
        - C/Java/JS: // komentarze i /* */ bloki
        - Docstringi Python: \"\"\" \"\"\"

        Args:
            text: kod źródłowy
            language: język programowania

        Returns:
            Lista komentarzy (znormalizowanych)
        """
        comments = []

        if language in ['python', 'py']:
            # Python # komentarze
            for match in re.finditer(r'#(.*)$', text, re.MULTILINE):
                comment = match.group(1).strip()
                if comment:  # Pomiń puste
                    comments.append(comment.lower())

            # Python docstringi (""" """)
            for match in re.finditer(r'"""(.*?)"""', text, re.DOTALL):
                comment = match.group(1).strip()
                if comment:
                    # Normalizuj białe znaki
                    comment = re.sub(r'\s+', ' ', comment)
                    comments.append(comment.lower())

            # Python docstringi (''' ''')
            for match in re.finditer(r"'''(.*?)'''", text, re.DOTALL):
                comment = match.group(1).strip()
                if comment:
                    comment = re.sub(r'\s+', ' ', comment)
                    comments.append(comment.lower())

        # C/C++/Java/JavaScript style komentarze
        # // komentarze
        for match in re.finditer(r'//(.*)$', text, re.MULTILINE):
            comment = match.group(1).strip()
            if comment:
                comments.append(comment.lower())

        # /* */ komentarze
        for match in re.finditer(r'/\*(.*?)\*/', text, re.DOTALL):
            comment = match.group(1).strip()
            if comment:
                comment = re.sub(r'\s+', ' ', comment)
                comments.append(comment.lower())

        return comments

    def extract_strings(self, text: str) -> List[str]:
        """
        Ekstraktuje literały stringowe z kodu

        Obsługuje:
        - Stringi w podwójnych cudzysłowach: "text"
        - Stringi w pojedynczych cudzysłowach: 'text'
        - Escape sequences (ignorowane)

        Args:
            text: kod źródłowy

        Returns:
            Lista stringów (znormalizowanych)
        """
        strings = []

        # Stringi w podwójnych cudzysłowach
        for match in re.finditer(r'"([^"\\]*(\\.[^"\\]*)*)"', text):
            string_content = match.group(1)
            if string_content and len(string_content) > 2:  # Pomiń krótkie stringi (np. ", ")
                # Normalizuj
                string_content = string_content.strip().lower()
                strings.append(string_content)

        # Stringi w pojedynczych cudzysłowach
        for match in re.finditer(r"'([^'\\]*(\\.[^'\\]*)*)'", text):
            string_content = match.group(1)
            if string_content and len(string_content) > 2:
                string_content = string_content.strip().lower()
                strings.append(string_content)

        return strings

    def process_file(self, file_path: str) -> Tuple[List[str], List[str]]:
        """
        Przetwarza plik i ekstraktuje komentarze i stringi

        Args:
            file_path: ścieżka do pliku

        Returns:
            (comments, strings)
        """
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()

            # Wykryj język na podstawie rozszerzenia
            language = 'python'
            if file_path.endswith('.py'):
                language = 'python'
            elif file_path.endswith(('.c', '.cpp', '.h', '.java', '.js', '.jsx', '.ts', '.tsx')):
                language = 'c'

            comments = self.extract_comments(content, language)
            strings = self.extract_strings(content)

            return comments, strings

        except Exception as e:
            raise Exception(f"Błąd podczas przetwarzania pliku {file_path}: {str(e)}")

    def compare(self, file1_path: str, file2_path: str) -> Dict:
        """
        Porównuje dwa pliki pod kątem komentarzy i stringów

        Returns:
        {
            'similarity': float (0.0 - 1.0),
            'comment_similarity': float,
            'string_similarity': float,
            'common_comments': int,
            'common_strings': int,
            'total_comments_file1': int,
            'total_comments_file2': int,
            'total_strings_file1': int,
            'total_strings_file2': int,
            'execution_time': float,
            'details': str
        }
        """
        start_time = time.time()

        # Przetwórz oba pliki
        comments1, strings1 = self.process_file(file1_path)
        comments2, strings2 = self.process_file(file2_path)

        # Konwertuj na zbiory dla porównania
        comments_set1 = set(comments1)
        comments_set2 = set(comments2)
        strings_set1 = set(strings1)
        strings_set2 = set(strings2)

        # Podobieństwo komentarzy (Jaccard)
        common_comments = comments_set1.intersection(comments_set2)
        total_unique_comments = comments_set1.union(comments_set2)
        if len(total_unique_comments) == 0:
            comment_similarity = 0.0
        else:
            comment_similarity = len(common_comments) / len(total_unique_comments)

        # Podobieństwo stringów (Jaccard)
        common_strings = strings_set1.intersection(strings_set2)
        total_unique_strings = strings_set1.union(strings_set2)
        if len(total_unique_strings) == 0:
            string_similarity = 0.0
        else:
            string_similarity = len(common_strings) / len(total_unique_strings)

        # Całkowite podobieństwo (średnia ważona)
        # Jeśli brak komentarzy lub stringów, liczy się tylko to co jest dostępne
        weights = []
        scores = []

        if len(total_unique_comments) > 0:
            weights.append(0.6)  # Komentarze mają większą wagę (bardziej unikalne)
            scores.append(comment_similarity)

        if len(total_unique_strings) > 0:
            weights.append(0.4)  # Stringi mają mniejszą wagę (mogą być generyczne)
            scores.append(string_similarity)

        if len(weights) == 0:
            overall_similarity = 0.0
        else:
            # Średnia ważona
            overall_similarity = sum(w * s for w, s in zip(weights, scores)) / sum(weights)

        # Przykładowe wspólne elementy (pierwsze 3)
        sample_comments = list(common_comments)[:3]
        sample_strings = list(common_strings)[:3]

        # Przygotuj szczegóły
        execution_time = time.time() - start_time

        details = (
            f"Komentarze:\n"
            f"  Plik 1: {len(comments1)} komentarzy ({len(comments_set1)} unikalnych)\n"
            f"  Plik 2: {len(comments2)} komentarzy ({len(comments_set2)} unikalnych)\n"
            f"  Wspólne: {len(common_comments)}\n"
            f"  Podobieństwo: {comment_similarity:.2%}\n"
            f"\n"
            f"Stringi:\n"
            f"  Plik 1: {len(strings1)} stringów ({len(strings_set1)} unikalnych)\n"
            f"  Plik 2: {len(strings2)} stringów ({len(strings_set2)} unikalnych)\n"
            f"  Wspólne: {len(common_strings)}\n"
            f"  Podobieństwo: {string_similarity:.2%}\n"
            f"\n"
            f"Całkowite podobieństwo: {overall_similarity:.2%}\n"
        )

        if sample_comments:
            details += f"\nPrzykładowe wspólne komentarze:\n"
            for comment in sample_comments:
                details += f"  - {comment[:60]}{'...' if len(comment) > 60 else ''}\n"

        if sample_strings:
            details += f"\nPrzykładowe wspólne stringi:\n"
            for string in sample_strings:
                details += f"  - \"{string[:60]}{'...' if len(string) > 60 else ''}\"\n"

        return {
            'similarity': round(overall_similarity, 4),
            'comment_similarity': round(comment_similarity, 4),
            'string_similarity': round(string_similarity, 4),
            'common_comments': len(common_comments),
            'common_strings': len(common_strings),
            'total_comments_file1': len(comments_set1),
            'total_comments_file2': len(comments_set2),
            'total_strings_file1': len(strings_set1),
            'total_strings_file2': len(strings_set2),
            'execution_time': execution_time,
            'details': details
        }


# Funkcja pomocnicza do szybkiego użycia
def compare_files_comments(file1_path: str, file2_path: str) -> Dict:
    """Porównuje dwa pliki pod kątem komentarzy i stringów"""
    analyzer = CommentAnalyzer()
    return analyzer.compare(file1_path, file2_path)
