from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime

db = None  # Will be set by app.py

def create_user_model():
    class User(db.Model):
        __tablename__ = 'users'
        
        id = db.Column(db.Integer, primary_key=True)
        email = db.Column(db.String(120), unique=True, nullable=False)
        password_hash = db.Column(db.String(255), nullable=False)
        is_pro = db.Column(db.Boolean, default=False)
        created_at = db.Column(db.DateTime, default=datetime.utcnow)
        
        # Relationships
        checkpoints = db.relationship('Checkpoint', backref='user', lazy=True, cascade='all, delete-orphan')
        timelines = db.relationship('Timeline', backref='user', lazy=True, cascade='all, delete-orphan')
        
        def set_password(self, password):
            self.password_hash = generate_password_hash(password)
        
        def check_password(self, password):
            return check_password_hash(self.password_hash, password)
        
        def to_dict(self):
            return {
                'id': self.id,
                'email': self.email,
                'is_pro': self.is_pro,
                'created_at': self.created_at.isoformat()
            }
    
    return User