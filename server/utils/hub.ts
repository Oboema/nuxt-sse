import { EventEmitter } from 'node:events';

// This acts as the central post office for your server
export const hub = new EventEmitter();