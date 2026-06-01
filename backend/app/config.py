import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    postgres_host: str = os.getenv("POSTGRES_HOST", "db")
    postgres_port: int = int(os.getenv("POSTGRES_PORT", "5432"))
    postgres_db: str = os.getenv("POSTGRES_DB", "inventorydb")
    postgres_user: str = os.getenv("POSTGRES_USER", "inventory_user")
    postgres_password: str = os.getenv("POSTGRES_PASSWORD", "inventory_pass")
    cors_origins: list[str] = [origin.strip() for origin in os.getenv("CORS_ORIGINS", "http://localhost:3000").split(",") if origin.strip()]
    api_prefix: str = os.getenv("API_PREFIX", "")

    @property
    def database_url(self) -> str:
        return f"postgresql://{self.postgres_user}:{self.postgres_password}@{self.postgres_host}:{self.postgres_port}/{self.postgres_db}"

settings = Settings()
