import { AuthService } from './auth';

export interface Checkpoint {
    id?: number;
    title: string;
    content: string;
    platform: string;
    element_id?: string;
    scroll_position?: number;
    timeline_id?: string;
    created_at?: string;
    updated_at?: string;
}

export class CheckpointService {
    private static instance: CheckpointService;
    private API_URL = 'http://localhost:5000';
    private authService: AuthService;

    private constructor() {
        this.authService = AuthService.getInstance();
    }

    static getInstance(): CheckpointService {
        if (!CheckpointService.instance) {
            CheckpointService.instance = new CheckpointService();
        }
        return CheckpointService.instance;
    }

    private getHeaders(): Headers {
        const headers = new Headers({
            'Content-Type': 'application/json',
        });
        const token = this.authService.getToken();
        if (token) {
            headers.append('Authorization', `Bearer ${token}`);
        }
        return headers;
    }

    async getCheckpoints(): Promise<Checkpoint[]> {
        const response = await fetch(`${this.API_URL}/checkpoints`, {
            headers: this.getHeaders(),
        });

        if (!response.ok) {
            throw new Error('Failed to fetch checkpoints');
        }

        const data = await response.json();
        return data.checkpoints;
    }

    async createCheckpoint(checkpoint: Omit<Checkpoint, 'id' | 'created_at' | 'updated_at'>): Promise<Checkpoint> {
        const response = await fetch(`${this.API_URL}/checkpoints`, {
            method: 'POST',
            headers: this.getHeaders(),
            body: JSON.stringify(checkpoint),
        });

        if (!response.ok) {
            throw new Error('Failed to create checkpoint');
        }

        const data = await response.json();
        return data.checkpoint;
    }

    async getCheckpoint(id: number): Promise<Checkpoint> {
        const response = await fetch(`${this.API_URL}/checkpoints/${id}`, {
            headers: this.getHeaders(),
        });

        if (!response.ok) {
            throw new Error('Failed to fetch checkpoint');
        }

        const data = await response.json();
        return data.checkpoint;
    }

    async deleteCheckpoint(id: number): Promise<void> {
        const response = await fetch(`${this.API_URL}/checkpoints/${id}`, {
            method: 'DELETE',
            headers: this.getHeaders(),
        });

        if (!response.ok) {
            throw new Error('Failed to delete checkpoint');
        }
    }
}