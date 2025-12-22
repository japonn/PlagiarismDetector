from database.db import db
from database.models import CodeSubmission, Comparison, ComparisonResult, CodeMetrics

__all__ = ['db', 'CodeSubmission', 'Comparison', 'ComparisonResult', 'CodeMetrics']
