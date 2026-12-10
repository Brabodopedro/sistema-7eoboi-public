from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "postgresql://7eoboi:change_me@postgres:5432/7eoboi"
    test_database_url: str = "postgresql://7eoboi:change_me@postgres:5432/7eoboi_test"
    cors_origins: str = "http://localhost:3000,http://127.0.0.1:3000,http://localhost:5173,http://127.0.0.1:5173"
    jwt_secret: str = "dev-change-me-jwt-secret"
    cookie_secure: bool = False
    admin_nome: str = "Administrador"
    admin_email: str = "admin@7eoboi.local"
    admin_password: str = "change_me"


settings = Settings()
