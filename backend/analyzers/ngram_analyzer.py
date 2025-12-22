"""
N-gram Text Analyzer - Analiza N-gramów tekstowych

Algorytm:
1. Dzieli tekst na n-gramy (ciągi n znaków)
2. Tworzy zbiory n-gramów dla obu plików
3. Oblicza podobieństwo Jaccard

N-gramy są skuteczne w wykrywaniu plagiatu, ponieważ:
- Wykrywają podobieństwa mimo zmiany nazw zmiennych
- Są odporne na drobne modyfikacje
- Wykrywają skopiowane fragmenty kodu

Złożoność: O(n + m) gdzie n, m to długości tekstów
"""

import re
import time
from typing import Dict, List, Set


class NgramAnalyzer:
    """Analizator N-gramów tekstowych"""

    def __init__(self, n=5):
        """
        Args:
            n: rozmiar n-gramu (domyślnie 5)
        """
        self.n = n
        self.name = f"N-gram Analysis (n={n})"
        self.description = f"Porównanie {n}-gramów tekstowych"

    def normalize_text(self, text: str) -> str:
        """
        Normalizuje tekst:
        - Usuwa komentarze
        - Usuwa białe znaki (zostawia pojedyncze spacje)
        - Konwertuje na lowercase
        """
        # Usuń komentarze
        text = re.sub(r'//.*?$', '', text, flags=re.MULTILINE)  # // komentarze
        text = re.sub(r'#.*?$', '', text, flags=re.MULTILINE)   # # komentarze
        text = re.sub(r'/\*.*?\*/', '', text, flags=re.DOTALL)  # /* */ komentarze

        # Usuń nadmiarowe białe znaki
        text = re.sub(r'\s+', ' ', text)

        # Lowercase
        text = text.lower().strip()

        return text

    def generate_ngrams(self, text: str, n: int = None) -> Set[str]:
        """
        Generuje n-gramy z tekstu

        Args:
            text: tekst źródłowy
            n: rozmiar n-gramu (jeśli None, użyj self.n)

        Returns:
            Zbiór n-gramów
        """
        if n is None:
            n = self.n

        if len(text) < n:
            return set()

        ngrams = set()
        for i in range(len(text) - n + 1):
            ngram = text[i:i + n]
            ngrams.add(ngram)

        return ngrams

    def read_and_process_file(self, file_path: str) -> tuple[str, Set[str]]:
        """
        Wczytuje plik, normalizuje i generuje n-gramy

        Returns:
            (znormalizowany_tekst, zbiór_ngramów)
        """
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()

            # Normalizuj
            normalized = self.normalize_text(content)

            # Generuj n-gramy
            ngrams = self.generate_ngrams(normalized)

            return normalized, ngrams

        except Exception as e:
            raise Exception(f"Błąd podczas czytania pliku {file_path}: {str(e)}")

    def compare(self, file1_path: str, file2_path: str) -> Dict:
        """
        Porównuje dwa pliki używając n-gramów

        Returns:
        {
            'similarity': float (0.0 - 1.0),
            'common_ngrams': int,
            'total_ngrams_file1': int,
            'total_ngrams_file2': int,
            'unique_to_file1': int,
            'unique_to_file2': int,
            'n': int,
            'execution_time': float,
            'details': str
        }
        """
        start_time = time.time()

        # Wczytaj i przetwórz pliki
        text1, ngrams1 = self.read_and_process_file(file1_path)
        text2, ngrams2 = self.read_and_process_file(file2_path)

        # Oblicz wspólne n-gramy
        common_ngrams = ngrams1.intersection(ngrams2)

        # Oblicz unikalne n-gramy
        unique_to_file1 = ngrams1 - ngrams2
        unique_to_file2 = ngrams2 - ngrams1

        # Oblicz podobieństwo Jaccard
        total_unique_ngrams = len(ngrams1.union(ngrams2))
        if total_unique_ngrams == 0:
            similarity = 0.0
        else:
            similarity = len(common_ngrams) / total_unique_ngrams

        # Oblicz dodatkowy wskaźnik - Dice coefficient
        if len(ngrams1) + len(ngrams2) == 0:
            dice_coefficient = 0.0
        else:
            dice_coefficient = (2 * len(common_ngrams)) / (len(ngrams1) + len(ngrams2))

        # Przygotuj szczegóły
        execution_time = time.time() - start_time

        details = (
            f"N-gram size: {self.n}\n"
            f"Wspólnych n-gramów: {len(common_ngrams)}\n"
            f"Unikalnych w pliku 1: {len(unique_to_file1)}\n"
            f"Unikalnych w pliku 2: {len(unique_to_file2)}\n"
            f"Jaccard similarity: {similarity:.2%}\n"
            f"Dice coefficient: {dice_coefficient:.2%}\n"
            f"Text length file1: {len(text1)} chars\n"
            f"Text length file2: {len(text2)} chars"
        )

        return {
            'similarity': round(similarity, 4),
            'common_ngrams': len(common_ngrams),
            'total_ngrams_file1': len(ngrams1),
            'total_ngrams_file2': len(ngrams2),
            'unique_to_file1': len(unique_to_file1),
            'unique_to_file2': len(unique_to_file2),
            'n': self.n,
            'execution_time': execution_time,
            'dice_coefficient': round(dice_coefficient, 4),
            'details': details
        }


# Funkcje pomocnicze do szybkiego użycia
def compare_files_ngram(file1_path: str, file2_path: str, n: int = 5) -> Dict:
    """Porównuje dwa pliki używając n-gramów"""
    analyzer = NgramAnalyzer(n=n)
    return analyzer.compare(file1_path, file2_path)
