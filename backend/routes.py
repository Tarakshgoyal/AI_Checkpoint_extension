from flask_restful import Resource, reqparse
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from datetime import datetime, timedelta
from models import db, User, Checkpoint, Timeline

class AuthRegister(Resource):
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument('email', required=True, help='Email is required')
        parser.add_argument('password', required=True, help='Password is required')
        args = parser.parse_args()
        
        if User.query.filter_by(email=args['email']).first():
            return {'error': 'Email already registered'}, 400
        
        user = User(email=args['email'])
        user.set_password(args['password'])
        
        db.session.add(user)
        db.session.commit()
        
        access_token = create_access_token(identity=user.id)
        
        return {
            'message': 'User registered successfully',
            'access_token': access_token,
            'user': user.to_dict()
        }, 201

class AuthLogin(Resource):
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument('email', required=True, help='Email is required')
        parser.add_argument('password', required=True, help='Password is required')
        args = parser.parse_args()
        
        user = User.query.filter_by(email=args['email']).first()
        
        if not user or not user.check_password(args['password']):
            return {'error': 'Invalid credentials'}, 401
        
        access_token = create_access_token(identity=user.id)
        
        return {
            'message': 'Login successful',
            'access_token': access_token,
            'user': user.to_dict()
        }

class CheckpointList(Resource):
    @jwt_required()
    def get(self):
        user_id = get_jwt_identity()
        checkpoints = Checkpoint.query.filter_by(user_id=user_id).order_by(Checkpoint.created_at.desc()).all()
        return {'checkpoints': [cp.to_dict() for cp in checkpoints]}
    
    @jwt_required()
    def post(self):
        parser = reqparse.RequestParser()
        parser.add_argument('title', required=True)
        parser.add_argument('content', required=True)
        parser.add_argument('platform', required=True)
        parser.add_argument('element_id')
        parser.add_argument('scroll_position', type=int, default=0)
        parser.add_argument('timeline_id')
        args = parser.parse_args()
        
        user_id = get_jwt_identity()
        
        checkpoint = Checkpoint(
            title=args['title'],
            content=args['content'],
            platform=args['platform'],
            element_id=args['element_id'],
            scroll_position=args['scroll_position'],
            timeline_id=args['timeline_id'],
            user_id=user_id
        )
        
        db.session.add(checkpoint)
        db.session.commit()
        
        return {'message': 'Checkpoint created', 'checkpoint': checkpoint.to_dict()}, 201

class CheckpointDetail(Resource):
    @jwt_required()
    def get(self, checkpoint_id):
        user_id = get_jwt_identity()
        checkpoint = Checkpoint.query.filter_by(id=checkpoint_id, user_id=user_id).first()
        
        if not checkpoint:
            return {'error': 'Checkpoint not found'}, 404
        
        return {'checkpoint': checkpoint.to_dict()}
    
    @jwt_required()
    def delete(self, checkpoint_id):
        user_id = get_jwt_identity()
        checkpoint = Checkpoint.query.filter_by(id=checkpoint_id, user_id=user_id).first()
        
        if not checkpoint:
            return {'error': 'Checkpoint not found'}, 404
        
        db.session.delete(checkpoint)
        db.session.commit()
        
        return {'message': 'Checkpoint deleted'}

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
        timeline = Timeline.query.filter_by(share_token=timeline_id).first()
        
        if not timeline or not timeline.is_public:
            return {'error': 'Timeline not found or not public'}, 404
        
        if timeline.expires_at and timeline.expires_at < datetime.utcnow():
            return {'error': 'Timeline has expired'}, 410
        
        return {'timeline': timeline.to_dict(include_checkpoints=True)}