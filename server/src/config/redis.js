import {createClient} from "redis";
import { configs } from "./env.js";

const redisClient = createClient({
    url:configs.REDIS_URL
})

redisClient.on("error",(error)=>{
    console.error("Redis client error:", error)
});


export const connectRedis= async()=>{
    await redisClient.connect();
    console.log('Redis Connected Successfully ✅');
}
export default redisClient