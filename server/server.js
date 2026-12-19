
import dns from 'dns'
dns.setServers(["8.8.8.8", "1.1.1.1"]); 
import app from './app.js';
import {configs} from './src/config/env.js';
import { connectDB } from './src/config/db.js';
import { connectRedis } from './src/config/redis.js';

const startServer= async ()=>{
    try{
        await connectDB()
        await connectRedis()

        app.listen(configs.PORT,()=>{
            console.log(`NextRide server is running on ${configs.PORT} Successfully ✅`)
        })

    }catch(error){
        console.error('Server startup failed:', error);
        process.exit(1);

    }
}


startServer();