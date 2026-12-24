import { Injectable, OnModuleInit } from "@nestjs/common";
import Redis from "ioredis";

@Injectable()
export class RedisService implements OnModuleInit {
    private client: Redis;

    onModuleInit() {
        this.client = new Redis({
            host: "127.0.0.1",
            port: 6379,
            db: 0
        });

        
    }

    async set(key: string, value: number) {
        await this.client.set(key, value.toString(), "EX", 120);
    }

    async get(key: string) {
        return await this.client.get(key);
    }

    async del(key: string) {
        await this.client.del(key);
    }

    async getAll() {
        return await this.client.keys("*");
    }

    async getDbSize() {
        return await this.client.dbsize();
    }
}