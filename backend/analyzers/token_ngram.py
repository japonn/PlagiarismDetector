"""
Token-based N-gram Analyzer - Analiza N-gramów tokenów

Algorytm:
1. Tokenizuje kod na tokeny semantyczne (słowa kluczowe, identyfikatory, operatory)
2. Tworzy n-gramy z sekwencji tokenów (nie znaków!)
3. Porównuje zbiory n-gramów używając Jaccard similarity

Zalety nad character n-grams:
- Bardziej odporny na zmiany formatowania (białe znaki, wcięcia)
- Wykrywa strukturalne podobieństwa w kodzie
- Ignoruje kosmetyczne różnice (nazwy zmiennych można zmienić ale struktura zostaje)
- Wykrywa skopiowane bloki logiczne

Przykład:
Kod: "def add(a, b):"
Character 3-grams: "def", "ef ", "f a", ...
Token 3-grams: ("def", "add", "("), ("add", "(", "a"), ("(", "a", ","), ...

Złożoność: O(n) gdzie n to liczba tokenów
"""

import re
import time
from typing import Dict, List, Set, Tuple
from collections import Counter


class TokenNgramAnalyzer:
    """Analizator N-gramów tokenów kodu"""

    def __init__(self, n=3):
        """
        Args:
            n: rozmiar n-gramu (domyślnie 3)
        """
        self.n = n
        self.name = f"Token N-gram (n={n})"
        self.description = f"Porównanie {n}-gramów tokenów kodu"

    def tokenize(self, text: str) -> List[str]:
        """
        Tokenizuje kod na tokeny semantyczne

        Typy tokenów:
        - Słowa kluczowe (def, class, if, for, etc.)
        - Identyfikatory (nazwy zmiennych, funkcji)
        - Literały liczbowe
        - Operatory (+, -, *, ==, etc.)
        - Nawiasy i separatory
        - Stringi (uproszczone do <STR>)

        Args:
            text: kod źródłowy

        Returns:
            Lista tokenów
        """
        # Usuń komentarze
        text = re.sub(r'//.*?$', '', text, flags=re.MULTILINE)  # // komentarze
        text = re.sub(r'#.*?$', '', text, flags=re.MULTILINE)   # # komentarze
        text = re.sub(r'/\*.*?\*/', '', text, flags=re.DOTALL)  # /* */ komentarze

        # Zamień stringi na placeholder (aby nie analizować ich zawartości)
        text = re.sub(r'"[^"]*"', '<STR>', text)
        text = re.sub(r"'[^']*'", '<STR>', text)

        # Lista tokenów
        tokens = []

        # Regex do tokenizacji
        # Dopasowuje: liczby, identyfikatory, operatory wieloznakowe, pojedyncze znaki
        token_pattern = re.compile(r'''
            \d+\.?\d*           # liczby (int i float)
            |\w+                # identyfikatory i słowa kluczowe
            |==|!=|<=|>=|<<|>>|&&|\|\||->|=>  # operatory wieloznakowe
            |[+\-*/=<>!&|^~%]   # operatory jednoznakowe
            |[(){}\[\];:,.]     # nawiasy i separatory
        ''', re.VERBOSE)

        # Znajdź wszystkie tokeny
        for match in token_pattern.finditer(text):
            token = match.group(0)
            # Normalizuj token
            token = token.lower()
            tokens.append(token)

        return tokens

    def generate_token_ngrams(self, tokens: List[str]) -> List[Tuple[str, ...]]:
        """
        Generuje n-gramy z listy tokenów

        Args:
            tokens: lista tokenów

        Returns:
            Lista n-gramów (jako tuple)
        """
        if len(tokens) < self.n:
            return []

        ngrams = []
        for i in range(len(tokens) - self.n + 1):
            ngram = tuple(tokens[i:i + self.n])
            ngrams.append(ngram)

        return ngrams

    def process_file(self, file_path: str) -> Tuple[List[str], Set[Tuple[str, ...]]]:
        """
        Przetwarza plik i generuje token n-gramy

        Args:
            file_path: ścieżka do pliku

        Returns:
            (tokens, set of n-grams)
        """
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()

            # Tokenizuj
            tokens = self.tokenize(content)

            # Generuj n-gramy
            ngrams_list = self.generate_token_ngrams(tokens)
            ngrams_set = set(ngrams_list)

            return tokens, ngrams_set

        except Exception as e:
            raise Exception(f"Błąd podczas przetwarzania pliku {file_path}: {str(e)}")

    def compare(self, file1_path: str, file2_path: str) -> Dict:
        """
        Porównuje dwa pliki używając token n-gramów

        Returns:
        {
            'similarity': float (0.0 - 1.0),
            'common_ngrams': int,
            'total_ngrams_file1': int,
            'total_ngrams_file2': int,
            'unique_to_file1': int,
            'unique_to_file2': int,
            'n': int,
            'tokens_file1': int,
            'tokens_file2': int,
            'execution_time': float,
            'details': str
        }
        """
        start_time = time.time()

        # Przetwórz oba pliki
        tokens1, ngrams1 = self.process_file(file1_path)
        tokens2, ngrams2 = self.process_file(file2_path)

        # Oblicz wspólne n-gramy
        common_ngrams = ngrams1.intersection(ngrams2)

        # Oblicz unikalne
        unique_to_file1 = ngrams1 - ngrams2
        unique_to_file2 = ngrams2 - ngrams1

        # Oblicz podobieństwo Jaccard
        total_unique = len(ngrams1.union(ngrams2))
        if total_unique == 0:
            similarity = 0.0
        else:
            similarity = len(common_ngrams) / total_unique

        # Oblicz dodatkowe metryki
        # Dice coefficient
        if len(ngrams1) + len(ngrams2) == 0:
            dice_coefficient = 0.0
        else:
            dice_coefficient = (2 * len(common_ngrams)) / (len(ngrams1) + len(ngrams2))

        # Overlap coefficient (min-based similarity)
        if min(len(ngrams1), len(ngrams2)) == 0:
            overlap_coefficient = 0.0
        else:
            overlap_coefficient = len(common_ngrams) / min(len(ngrams1), len(ngrams2))

        # Containment (ile z pliku 1 jest w pliku 2)
        if len(ngrams1) == 0:
            containment_1_in_2 = 0.0
        else:
            containment_1_in_2 = len(common_ngrams) / len(ngrams1)

        if len(ngrams2) == 0:
            containment_2_in_1 = 0.0
        else:
            containment_2_in_1 = len(common_ngrams) / len(ngrams2)

        # Przykładowe wspólne n-gramy (pierwsze 5)
        sample_common = list(common_ngrams)[:5]
        sample_common_str = '\n'.join([' '.join(ng) for ng in sample_common])

        # Przygotuj szczegóły
        execution_time = time.time() - start_time

        details = (
            f"N-gram size: {self.n} tokens\n"
            f"Tokens file1: {len(tokens1)}\n"
            f"Tokens file2: {len(tokens2)}\n"
            f"N-grams file1: {len(ngrams1)}\n"
            f"N-grams file2: {len(ngrams2)}\n"
            f"Wspólnych n-gramów: {len(common_ngrams)}\n"
            f"Unikalnych w pliku 1: {len(unique_to_file1)}\n"
            f"Unikalnych w pliku 2: {len(unique_to_file2)}\n"
            f"Jaccard similarity: {similarity:.2%}\n"
            f"Dice coefficient: {dice_coefficient:.2%}\n"
            f"Overlap coefficient: {overlap_coefficient:.2%}\n"
            f"Containment 1→2: {containment_1_in_2:.2%}\n"
            f"Containment 2→1: {containment_2_in_1:.2%}\n"
            f"\nPrzykładowe wspólne n-gramy:\n{sample_common_str}"
        )

        return {
            'similarity': round(similarity, 4),
            'common_ngrams': len(common_ngrams),
            'total_ngrams_file1': len(ngrams1),
            'total_ngrams_file2': len(ngrams2),
            'unique_to_file1': len(unique_to_file1),
            'unique_to_file2': len(unique_to_file2),
            'n': self.n,
            'tokens_file1': len(tokens1),
            'tokens_file2': len(tokens2),
            'execution_time': execution_time,
            'dice_coefficient': round(dice_coefficient, 4),
            'overlap_coefficient': round(overlap_coefficient, 4),
            'containment_1_in_2': round(containment_1_in_2, 4),
            'containment_2_in_1': round(containment_2_in_1, 4),
            'details': details
        }


# Funkcja pomocnicza do szybkiego użycia
def compare_files_token_ngram(file1_path: str, file2_path: str, n: int = 3) -> Dict:
    """Porównuje dwa pliki używając token n-gramów"""
    analyzer = TokenNgramAnalyzer(n=n)
    return analyzer.compare(file1_path, file2_path)
