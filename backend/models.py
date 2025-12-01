from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime
import uuid

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    is_pro = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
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

class Checkpoint(db.Model):
    __tablename__ = 'checkpoints'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    platform = db.Column(db.String(50), nullable=False)
    element_id = db.Column(db.String(100))
    scroll_position = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    timeline_id = db.Column(db.String(36), db.ForeignKey('timelines.id'))
    
    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'content': self.content,
            'platform': self.platform,
            'element_id': self.element_id,
            'scroll_position': self.scroll_position,
            'created_at': self.created_at.isoformat(),
            'timeline_id': self.timeline_id
        }

class Timeline(db.Model):
    __tablename__ = 'timelines'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    is_public = db.Column(db.Boolean, default=False)
    share_token = db.Column(db.String(100), unique=True)
    expires_at = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    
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