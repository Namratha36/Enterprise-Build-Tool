import os
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    PROJECT_NAME: str = "GraphGST AI Backend"
    API_V1_STR: str = "/api"
    
    # DB configuration
    # The URL needs to be asyncpg for SQLAlchemy async engine
    # Expected format from Supabase: postgresql://user:password@host:port/db
    DATABASE_URL: str = ""

    # Gemini configuration
    GEMINI_API_KEY: str = ""

    # JWT Settings
    SECRET_KEY: str = "supersecretkey_please_change_in_production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7 # 7 days

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="ignore")

    @property
    def async_database_url(self) -> str:
        # Convert a standard postgresql:// URL to postgresql+asyncpg://
        if self.DATABASE_URL and self.DATABASE_URL.startswith("postgresql://"):
            return self.DATABASE_URL.replace("postgresql://", "postgresql+asyncpg://", 1)
        return self.DATABASE_URL

settings = Settings()
