from app.database import engine, Base
from app.models.user import User
from app.models.scan import ScanHistory, BlockedDomain

print("Creating database tables...")
Base.metadata.create_all(bind=engine)
print("Done!")