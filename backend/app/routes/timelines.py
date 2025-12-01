from flask_restful import Resource, reqparse
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime, timedelta
from flask_sqlalchemy import SQLAlchemy

db = None  # Will be set by app.py

class TimelineList(Resource):
    @jwt_required()
    def get(self):
        user_id = get_jwt_identity()
        timelines = Timeline.query.filter_by(user_id=user_id).order_by(Timeline.created_at.desc()).all()
        return {'timelines': [tl.to_dict() for tl in timelines]}
    
    @jwt_required()
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument('title', required=True)
        parser.add_argument('description')
        args = parser.parse_args()
        
        user_id = get_jwt_identity()
        
        timeline = Timeline(
            title=args['title'],
            description=args['description'],
            user_id=user_id
        )
        
        db.session.add(timeline)
        db.session.commit()
        
        return {'message': 'Timeline created', 'timeline': timeline.to_dict()}, 201

class TimelineDetail(Resource):
    @jwt_required()
    def get(self, timeline_id):
        user_id = get_jwt_identity()
        timeline = Timeline.query.filter_by(id=timeline_id, user_id=user_id).first()
        
        if not timeline:
            return {'error': 'Timeline not found'}, 404
        
        return {'timeline': timeline.to_dict(include_checkpoints=True)}

class TimelineShare(Resource):
    @jwt_required()
    def post(self, timeline_id):
        parser = reqparse.RequestParser()
        parser.add_argument('is_public', type=bool, default=True)
        parser.add_argument('expires_days', type=int, default=30)
        args = parser.parse_args()
        
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user.is_pro:
            return {'error': 'Pro subscription required for sharing'}, 403
        
        timeline = Timeline.query.filter_by(id=timeline_id, user_id=user_id).first()
        
        if not timeline:
            return {'error': 'Timeline not found'}, 404
        
        timeline.is_public = args['is_public']
        timeline.expires_at = datetime.utcnow() + timedelta(days=args['expires_days'])
        share_token = timeline.generate_share_token()
        
        db.session.commit()
        
        return {
            'message': 'Timeline shared successfully',
            'share_url': f'/share/{share_token}',
            'expires_at': timeline.expires_at.isoformat()
        }
    
    def get(self, timeline_id):
        # Public access to shared timeline
        timeline = Timeline.query.filter_by(share_token=timeline_id).first()
        
        if not timeline or not timeline.is_public:
            return {'error': 'Timeline not found or not public'}, 404
        
        if timeline.expires_at and timeline.expires_at < datetime.utcnow():
            return {'error': 'Timeline has expired'}, 410
        
        return {'timeline': timeline.to_dict(include_checkpoints=True)}