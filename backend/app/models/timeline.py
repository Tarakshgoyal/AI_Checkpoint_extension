from flask_sqlalchemy import SQLAlchemy

db = None  # Will be set by app.py
from datetime import datetime
import uuid

class Timeline(db.Model):
    __tablename__ = 'timelines'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    is_public = db.Column(db.Boolean, default=False)
    share_token = db.Column(db.String(100), unique=True)
    expires_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Foreign keys
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
    # Relationships
    checkpoints = db.relationship('Checkpoint', backref='timeline', lazy=True, cascade='all, delete-orphan')
    
    def generate_share_token(self):
        self.share_token = str(uuid.uuid4())
        return self.share_token
    
    def to_dict(self, include_checkpoints=False):
        data = {
            'id': self.id,
            'title': self.title,
            'description': self.description,
            'is_public': self.is_public,
            'share_token': self.share_token,
            'expires_at': self.expires_at.isoformat() if self.expires_at else None,
            'created_at': self.created_at.isoformat(),
            'checkpoint_count': len(self.checkpoints)
        }
        
        if include_checkpoints:
            data['checkpoints'] = [cp.to_dict() for cp in self.checkpoints]
            
        return data