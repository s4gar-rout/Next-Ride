
import { Redis } from "@upstash/redis";
import { configs } from "./env.js";

const redisClient = new Redis({
    url: configs.UPSTASH_REDIS_REST_URL,
    token: configs.UPSTASH_REDIS_REST_TOKEN
});

export const connectRedis = async () => {
    const response = await redisClient.ping();

    if (response !== "PONG") {
        throw new Error("Upstash Redis connection failed");
    }

    console.log("Upstash Redis Connected Successfully ✅");
};

export default redisClient;
