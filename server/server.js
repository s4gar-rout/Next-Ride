
import dns from 'dns'
dns.setServers(["8.8.8.8", "1.1.1.1"]); 
import app from './app.js';
import {configs} from './src/config/env.js';
import { connectDB } from './src/config/db.js';

// Connect to MongoDB
connectDB();

app.listen(configs.PORT,()=>{
    console.log(`NEXTRIDE server running on port ${configs.PORT} Successfully ✅`);
});

