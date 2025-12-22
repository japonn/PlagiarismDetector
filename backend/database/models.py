from datetime import datetime
from sqlalchemy import create_engine, Column, Integer, String, Text, Float, DateTime, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship

Base = declarative_base()

class CodeSubmission(Base):
    """Model dla przesłanych plików z kodem"""
    __tablename__ = 'code_submissions'

    id = Column(Integer, primary_key=True)
    filename = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=False)
    file_path = Column(String(500), nullable=False)
    language = Column(String(50))
    file_size = Column(Integer)  # w bajtach
    lines_count = Column(Integer)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    # Relacje
    comparisons_as_source = relationship('Comparison', foreign_keys='Comparison.source_id', back_populates='source')
    comparisons_as_target = relationship('Comparison', foreign_keys='Comparison.target_id', back_populates='target')

    def __repr__(self):
        return f'<CodeSubmission {self.original_filename}>'


class Comparison(Base):
    """Model dla porównań między plikami"""
    __tablename__ = 'comparisons'

    id = Column(Integer, primary_key=True)
    source_id = Column(Integer, ForeignKey('code_submissions.id'), nullable=False)
    target_id = Column(Integer, ForeignKey('code_submissions.id'), nullable=False)
    similarity_score = Column(Float, nullable=False)  # 0.0 - 1.0
    comparison_date = Column(DateTime, default=datetime.utcnow)

    # Relacje
    source = relationship('CodeSubmission', foreign_keys=[source_id], back_populates='comparisons_as_source')
    target = relationship('CodeSubmission', foreign_keys=[target_id], back_populates='comparisons_as_target')

    # Szczegółowe wyniki
    results = relationship('ComparisonResult', back_populates='comparison', cascade='all, delete-orphan')

    def __repr__(self):
        return f'<Comparison {self.source_id} vs {self.target_id}: {self.similarity_score:.2%}>'


class ComparisonResult(Base):
    """Model dla szczegółowych wyników poszczególnych algorytmów"""
    __tablename__ = 'comparison_results'

    id = Column(Integer, primary_key=True)
    comparison_id = Column(Integer, ForeignKey('comparisons.id'), nullable=False)
    algorithm_name = Column(String(100), nullable=False)  # np. 'winnowing', 'ngram_text', 'line_compare'
    similarity_score = Column(Float, nullable=False)
    execution_time = Column(Float)  # czas w sekundach
    details = Column(Text)  # JSON z dodatkowymi szczegółami

    # Relacje
    comparison = relationship('Comparison', back_populates='results')

    def __repr__(self):
        return f'<ComparisonResult {self.algorithm_name}: {self.similarity_score:.2%}>'


class CodeMetrics(Base):
    """Model dla metryk kodu"""
    __tablename__ = 'code_metrics'

    id = Column(Integer, primary_key=True)
    submission_id = Column(Integer, ForeignKey('code_submissions.id'), nullable=False)

    # Metryki
    loc = Column(Integer)  # Lines of Code
    sloc = Column(Integer)  # Source Lines of Code (bez pustych i komentarzy)
    comment_lines = Column(Integer)
    blank_lines = Column(Integer)

    # Kompleksowość
    cyclomatic_complexity = Column(Float)
    functions_count = Column(Integer)
    classes_count = Column(Integer)
    avg_function_length = Column(Float)

    # Styl kodowania
    avg_line_length = Column(Float)
    max_line_length = Column(Integer)
    indentation_type = Column(String(20))  # 'spaces', 'tabs', 'mixed'

    calculated_at = Column(DateTime, default=datetime.utcnow)

    def __repr__(self):
        return f'<CodeMetrics for submission {self.submission_id}>'
