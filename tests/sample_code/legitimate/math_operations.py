# Math Operations - Legitimate Different Implementation

class MathOperations:
    """A class for basic math operations"""

    @staticmethod
    def sum_numbers(num1, num2):
        result = num1 + num2
        return result

    @staticmethod
    def difference(num1, num2):
        result = num1 - num2
        return result

    @staticmethod
    def product(num1, num2):
        result = num1 * num2
        return result

    @staticmethod
    def quotient(num1, num2):
        if num2 != 0:
            result = num1 / num2
            return result
        else:
            return "Error: Division by zero"

# Usage example
calculator = MathOperations()
value1 = 20
value2 = 4

print("Sum:", calculator.sum_numbers(value1, value2))
print("Difference:", calculator.difference(value1, value2))
print("Product:", calculator.product(value1, value2))
print("Quotient:", calculator.quotient(value1, value2))
