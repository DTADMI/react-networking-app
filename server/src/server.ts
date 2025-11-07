import createApp from './app.js';
import { attachSocketServer } from './realtime/socket.js';

(async () => {
    const app = createApp();
    const server = await attachSocketServer(app);
    const port = process.env.PORT || 8787;
    server.listen(port, () => console.log(`Server on :${port}`));
})();


//export default app; // GCFv2 can take an Express app as handler when using Functions Framework
