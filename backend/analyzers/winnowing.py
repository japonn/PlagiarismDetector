"""
Winnowing Algorithm - Fingerprinting dla wykrywania plagiatu

Algorytm Winnowing (Schleimer, Wilkerson, Aiken - 2003):
1. Tokenizuje kod i generuje hash dla każdego tokenu
2. Tworzy k-gramy hashów
3. Używa sliding window do wyboru reprezentatywnych fingerprintów
4. Porównuje fingerprints między plikami

Zalety:
- Odporny na drobne modyfikacje (zmiana nazw zmiennych, formatowanie)
- Gwarantuje wykrycie duplikacji powyżej określonego progu
- Używany w MOSS (Measure of Software Similarity)
- Efektywny dla dużych plików

Parametry:
- k: rozmiar k-gramu (domyślnie 5)
- w: rozmiar okna (window size, domyślnie 4)

Złożoność: O(n) gdzie n to liczba tokenów
"""

import re
import hashlib
import time
from typing import Dict, List, Set, Tuple
from collections import defaultdict


class WinnowingAnalyzer:
    """Implementacja algorytmu Winnowing do wykrywania plagiatu"""

    def __init__(self, k=5, w=4):
        """
        Args:
            k: rozmiar k-gramu (liczba tokenów w k-gramie)
            w: rozmiar okna (window size)
        """
        self.k = k
        self.w = w
        self.name = f"Winnowing (k={k}, w={w})"
        self.description = f"Fingerprinting z k={k}, window={w}"

    def tokenize(self, text: str) -> List[str]:
        """
        Tokenizuje kod na tokeny (słowa, symbole)

        Ignoruje:
        - Białe znaki
        - Komentarze

        Args:
            text: kod źródłowy

        Returns:
            Lista tokenów
        """
        # Usuń komentarze
        text = re.sub(r'//.*?$', '', text, flags=re.MULTILINE)  # // komentarze
        text = re.sub(r'#.*?$', '', text, flags=re.MULTILINE)   # # komentarze
        text = re.sub(r'/\*.*?\*/', '', text, flags=re.DOTALL)  # /* */ komentarze

        # Tokenizuj: słowa, liczby, symbole
        # Dopasowuje: identyfikatory, liczby, operatory, nawiasy, itd.
        tokens = re.findall(r'\w+|[^\s\w]', text.lower())

        # Usuń puste tokeny
        tokens = [t for t in tokens if t.strip()]

        return tokens

    def hash_token(self, token: str) -> int:
        """
        Tworzy hash dla tokenu

        Args:
            token: token do zahashowania

        Returns:
            Hash jako int
        """
        # Użyj MD5 i weź pierwsze 8 bajtów jako int
        hash_obj = hashlib.md5(token.encode('utf-8'))
        hash_bytes = hash_obj.digest()[:8]
        return int.from_bytes(hash_bytes, byteorder='big')

    def generate_kgrams(self, tokens: List[str]) -> List[Tuple[int, int]]:
        """
        Generuje k-gramy tokenów i ich hashe

        Args:
            tokens: lista tokenów

        Returns:
            Lista krotek (position, hash) dla każdego k-gramu
        """
        if len(tokens) < self.k:
            return []

        kgrams = []
        for i in range(len(tokens) - self.k + 1):
            # Weź k kolejnych tokenów
            kgram = tokens[i:i + self.k]

            # Oblicz hash k-gramu (hash konkatenacji tokenów)
            kgram_str = ''.join(kgram)
            kgram_hash = self.hash_token(kgram_str)

            kgrams.append((i, kgram_hash))

        return kgrams

    def select_fingerprints(self, kgrams: List[Tuple[int, int]]) -> Set[Tuple[int, int]]:
        """
        Wybiera fingerprints używając algorytmu Winnowing

        W każdym oknie o rozmiarze w wybiera minimum hash.
        Jeśli jest wiele minimów, wybiera najbardziej prawy.

        Args:
            kgrams: lista (pozycja, hash) k-gramów

        Returns:
            Zbiór wybranych fingerprintów (pozycja, hash)
        """
        if len(kgrams) < self.w:
            # Jeśli za mało k-gramów, zwróć wszystkie
            return set(kgrams)

        fingerprints = set()

        # Dla każdego okna
        for i in range(len(kgrams) - self.w + 1):
            # Weź okno w k-gramów
            window = kgrams[i:i + self.w]

            # Znajdź minimum (najbardziej prawy jeśli kilka)
            min_hash = min(window, key=lambda x: (x[1], -x[0]))

            # Dodaj do fingerprintów
            fingerprints.add(min_hash)

        return fingerprints

    def process_file(self, file_path: str) -> Tuple[List[str], Set[Tuple[int, int]]]:
        """
        Przetwarza plik i generuje fingerprints

        Args:
            file_path: ścieżka do pliku

        Returns:
            (tokens, fingerprints)
        """
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()

            # Tokenizuj
            tokens = self.tokenize(content)

            # Generuj k-gramy
            kgrams = self.generate_kgrams(tokens)

            # Wybierz fingerprints
            fingerprints = self.select_fingerprints(kgrams)

            return tokens, fingerprints

        except Exception as e:
            raise Exception(f"Błąd podczas przetwarzania pliku {file_path}: {str(e)}")

    def compare(self, file1_path: str, file2_path: str) -> Dict:
        """
        Porównuje dwa pliki używając Winnowing

        Returns:
        {
            'similarity': float (0.0 - 1.0),
            'common_fingerprints': int,
            'total_fingerprints_file1': int,
            'total_fingerprints_file2': int,
            'unique_to_file1': int,
            'unique_to_file2': int,
            'k': int,
            'w': int,
            'execution_time': float,
            'details': str
        }
        """
        start_time = time.time()

        # Przetwórz oba pliki
        tokens1, fingerprints1 = self.process_file(file1_path)
        tokens2, fingerprints2 = self.process_file(file2_path)

        # Wyodrębnij tylko hashe (ignoruj pozycje dla porównania)
        hashes1 = set(fp[1] for fp in fingerprints1)
        hashes2 = set(fp[1] for fp in fingerprints2)

        # Oblicz wspólne fingerprints
        common_hashes = hashes1.intersection(hashes2)

        # Oblicz unikalne
        unique_to_file1 = hashes1 - hashes2
        unique_to_file2 = hashes2 - hashes1

        # Oblicz podobieństwo Jaccard
        total_unique = len(hashes1.union(hashes2))
        if total_unique == 0:
            similarity = 0.0
        else:
            similarity = len(common_hashes) / total_unique

        # Oblicz dodatkowe metryki
        # Containment: ile z pliku 1 jest w pliku 2
        if len(hashes1) == 0:
            containment_1_in_2 = 0.0
        else:
            containment_1_in_2 = len(common_hashes) / len(hashes1)

        if len(hashes2) == 0:
            containment_2_in_1 = 0.0
        else:
            containment_2_in_1 = len(common_hashes) / len(hashes2)

        # Przygotuj szczegóły
        execution_time = time.time() - start_time

        details = (
            f"Parametry: k={self.k}, w={self.w}\n"
            f"Tokens file1: {len(tokens1)}\n"
            f"Tokens file2: {len(tokens2)}\n"
            f"Fingerprints file1: {len(hashes1)}\n"
            f"Fingerprints file2: {len(hashes2)}\n"
            f"Wspólnych fingerprintów: {len(common_hashes)}\n"
            f"Unikalnych w pliku 1: {len(unique_to_file1)}\n"
            f"Unikalnych w pliku 2: {len(unique_to_file2)}\n"
            f"Jaccard similarity: {similarity:.2%}\n"
            f"Containment 1→2: {containment_1_in_2:.2%}\n"
            f"Containment 2→1: {containment_2_in_1:.2%}"
        )

        return {
            'similarity': round(similarity, 4),
            'common_fingerprints': len(common_hashes),
            'total_fingerprints_file1': len(hashes1),
            'total_fingerprints_file2': len(hashes2),
            'unique_to_file1': len(unique_to_file1),
            'unique_to_file2': len(unique_to_file2),
            'k': self.k,
            'w': self.w,
            'execution_time': execution_time,
            'containment_1_in_2': round(containment_1_in_2, 4),
            'containment_2_in_1': round(containment_2_in_1, 4),
            'tokens_file1': len(tokens1),
            'tokens_file2': len(tokens2),
            'details': details
        }


# Funkcja pomocnicza do szybkiego użycia
def compare_files_winnowing(file1_path: str, file2_path: str, k: int = 5, w: int = 4) -> Dict:
    """Porównuje dwa pliki używając algorytmu Winnowing"""
    analyzer = WinnowingAnalyzer(k=k, w=w)
    return analyzer.compare(file1_path, file2_path)
