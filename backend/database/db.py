from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, scoped_session
from database.models import Base
from config import Config

class Database:
    """Klasa zarządzająca połączeniem z bazą danych"""

    def __init__(self):
        self.engine = None
        self.Session = None

    def init_db(self, app=None):
        """Inicjalizacja bazy danych"""
        if app:
            db_uri = app.config['SQLALCHEMY_DATABASE_URI']
        else:
            db_uri = Config.SQLALCHEMY_DATABASE_URI

        self.engine = create_engine(db_uri, echo=False)
        self.Session = scoped_session(sessionmaker(bind=self.engine))

        # Tworzenie tabel
        Base.metadata.create_all(self.engine)
        print(f"[OK] Baza danych zainicjalizowana: {db_uri}")

    def get_session(self):
        """Zwraca sesję bazy danych"""
        if self.Session is None:
            raise RuntimeError("Baza danych nie została zainicjalizowana. Wywołaj init_db() najpierw.")
        return self.Session()

    def close_session(self):
        """Zamyka sesję"""
        if self.Session:
            self.Session.remove()


# Singleton instance
db = Database()
