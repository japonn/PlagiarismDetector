# Calculator - Plagiarized Version (minor changes)

def add(x, y):
    """Dodaje dwie liczby"""
    return x + y

def subtract(x, y):
    """Odejmuje dwie liczby"""
    return x - y

def multiply(x, y):
    """Mnoży dwie liczby"""
    return x * y

def divide(x, y):
    """Dzieli dwie liczby"""
    if y == 0:
        raise ValueError("Nie można dzielić przez zero")
    return x / y

# Główna część programu
if __name__ == "__main__":
    print("Program Kalkulatora")
    a = 10
    b = 5

    print(f"Dodawanie: {add(a, b)}")
    print(f"Odejmowanie: {subtract(a, b)}")
    print(f"Mnożenie: {multiply(a, b)}")
    print(f"Dzielenie: {divide(a, b)}")
