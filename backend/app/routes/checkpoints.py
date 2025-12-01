from flask_restful import Resource, reqparse
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_sqlalchemy import SQLAlchemy

db = None  # Will be set by app.py

class CheckpointList(Resource):
    @jwt_required()
    def get(self):
        user_id = get_jwt_identity()
        from app.models.checkpoint import Checkpoint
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
        from app.models.checkpoint import Checkpoint
        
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
        from app.models.checkpoint import Checkpoint
        checkpoint = Checkpoint.query.filter_by(id=checkpoint_id, user_id=user_id).first()
        
        if not checkpoint:
            return {'error': 'Checkpoint not found'}, 404
        
        return {'checkpoint': checkpoint.to_dict()}
    
    @jwt_required()
    def delete(self, checkpoint_id):
        user_id = get_jwt_identity()
        from app.models.checkpoint import Checkpoint
        checkpoint = Checkpoint.query.filter_by(id=checkpoint_id, user_id=user_id).first()
        
        if not checkpoint:
            return {'error': 'Checkpoint not found'}, 404
        
        db.session.delete(checkpoint)
        db.session.commit()
        
        return {'message': 'Checkpoint deleted'}