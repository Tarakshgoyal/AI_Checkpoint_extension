from flask_sqlalchemy import SQLAlchemy

db = None  # Will be set by app.py
from datetime import datetime
import uuid

class Checkpoint(db.Model):
    __tablename__ = 'checkpoints'
    
    id = db.Column(db.String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    platform = db.Column(db.String(50), nullable=False)  # chatgpt, claude, gemini
    element_id = db.Column(db.String(100))
    scroll_position = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    # Foreign keys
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