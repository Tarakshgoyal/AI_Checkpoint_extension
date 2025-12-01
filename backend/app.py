from flask import Flask
from flask_restful import Api
from flask_jwt_extended import JWTManager
from flask_migrate import Migrate
from flask_cors import CORS
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)

# Configuration
app.config['SECRET_KEY'] = os.getenv('SECRET_KEY', 'dev-secret-key')
app.config['SQLALCHEMY_DATABASE_URI'] = os.getenv('DATABASE_URL', 'sqlite:///checkpoints.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'jwt-secret-key')

# Initialize models and extensions
from models import db, User, Checkpoint, Timeline
db.init_app(app)
migrate = Migrate(app, db)
jwt = JWTManager(app)
api = Api(app)
CORS(app)

# Import routes
from routes import AuthRegister, AuthLogin, CheckpointList, CheckpointDetail, TimelineList, TimelineDetail, TimelineShare

# Register API routes
api.add_resource(AuthRegister, '/api/auth/register')
api.add_resource(AuthLogin, '/api/auth/login')
api.add_resource(CheckpointList, '/api/checkpoints')
api.add_resource(CheckpointDetail, '/api/checkpoints/<string:checkpoint_id>')
api.add_resource(TimelineList, '/api/timelines')
api.add_resource(TimelineDetail, '/api/timelines/<string:timeline_id>')
api.add_resource(TimelineShare, '/api/timelines/<string:timeline_id>/share')

@app.route('/')
def index():
    return {'message': 'AI Chat Checkpoints API', 'version': '1.0.0'}

@app.route('/health')
def health():
    return {'status': 'healthy'}

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
    app.run(debug=True, port=5000)