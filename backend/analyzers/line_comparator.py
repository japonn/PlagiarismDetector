"""
Line Comparator - Porównanie linii kodu

Algorytm:
1. Wczytuje oba pliki
2. Normalizuje każdą linię (usuwa białe znaki, komentarze)
3. Porównuje znormalizowane linie
4. Oblicza współczynnik podobieństwa

Złożoność: O(n*m) gdzie n, m to liczby linii
"""

import re
import time
from typing import Tuple, Dict, List


class LineComparator:
    """Porównuje pliki kod linia po linii"""

    def __init__(self):
        self.name = "Line Comparison"
        self.description = "Porównanie znormalizowanych linii kodu"

    def normalize_line(self, line: str) -> str:
        """
        Normalizuje linię kodu:
        - Usuwa białe znaki na początku i końcu
        - Usuwa komentarze
        - Konwertuje na lowercase
        - Usuwa puste linie
        """
        # Usuń komentarze (podstawowe dla popularnych języków)
        line = re.sub(r'//.*$', '', line)  # // komentarze (C++, Java, JS)
        line = re.sub(r'#.*$', '', line)   # # komentarze (Python)
        line = re.sub(r'/\*.*?\*/', '', line)  # /* */ komentarze

        # Usuń białe znaki i konwertuj na lowercase
        line = line.strip().lower()

        return line

    def read_and_normalize_file(self, file_path: str) -> List[str]:
        """
        Wczytuje plik i normalizuje każdą linię
        Zwraca listę znormalizowanych, niepustych linii
        """
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                lines = f.readlines()

            # Normalizuj i usuń puste linie
            normalized = [
                self.normalize_line(line)
                for line in lines
            ]

            # Usuń puste linie
            normalized = [line for line in normalized if line]

            return normalized

        except Exception as e:
            raise Exception(f"Błąd podczas czytania pliku {file_path}: {str(e)}")

    def compare(self, file1_path: str, file2_path: str) -> Dict:
        """
        Porównuje dwa pliki

        Zwraca:
        {
            'similarity': float (0.0 - 1.0),
            'matching_lines': int,
            'total_lines_file1': int,
            'total_lines_file2': int,
            'unique_to_file1': int,
            'unique_to_file2': int,
            'execution_time': float,
            'details': str
        }
        """
        start_time = time.time()

        # Wczytaj i znormalizuj pliki
        lines1 = self.read_and_normalize_file(file1_path)
        lines2 = self.read_and_normalize_file(file2_path)

        # Konwertuj na zbiory dla szybszego porównania
        set1 = set(lines1)
        set2 = set(lines2)

        # Oblicz wspólne linie
        common_lines = set1.intersection(set2)

        # Oblicz unikalne linie
        unique_to_file1 = set1 - set2
        unique_to_file2 = set2 - set1

        # Oblicz współczynnik podobieństwa (Jaccard similarity)
        total_unique_lines = len(set1.union(set2))
        if total_unique_lines == 0:
            similarity = 0.0
        else:
            similarity = len(common_lines) / total_unique_lines

        execution_time = time.time() - start_time

        # Przygotuj szczegóły
        details = (
            f"Wspólnych linii: {len(common_lines)}\n"
            f"Unikalnych w pliku 1: {len(unique_to_file1)}\n"
            f"Unikalnych w pliku 2: {len(unique_to_file2)}\n"
            f"Jaccard similarity: {similarity:.2%}"
        )

        return {
            'similarity': round(similarity, 4),
            'matching_lines': len(common_lines),
            'total_lines_file1': len(lines1),
            'total_lines_file2': len(lines2),
            'unique_to_file1': len(unique_to_file1),
            'unique_to_file2': len(unique_to_file2),
            'execution_time': execution_time,
            'details': details
        }


# Funkcja pomocnicza do szybkiego użycia
def compare_files(file1_path: str, file2_path: str) -> Dict:
    """Porównuje dwa pliki używając LineComparator"""
    comparator = LineComparator()
    return comparator.compare(file1_path, file2_path)
